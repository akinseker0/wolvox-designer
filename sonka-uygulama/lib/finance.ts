import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { tabsFor } from "./menu";
import { n, isoDate, parseDate } from "./format";

/** Finans sekmeleri: yalnız kullanıcının açabildiği sayfalar. */
/** [MÜŞTERİ 2026-12-25] Muhasebe sekmeleri yalnız sol menüde olmayan sayfaları gösterir (aynı bağlantı iki kez görünmesin). */
export const finTabs = (u: CurrentUser) => tabsFor("finance", (p) => can(u, ...p), true);

export const CASHBOX_TYPE: Record<string, string> = { CENTER: "Merkez", TECHNICIAN: "Personel", PARTNER: "Partner" };
export const CASH_KIND: Record<string, string> = {
  TAHSILAT: "Tahsilat", TESLIM_CIKIS: "Merkeze teslim", TESLIM_GIRIS: "Gelen teslim", TRANSFER: "Kasa transferi", DOVIZ: "Döviz alış / satış",
  HAKEDIS_ODEME: "Hakediş ödemesi", GIDER: "Gider ödemesi", GELIR: "Diğer gelir", ODESME: "Partner ödeşme", DUZELTME: "Düzeltme", IADE: "İade", PROJE: "Proje gideri", CARI_ODEME: "Cari ödeme",
  CEK_TAHSIL: "Çek / senet tahsili", CEK_ODEME: "Çek / senet ödemesi", PERSONEL_ODEME: "Personel ödemesi", PERSONEL_AVANS: "Personel avansı",
};

const TZ = "Europe/Istanbul";
/** İstanbul saatine göre günün başlangıcı (UTC Date) */
export function dayStart(d: Date): Date {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return new Date(`${s}T00:00:00+03:00`);
}
export function addDays(d: Date, k: number): Date { return new Date(d.getTime() + k * 86400000); }
export function monthKey(d = new Date()): string { return isoDate(d).slice(0, 7); }
export function monthBounds(key: string): { from: Date; to: Date; prev: string; next: string } {
  const [y, m] = key.split("-").map(Number);
  const from = new Date(`${key}-01T00:00:00+03:00`);
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
  const next = `${ny}-${String(nm).padStart(2, "0")}`;
  return { from, to: new Date(`${next}-01T00:00:00+03:00`), prev: `${py}-${String(pm).padStart(2, "0")}`, next };
}
export function validMonth(s: string | undefined | null): string {
  return s && /^\d{4}-\d{2}$/.test(s) ? s : monthKey();
}
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export function monthLabel(key: string): string { const [y, m] = key.split("-").map(Number); return `${AYLAR[m - 1]} ${y}`; }

export type Period = { kind: string; from: Date | null; to: Date | null; label: string; prevQs?: string; nextQs?: string };
/** Kasa dönemi: bugun | hafta | ay | ozel | tumu, ref= gezinme için dönemin içindeki bir gün */
export function period(sp: Record<string, string | undefined>): Period {
  const kind = ["bugun", "hafta", "ay", "ozel", "tumu"].includes(sp.donem ?? "") ? sp.donem! : "bugun";
  const ref = dayStart(parseDate(sp.ref) ?? new Date());
  const fmt = (d: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
  if (kind === "tumu") return { kind, from: null, to: null, label: "Tümü" };
  if (kind === "ozel") {
    const from = dayStart(parseDate(sp.bas) ?? new Date()), to = addDays(dayStart(parseDate(sp.bit) ?? new Date()), 1);
    return { kind, from, to, label: `${fmt(from)} – ${fmt(addDays(to, -1))}` };
  }
  if (kind === "ay") {
    const b = monthBounds(monthKey(ref));
    return { kind, from: b.from, to: b.to, label: `Aylık · ${monthLabel(monthKey(ref))}`, prevQs: `donem=ay&ref=${b.prev}-01`, nextQs: `donem=ay&ref=${b.next}-01` };
  }
  if (kind === "hafta") {
    const wd = new Date(ref.getTime() + 3 * 3600000).getUTCDay() || 7; // Pzt=1 … Paz=7
    const from = addDays(ref, -(wd - 1)), to = addDays(from, 7);
    return { kind, from, to, label: `Haftalık · ${fmt(from)} – ${fmt(addDays(to, -1))}`, prevQs: `donem=hafta&ref=${isoDate(addDays(from, -7))}`, nextQs: `donem=hafta&ref=${isoDate(to)}` };
  }
  return { kind, from: ref, to: addDays(ref, 1), label: `Günlük · ${fmt(ref)}`, prevQs: `donem=bugun&ref=${isoDate(addDays(ref, -1))}`, nextQs: `donem=bugun&ref=${isoDate(addDays(ref, 1))}` };
}
export function rangeWhere(p: { from: Date | null; to: Date | null }): Prisma.DateTimeFilter | undefined {
  if (!p.from || !p.to) return undefined;
  return { gte: p.from, lt: p.to };
}
/** Dönem query'si (kasa linklerinde korunur) */
export function periodQs(sp: Record<string, string | undefined>): string {
  return ["donem", "ref", "bas", "bit"].filter((k) => sp[k]).map((k) => `${k}=${encodeURIComponent(sp[k]!)}`).join("&");
}

/** Bir kasa ya da bankanın belirli bir tarihten önceki bakiyesi */
export async function balanceBefore(where: Prisma.CashMovementWhereInput, before: Date | null): Promise<number> {
  if (!before) return 0;
  const r = await db.cashMovement.aggregate({ _sum: { amount: true }, where: { ...where, createdAt: { lt: before } } });
  return n(r._sum.amount);
}

export async function allBalances() {
  const [boxes, banks, byBox, byBank] = await Promise.all([
    db.cashbox.findMany({ include: { technician: { select: { name: true, isActive: true } }, partner: { select: { name: true } } }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" } }),
    db.cashMovement.groupBy({ by: ["cashboxId", "method"], _sum: { amount: true }, where: { cashboxId: { not: null } } }),
    db.cashMovement.groupBy({ by: ["bankAccountId"], _sum: { amount: true }, where: { bankAccountId: { not: null } } }),
  ]);
  const boxBal = (id: string, method?: string) => byBox.filter((r) => r.cashboxId === id && (!method || r.method === method)).reduce((s, r) => s + n(r._sum.amount), 0);
  const bankBal = (id: string) => n(byBank.find((r) => r.bankAccountId === id)?._sum.amount);
  return { boxes, banks, boxBal, bankBal };
}

/** Bekleyen hakedişler (FIRMA_PAYI partnerden alınacak, personel hakedişi değil) */
export async function pendingEarnings() {
  return db.earning.groupBy({ by: ["userId"], _sum: { amount: true }, where: { status: "PENDING", type: { not: "FIRMA_PAYI" }, userId: { not: null } } });
}

/** Ödeme yapılabilecek yerler: merkez kasa(lar) ve banka hesapları */
export async function payoutSources() {
  const { boxes, banks, boxBal, bankBal } = await allBalances();
  return [
    ...boxes.filter((b) => b.type === "CENTER").map((b) => ({ id: `box:${b.id}`, label: `${b.name} · nakit`, balance: boxBal(b.id, "CASH") })),
    ...banks.map((b) => ({ id: `bank:${b.id}`, label: `${b.name} · havale`, balance: bankBal(b.id) })),
  ];
}
