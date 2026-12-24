import "server-only";
import { actionAt } from "./actionTime";
import { parseDesign, DEFAULT_ACCENT, type InvoiceLookFull } from "./invoiceDesign";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { nextBusinessDay } from "./holidays";
import { n } from "./format";
import { rateOf } from "./fx";
import { UserError } from "./action";
export { BANK_KIND, FIS_KIND, COST_CATEGORIES, CATEGORY_LABEL } from "./bank-labels";

/** IBAN'ı dörder hane gruplar */
export const fmtIban = (v: string) => v.replace(/\s+/g, "").toUpperCase().replace(/(.{4})/g, "$1 ").trim();

/** "Belgelerde göster" işaretli, IBAN'ı olan hesaplar (teklifte banka bilgisi). 16-ayarlar.md satır 34. */
export async function docBanks(): Promise<string[]> {
  const rows = await db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, showOnDocs: true, iban: { not: null } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  return rows.filter((b) => b.iban?.trim()).map((b) => [b.name, b.accountHolder, b.currency !== "TRY" ? b.currency : null, `IBAN ${fmtIban(b.iban!)}`].filter(Boolean).join(" · "));
}

/** Varsayılan TL hesabın IBAN'ı (alacak mesajı ve fatura). Varsayılan yoksa belgelerde gösterilen ilk TL hesabı. */
export async function defaultTlIban(): Promise<string | null> {
  const rows = await db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, currency: "TRY", iban: { not: null } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  const b = rows.find((x) => x.isDefault && x.iban?.trim()) ?? rows.find((x) => x.showOnDocs && x.iban?.trim());
  return b ? fmtIban(b.iban!) : null;
}

/** Şablonu doldurur; `drop` içindeki değişken boşsa geçtiği satır çıkarılır (ör. IBAN yoksa IBAN satırı). */
export function fillDropEmpty(text: string, vars: Record<string, string>, drop: string[] = ["iban"]): string {
  return text.split("\n").filter((line) => !drop.some((k) => !vars[k] && line.includes(`{${k}}`)))
    .map((line) => Object.entries(vars).reduce((t, [k, v]) => t.split(`{${k}}`).join(v), line)).join("\n");
}

type Tx = Prisma.TransactionClient;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Hesabın para birimi (kasalar TL) */
export async function accountCurrency(tx: Tx | typeof db, s: { cashboxId?: string | null; bankAccountId?: string | null }): Promise<string> {
  if (!s.bankAccountId) return "TRY";
  const b = await tx.bankAccount.findUnique({ where: { id: s.bankAccountId }, select: { currency: true } });
  return b?.currency ?? "TRY";
}

/**
 * TL tutarı hesabın para birimine çevirir. Döviz girildiyse ve hesapla aynı birimdeyse döviz tutarı kullanılır,
 * yoksa günün kuruyla çevrilir. Kasa hareketinin `amount`'u hesabın kendi para birimindedir.
 */
export async function toAccountAmount(
  tx: Tx | typeof db, s: { cashboxId?: string | null; bankAccountId?: string | null }, tlAmount: number,
  fx?: { currency: string; amount: number; rate: number } | null,
): Promise<{ amount: number; currency: string | null; fxRate: number | null }> {
  const cur = await accountCurrency(tx, s);
  if (cur === "TRY") return { amount: tlAmount, currency: null, fxRate: null };
  if (fx && fx.currency === cur) return { amount: fx.amount, currency: cur, fxRate: fx.rate };
  const rate = await rateOf(cur);
  if (!rate) throw new UserError(`${cur} kuru yok; Ürünler > Döviz kuru sayfasından girin`);
  return { amount: r2(tlAmount / rate), currency: cur, fxRate: rate };
}

/** Komisyon ve valör: taksit tanımı varsa o, yoksa peşin oran */
export function posTerms(pos: { commissionRate: unknown; valorDays: number; rates?: { installments: number; commissionRate: unknown; valorDays: number }[] }, installments = 1) {
  // Peşin oran tek yerde: POS kartı (eski 1 taksit tanımı yok sayılır)
  const r = installments > 1 ? pos.rates?.find((x) => x.installments === installments) : undefined;
  if (r) return { rate: n(r.commissionRate as never), valorDays: r.valorDays };
  return { rate: n(pos.commissionRate as never), valorDays: pos.valorDays };
}

export type PosRow = { id: string; source: string; posId: string; date: Date; amount: number; installments: number; rate: number; commission: number; net: number; valor: Date; blocked: boolean; href: string | null };

