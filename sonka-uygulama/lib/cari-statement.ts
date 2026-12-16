// Cari ekstre verisi: ekran, Excel, PDF ve paylaşılan ekstre bağlantısı aynı hesabı kullanır.
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { shareVersion, shareCurrent, statementScope } from "./share-revoke";
import { db } from "./db";
import { authKey } from "./session";
import { d, n, tl } from "./format";
import { CARI_KIND, cariText } from "./cari-core";
import { fifo, effectiveDue } from "./cari-aging";
import { renderPdf, money, type PdfSpec } from "./pdf";
import { companyBlock } from "./pdfDocs";

export type StatementLine = {
  id: string; date: Date; dueDate: Date | null; kind: string; kindLabel: string; docNo: string | null; note: string | null;
  debit: number; credit: number; run: number; open: number; auto: boolean; refType: string | null; refId: string | null;
  cashMovementId: string | null; pairId: string | null; currency: string; fxRate: number | null; fxDebit: number | null; fxCredit: number | null;
};

/** acik: yalnız kapanmamış satırlar; kapali: yalnız tamamen kapanmışlar. */
export async function cariStatement(customerId: string, opts: { from?: Date | null; to?: Date | null; durum?: "acik" | "kapali" | null } = {}) {
  const c = await db.customer.findUnique({ where: { id: customerId }, select: { id: true, name: true, customerNo: true, isCustomer: true, isSupplier: true, isEmployee: true, deletedAt: true, dueDays: true, currency: true, taxNumber: true, taxOffice: true, phone: true, email: true } });
  if (!c || c.deletedAt) return null;
  const now = new Date();
  const all = await db.accountMovement.findMany({ where: { customerId }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] });
  const open = fifo(all);
  const from = opts.from ?? null;
  const to = opts.to ? new Date(+opts.to + 86400_000 - 1) : null;
  let opening = 0;
  const inRange = all.filter((r) => {
    if (from && r.date < from) { opening += n(r.debit) - n(r.credit); return false; }
    return !(to && r.date > to);
  });
  let run = opening;
  let lines: StatementLine[] = inRange.map((r) => {
    run += n(r.debit) - n(r.credit);
    return {
      id: r.id, date: r.date, dueDate: r.dueDate ?? (c.dueDays ? effectiveDue(r, c.dueDays) : null), kind: r.kind, kindLabel: CARI_KIND[r.kind] ?? r.kind, docNo: r.docNo, note: r.note,
      debit: n(r.debit), credit: n(r.credit), run: Math.round(run * 100) / 100, open: open.get(r.id) ?? 0, auto: r.auto, refType: r.refType, refId: r.refId,
      cashMovementId: r.cashMovementId, pairId: r.pairId, currency: r.currency, fxRate: r.fxRate == null ? null : n(r.fxRate), fxDebit: r.fxDebit == null ? null : n(r.fxDebit), fxCredit: r.fxCredit == null ? null : n(r.fxCredit),
    };
  });
  if (opts.durum === "acik") lines = lines.filter((l) => l.open);
  else if (opts.durum === "kapali") lines = lines.filter((l) => !l.open);
  const past = all.filter((r) => r.date <= now);
  const totDebit = past.reduce((a, r) => a + n(r.debit), 0), totCredit = past.reduce((a, r) => a + n(r.credit), 0);
  const future = all.filter((r) => r.date > now).reduce((a, r) => a + n(r.debit) - n(r.credit), 0);
  const pDebit = lines.reduce((a, r) => a + r.debit, 0), pCredit = lines.reduce((a, r) => a + r.credit, 0);
  // dövizli satırların döviz bakiyesi (karttaki döviz)
  const fxRows = all.filter((r) => c.currency !== "TRY" && r.currency === c.currency);
  const fxBalance = fxRows.reduce((a, r) => a + n(r.fxDebit) - n(r.fxCredit), 0);
  const fxTl = fxRows.reduce((a, r) => a + n(r.debit) - n(r.credit), 0);
  return { c, now, opening, lines, end: run, totDebit, totCredit, balance: totDebit - totCredit, future, pDebit, pCredit, fxBalance, fxTl };
}

export type Statement = NonNullable<Awaited<ReturnType<typeof cariStatement>>>;

