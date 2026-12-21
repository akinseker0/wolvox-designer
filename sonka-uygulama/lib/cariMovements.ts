import "server-only";
// [WOLVOX] Cari hareket raporu (bütün carilerin CARIHR hareketleri, tarih aralığı ve işlem türüyle) ve
// Cari Hareket Analizi (Aylık): cari başına ay ay borç / alacak. Bakiye saklanmaz; AccountMovement satırlarının toplamıdır.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { CARI_KIND } from "./cari-core";
import { customerWhere } from "./customerQuery";
import { monthKeys, monthOf } from "./salesReport";

export type CariMoveFilter = {
  from: Date; to: Date; tur?: string | null; kind?: string | null; yon?: string | null; // yon: borc | alacak
  q?: string | null; belge?: string | null; mgrup?: string | null; ok1?: string | null; ok2?: string | null; ok3?: string | null;
};

const DOC_HREF: Record<string, string> = { WorkOrder: "/is-emirleri/", Sale: "/satis/", RentalContract: "/kiralama/", Project: "/projeler/", Invoice: "/fatura/", Cheque: "/finans/cek-senet/" };
/** Hareketin bağlı olduğu belgenin sayfası (alış ve masraf faturası alış ekranında). */
export const docHref = (r: { kind: string; refType: string | null; refId: string | null }) =>
  r.refType && r.refId && DOC_HREF[r.refType] ? (/^(ALIS_|MASRAF_)/.test(r.kind) ? "/fatura/alis/" : DOC_HREF[r.refType]) + r.refId : null;

/** İşlem türlerini ekranda gruplu göstermek için. */
export const KIND_GROUPS: [string, string[]][] = [
  ["Belgeler", ["IS_EMRI", "SATIS", "SATIS_FATURASI", "SATIS_IADE", "FATURA_INDIRIM", "ALIS_FATURASI", "ALIS_IADE", "MASRAF_FATURASI", "DIS_SERVIS", "PROJE", "KIRALAMA_TAKSIT", "BAKIM_SOZLESME"]],
  ["Tahsilat ve ödeme", ["CARI_TAHSILAT", "CARI_ODEME", "IS_EMRI_TAHSILAT", "SATIS_TAHSILAT", "PROJE_TAHSILAT", "KIRALAMA_TAHSILAT", "TAHSILAT_IADE"]],
  ["Çek / senet", ["MUSTERI_CEKI", "MUSTERI_SENEDI", "KENDI_CEKI", "KENDI_SENEDI", "CEK_CIRO", "TEMINAT_TAHSIL", "TEMINAT_ODEME", "CEK_CIRO_IADE", "CEK_IADE", "CEK_IADE_ALINDI", "PROTESTO_MASRAFI"]],
  ["Elle girilen", ["ACILIS", "BORC_DEKONTU", "ALACAK_DEKONTU", "VIRMAN", "KUR_FARKI"]],
];

function where(f: CariMoveFilter): Prisma.AccountMovementWhereInput {
  const and: Prisma.AccountMovementWhereInput[] = [{ date: { gte: f.from, lt: f.to } }];
  if (f.kind && CARI_KIND[f.kind]) and.push({ kind: f.kind });
  if (f.yon === "borc") and.push({ debit: { gt: 0 } });
  if (f.yon === "alacak") and.push({ credit: { gt: 0 } });
  const belge = f.belge?.trim();
  if (belge) and.push({ docNo: { contains: belge, mode: "insensitive" } });
  // cari süzgeçleri müşteri listesiyle aynı (ad / telefon / no, grup, özel kod)
  const cw = customerWhere({ q: f.q ?? undefined, mgrup: f.mgrup ?? undefined, ok1: f.ok1 ?? undefined, ok2: f.ok2 ?? undefined, ok3: f.ok3 ?? undefined });
  const typeW: Prisma.CustomerWhereInput = f.tur === "musteri" ? { isCustomer: true } : f.tur === "tedarikci" ? { isSupplier: true } : f.tur === "personel" ? { isEmployee: true } : {};
  // silinmiş carinin hareketleri de raporda kalır (Wolvox'ta silinen carinin hareketi olmaz; Sonka'da hareketli cari silinemez)
  const cwNoDeleted = { AND: (cw.AND as Prisma.CustomerWhereInput[]).filter((x) => !("deletedAt" in x)) };
  and.push({ customer: { ...cwNoDeleted, ...typeW } });
  return { AND: and };
}

export async function cariMovements(f: CariMoveFilter, limit = 3000) {
  const w = where(f);
  const [rows, count, sums, byKind] = await Promise.all([
    db.accountMovement.findMany({
      where: w, orderBy: [{ date: "asc" }, { createdAt: "asc" }], take: limit,
      select: { id: true, date: true, dueDate: true, kind: true, docNo: true, note: true, debit: true, credit: true, currency: true, fxDebit: true, fxCredit: true, refType: true, refId: true, customer: { select: { id: true, name: true, customerNo: true } } },
    }),
    db.accountMovement.count({ where: w }),
    db.accountMovement.aggregate({ where: w, _sum: { debit: true, credit: true } }),
    db.accountMovement.groupBy({ by: ["kind"], where: w, _sum: { debit: true, credit: true }, _count: { _all: true } }),
  ]);
  return {
    rows: rows.map((r) => ({ ...r, debit: n(r.debit), credit: n(r.credit), fxDebit: r.fxDebit == null ? null : n(r.fxDebit), fxCredit: r.fxCredit == null ? null : n(r.fxCredit), kindLabel: CARI_KIND[r.kind] ?? r.kind })),
    count, debit: n(sums._sum.debit), credit: n(sums._sum.credit),
    byKind: byKind.map((k) => ({ kind: k.kind, label: CARI_KIND[k.kind] ?? k.kind, count: k._count._all, debit: n(k._sum.debit), credit: n(k._sum.credit) })).sort((a, b) => b.debit + b.credit - (a.debit + a.credit)),
  };
}

/** Aylık analiz: cari başına ay ay borç ve alacak (Wolvox Cari Hareket Analizi Aylık). */
export async function cariMonthly(f: CariMoveFilter, measure: "borc" | "alacak" | "net") {
  const months = monthKeys(f.from, f.to);
  if (months.length > 24) return { months, rows: [], totals: [], total: 0, tooLong: true };
  const rows = await db.accountMovement.findMany({ where: where(f), select: { date: true, debit: true, credit: true, customer: { select: { id: true, name: true, customerNo: true } } } });
  const idx = new Map(months.map((m, i) => [m, i]));
  const m = new Map<string, { id: string; name: string; no: number | null; cells: number[] }>();
  for (const r of rows) {
    const i = idx.get(monthOf(r.date));
    if (i == null) continue;
    const v = measure === "borc" ? n(r.debit) : measure === "alacak" ? n(r.credit) : n(r.debit) - n(r.credit);
    if (!v) continue;
    const a = m.get(r.customer.id) ?? { id: r.customer.id, name: r.customer.name, no: r.customer.customerNo, cells: months.map(() => 0) };
    a.cells[i] += v;
    m.set(r.customer.id, a);
  }
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const out = [...m.values()].map((a) => ({ ...a, cells: a.cells.map(r2), total: r2(a.cells.reduce((s, x) => s + x, 0)) })).sort((a, b) => Math.abs(b.total) - Math.abs(a.total));
  const totals = months.map((_, i) => r2(out.reduce((s, x) => s + x.cells[i], 0)));
  return { months, rows: out, totals, total: r2(totals.reduce((s, x) => s + x, 0)), tooLong: false };
}