/** POS çekimleri (servis, satış, kiralama), komisyon ve valör tarihi; saklanmaz, hesaplanır. */
export async function posRows(range: { from?: Date | null; to?: Date | null }, posId?: string): Promise<PosRow[]> {
  const devices = await db.posDevice.findMany({ include: { rates: true } });
  const byId = new Map(devices.map((p) => [p.id, p]));
  const when = { ...(range.from ? { gte: range.from } : {}), ...(range.to ? { lt: range.to } : {}) };
  const posWhere = posId ? posId : { not: null };
  const [pays, rents] = await Promise.all([
    db.payment.findMany({ where: { posDeviceId: posWhere as never, method: "CARD", reversedAt: null, createdAt: when }, select: { id: true, amount: true, createdAt: true, posDeviceId: true, installments: true, workOrderId: true, saleId: true, customerId: true, refundOfId: true } }),
    db.rentalPayment.findMany({ where: { posDeviceId: posWhere as never, method: "CARD", reversedAt: null, paidAt: when }, select: { id: true, amount: true, paidAt: true, posDeviceId: true, installments: true, contractId: true } }),
  ]);
  const now = Date.now();
  const mk = (id: string, source: string, posDeviceId: string | null, date: Date, amt: number, inst: number, href: string | null): PosRow | null => {
    const pos = posDeviceId ? byId.get(posDeviceId) : null;
    if (!pos) return null;
    const t = posTerms(pos, inst);
    // iade satırı (eksi tutar): bankanın aldığı komisyon geri gelmez, komisyon sıfır sayılır
    const commission = amt < 0 ? 0 : r2((amt * t.rate) / 100);
    // önce valör günü eklenir; hafta sonu ya da resmî tatile denk gelirse ilk iş gününe kayar (lib/holidays)
    const valor = nextBusinessDay(new Date(date.getTime() + t.valorDays * 86400000));
    return { id, source, posId: pos.id, date, amount: amt, installments: inst, rate: t.rate, commission, net: r2(amt - commission), valor, blocked: valor.getTime() > now, href };
  };
  const rows = [
    ...pays.map((p) => mk(p.id, (p.refundOfId ? "İade · " : "") + (p.workOrderId ? "Servis" : p.saleId ? "Satış" : "Cari"), p.posDeviceId, p.createdAt, n(p.amount), p.installments, p.workOrderId ? `/is-emirleri/${p.workOrderId}` : p.saleId ? `/satis/${p.saleId}` : p.customerId ? `/musteriler/${p.customerId}/cari` : null)),
    ...rents.map((p) => mk(p.id, "Kiralama", p.posDeviceId, p.paidAt, n(p.amount), p.installments, `/kiralama/${p.contractId}`)),
  ].filter((x): x is PosRow => !!x);
  return rows.sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Taksit planı: anapara, faiz ve vergi taksitlere eşit bölünür; kuruş farkı son taksitte. */
export function loanPlan(o: { principal: number; interest: number; tax: number; count: number; first: Date; months: number }) {
  const out: { no: number; dueDate: Date; principal: number; interest: number; tax: number; total: number }[] = [];
  const pEach = r2(o.principal / o.count), iEach = r2(o.interest / o.count), tEach = r2(o.tax / o.count);
  for (let i = 0; i < o.count; i++) {
    const last = i === o.count - 1;
    const principal = last ? r2(o.principal - pEach * (o.count - 1)) : pEach;
    const interest = last ? r2(o.interest - iEach * (o.count - 1)) : iEach;
    const tax = last ? r2(o.tax - tEach * (o.count - 1)) : tEach;
    // İstanbul gününe göre ay eklenir; 31'i olmayan ayda ayın son günü alınır (31 Ocak → 28/29 Şubat, 31 Mart)
    const tr = new Date(+o.first + 3 * 3600_000);
    const y = tr.getUTCFullYear(), mo = tr.getUTCMonth() + i * o.months, d = tr.getUTCDate();
    const lastDay = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const tod = tr.getUTCHours() * 3600_000 + tr.getUTCMinutes() * 60_000 + tr.getUTCSeconds() * 1000;
    const due = new Date(Date.UTC(y, mo, Math.min(d, lastDay)) + tod - 3 * 3600_000);
    out.push({ no: i + 1, dueDate: due, principal, interest, tax, total: r2(principal + interest + tax) });
  }
  return out;
}

/** İşlem tarihi: bugünse şu an, geçmiş / ileri günse o günün öğlesi (kasa raporu o güne düşer). */
export function moveDate(v: string | null | undefined): Date {
  const day = v ? new Date(`${v}T00:00:00+03:00`) : null;
  if (!day || Number.isNaN(+day)) return new Date();
  // İnternetsiz yapılıp sonra gönderilen işlem: o günün tarihiyse telefondaki işlem anı yazılır
  const at = actionAt();
  if (at && v === at.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" })) return at;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  return v === today ? new Date() : new Date(+day + 12 * 3600_000);
}

/** "box:<id>" | "bank:<id>" → hareketin yazılacağı yer */
export async function sourceOf(tx: Tx | typeof db, v: string) {
  const [k, id] = v.split(":");
  if (k === "box" && id) { const b = await tx.cashbox.findUnique({ where: { id } }); if (b) return { cashboxId: b.id, bankAccountId: undefined, method: "CASH" as const, label: b.name, currency: "TRY" }; }
  if (k === "bank" && id) { const b = await tx.bankAccount.findUnique({ where: { id } }); if (b?.kind === "KREDI_KARTI") throw new UserError("Kredi kartı kasa / banka yerine seçilemez; kart hareketini Kredi kartları sayfasından girin"); if (b) return { cashboxId: undefined, bankAccountId: b.id, method: "TRANSFER" as const, label: b.name, currency: b.currency as string }; }
  throw new UserError("Kasa veya banka seçin");
}

/** Faturada gösterilecek banka satırları. Seçilmemişse varsayılan TL hesabın IBAN'ı yazılır. */
export async function invoiceBankLines(ids: string[]): Promise<string[]> {
  let banks: string[] = [];
  if (ids.length) {
    const rows = await db.bankAccount.findMany({ where: { id: { in: ids }, kind: { not: "KREDI_KARTI" }, iban: { not: null } }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
    banks = rows.filter((b) => b.iban?.trim()).map((b) => [b.name, b.accountHolder, b.currency !== "TRY" ? b.currency : null, `IBAN ${fmtIban(b.iban!)}`].filter(Boolean).join(" · "));
  }
  if (!banks.length) { const iban = await defaultTlIban(); if (iban) banks = [`IBAN ${iban}`]; }
  return banks;
}

/** Fatura çıktısının tam görünümü (Ayarlar > Fatura tasarımı): renk, logo, alt not, banka hesapları ve tasarım (lib/invoiceDesign). */
export async function invoiceLookFull(): Promise<InvoiceLookFull> {
  const s = Object.fromEntries((await db.setting.findMany({ where: { key: { in: ["invoice.pdfAccent", "invoice.pdfLogo", "invoice.pdfFooter", "invoice.pdfBanks", "invoice.design"] } } })).map((r) => [r.key, r.value]));
  const accent = typeof s["invoice.pdfAccent"] === "string" && /^#[0-9a-f]{6}$/i.test(s["invoice.pdfAccent"] as string) ? (s["invoice.pdfAccent"] as string) : DEFAULT_ACCENT;
  const bankIds = Array.isArray(s["invoice.pdfBanks"]) ? (s["invoice.pdfBanks"] as string[]) : typeof s["invoice.pdfBanks"] === "string" && s["invoice.pdfBanks"] ? String(s["invoice.pdfBanks"]).split(",") : [];
  const footer = typeof s["invoice.pdfFooter"] === "string" ? (s["invoice.pdfFooter"] as string).trim() : "";
  const logoV = s["invoice.pdfLogo"];
  const logo = logoV === "yok" ? "yok" : logoV === "sag" ? "sag" : "sol";
  return { ...parseDesign(s["invoice.design"]), accent, logo, footer, bankIds };
}

/** Bir kasa / banka hareketinin ters kaydı (IADE) için alanlar: tutar ters, para birimi, kur ve etiketler (masraf merkezi, proje, şube) korunur. */
export function reversalData(r: { id: string; cashboxId: string | null; bankAccountId: string | null; amount: unknown; method: "CASH" | "CARD" | "TRANSFER" | string; category: string | null; currency: string | null; fxRate: unknown; costCenterId: string | null; projectId: string | null; branchId: string | null; staffUserId: string | null; customerId: string | null }, note: string, userId: string) {
  return {
    cashboxId: r.cashboxId, bankAccountId: r.bankAccountId, amount: -Number(r.amount), method: r.method as never, kind: "IADE", category: r.category, refType: "CashMovement", refId: r.id, note, userId,
    currency: r.currency, fxRate: r.fxRate == null ? null : Number(r.fxRate), costCenterId: r.costCenterId, projectId: r.projectId, branchId: r.branchId, staffUserId: r.staffUserId, customerId: r.customerId,
  };
}

/** [MÜŞTERİ 2026-12-24] Kartla / havaleyle ödemede seçilebilen banka hesapları: TL, kredi kartı ve kapalı hesap hariç, varsayılan önce. */
export const payBanks = () => db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, closedAt: null, currency: "TRY" }, orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true } });