export const STATEMENT_HEAD = ["Tarih", "Vade", "Tür", "Belge no", "Açıklama", "Borç", "Alacak", "Bakiye", "Durum"];
export const statementCells = (s: Statement) => [
  ...(s.opening ? [[ "", "", "Devreden", "", "Başlangıç tarihinden önceki hareketler", null, null, cariText(s.opening), ""]] : []),
  ...s.lines.map((l) => [d(l.date), l.dueDate ? d(l.dueDate) : "", l.kindLabel, l.docNo ?? "", l.note ?? "", l.debit || null, l.credit || null, cariText(l.run), l.open ? `Açık ${tl(Math.abs(l.open))}` : "Kapalı"]),
];

/** Ekstre PDF'i (Wolvox: Cari hesap ekstresi dökümü). */
export async function statementPdf(s: Statement, title = "CARİ HESAP EKSTRESİ") {
  const range = s.lines.length ? `${d(s.lines[0].date)} - ${d(s.lines[s.lines.length - 1].date)}` : "—";
  const spec: PdfSpec = {
    title,
    company: await companyBlock(),
    meta: [["Tarih", d(new Date())], ["Dönem", range], ["Cari no", s.c.customerNo ? String(s.c.customerNo) : "—"]],
    toLabel: "Cari",
    to: { name: s.c.name, lines: [s.c.taxNumber ? `Vergi no: ${s.c.taxNumber}${s.c.taxOffice ? ` · ${s.c.taxOffice}` : ""}` : ""].filter(Boolean) },
    cols: [{ h: "Tarih", w: 11 }, { h: "Vade", w: 11 }, { h: "Tür / belge", w: 26 }, { h: "Borç", w: 17, align: "right" }, { h: "Alacak", w: 17, align: "right" }, { h: "Bakiye", w: 18, align: "right" }],
    rows: [
      ...(s.opening ? [{ cells: ["", "", "Devreden bakiye", "", "", bal(s.opening)] }] : []),
      ...s.lines.map((l) => ({ cells: [d(l.date), l.dueDate ? d(l.dueDate) : "", `${l.kindLabel}${l.docNo ? ` · ${l.docNo}` : ""}`, l.debit ? money(l.debit) : "", l.credit ? money(l.credit) : "", bal(l.run)], sub: l.note })),
    ],
    totals: [["Dönem borç", money(s.pDebit)], ["Dönem alacak", money(s.pCredit)], ["Dönem sonu bakiye", bal(s.end), true]],
    footer: "(B) cari bize borçlu, (A) biz cariye borçluyuz.",
  };
  return renderPdf(spec);
}
const bal = (v: number) => (Math.abs(v) < 0.005 ? money(0) : `${money(Math.abs(v))} ${v > 0 ? "(B)" : "(A)"}`);

/** Salt-okunur ekstre bağlantısı için imzalı anahtar (14 gün). "Bağlantıları iptal et" önceki anahtarları kapatır. */
export async function statementToken(customerId: string, days = 14) {
  const v = await shareVersion(statementScope(customerId));
  return new SignJWT({ kind: "ekstre", cid: customerId, v }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${days}d`).sign(authKey());
}
export async function readStatementToken(t: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(t, authKey());
    if (payload.kind !== "ekstre" || typeof payload.cid !== "string") return null;
    return (await shareCurrent(statementScope(payload.cid), payload.v)) ? payload.cid : null;
  } catch { return null; }
}

/** Tutarı yazıyla (makbuz için): 1250,50 → "Binikiyüzelli TL elli kuruş". */
export function amountInWords(v: number) {
  const ones = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
  const tens = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
  const three = (x: number) => {
    const h = Math.floor(x / 100), t = Math.floor((x % 100) / 10), o = x % 10;
    return (h ? (h === 1 ? "" : ones[h]) + "yüz" : "") + tens[t] + ones[o];
  };
  const words = (x: number) => {
    if (!x) return "sıfır";
    const groups = ["", "bin", "milyon", "milyar"];
    let out = "", i = 0;
    while (x > 0) {
      const g = x % 1000;
      if (g) out = (i === 1 && g === 1 ? "" : three(g)) + groups[i] + out;
      x = Math.floor(x / 1000); i++;
    }
    return out;
  };
  const lira = Math.floor(Math.abs(v)), kurus = Math.round((Math.abs(v) - lira) * 100);
  const s = `${words(lira)} TL${kurus ? ` ${words(kurus)} kuruş` : ""}`;
  return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
}

/** Mutabakat bağlantısı oluşturulduktan 90 gün sonra kapanır (gerekirse yeni mutabakat gönderilir; silinen mutabakatın bağlantısı hemen kapanır). */
export const RECONCILIATION_DAYS = 90;
export const reconciliationExpired = (r: { createdAt: Date }) => Date.now() - +r.createdAt > RECONCILIATION_DAYS * 86400000;
