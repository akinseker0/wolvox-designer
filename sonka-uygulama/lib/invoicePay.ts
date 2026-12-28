import type { Prisma, PrismaClient } from "@prisma/client";
import { asLines, totalsOf } from "./invoice";
import { jl } from "./jsonList";

type Tx = Prisma.TransactionClient | PrismaClient;
const r2 = (v: number) => Math.round(v * 100) / 100;
const num = (v: unknown) => Number(v ?? 0);

/** Tutarlar faturanın para biriminde (dövizli faturada döviz, Wolvox gibi). linked: faturaya elle bağlanan tahsilat / ödeme. */
export type InvPay = { currency: string; total: number; paid: number; rest: number; linked: number };
type InvLite = { id: string; direction: string; type: string; docType: string | null; status: string; currency: string; fxRate: unknown; totals: unknown; workOrderIds: unknown; lines: unknown };

/** [MÜŞTERİ 2026-12-28] Faturanın ödenen ve kalan tutarı (faturanın para biriminde), Wolvox'taki "kapalı fatura" gibi.
 *  Ödenen: bu faturaya bağlanan cari tahsilat / ödemeler (AccountMovement.invoiceId) + faturadaki servis ve mağaza satışlarının
 *  kendi tahsilatları. İade faturası ve kesilmemiş fatura için hesaplanmaz. */
export async function invoicePays(tx: Tx, invs: InvLite[]): Promise<Map<string, InvPay>> {
  const out = new Map<string, InvPay>();
  const list = invs.filter((i) => i.status === "SENT" && i.type !== "IADE" && i.docType !== "ALIS_IADE");
  if (!list.length) return out;
  const ids = list.map((i) => i.id);
  const cur = new Map(list.map((i) => [i.id, { c: i.currency, rate: i.currency !== "TRY" ? num(i.fxRate) || 1 : 1 }]));
  // bağlı hareket faturanın para birimindeyse döviz tutarı, değilse TL tutarı fatura kuruyla çevrilir
  const linked = await tx.accountMovement.findMany({ where: { invoiceId: { in: ids } }, select: { invoiceId: true, debit: true, credit: true, currency: true, fxDebit: true, fxCredit: true } });
  const lk = new Map<string, { d: number; c: number }>();
  for (const x of linked) {
    const k = cur.get(x.invoiceId!)!;
    const same = k.c !== "TRY" && x.currency === k.c && x.fxDebit != null;
    const v = lk.get(x.invoiceId!) ?? { d: 0, c: 0 };
    v.d += same ? num(x.fxDebit) : num(x.debit) / k.rate;
    v.c += same ? num(x.fxCredit) : num(x.credit) / k.rate;
    lk.set(x.invoiceId!, v);
  }
  // servis / mağaza satışı satırlı faturada o belgelerin tahsilatı da faturayı kapatır
  const wo = new Map(list.map((i) => [i.id, jl(i.workOrderIds)]));
  const sale = new Map(list.map((i) => [i.id, [...new Set(asLines(i.lines).map((l) => l.source ?? "").filter((s) => s.startsWith("SALE:")).map((s) => s.slice(5)))]]));
  // kesilmiş iade faturası asıl faturanın kalanını düşürür
  const rets = await tx.invoice.findMany({ where: { refInvoiceId: { in: ids }, status: "SENT", OR: [{ type: "IADE" }, { docType: "ALIS_IADE" }] }, select: { refInvoiceId: true, totals: true, currency: true, fxRate: true } });
  const ret = new Map<string, number>(); // asıl faturanın para biriminde
  for (const r of rets) {
    const k = cur.get(r.refInvoiceId!)!;
    const v = r.currency === k.c ? totalsOf(r.totals).payable : (totalsOf(r.totals).payable * (r.currency !== "TRY" ? num(r.fxRate) || 1 : 1)) / k.rate;
    ret.set(r.refInvoiceId!, (ret.get(r.refInvoiceId!) ?? 0) + v);
  }
  const docIds = [...[...wo.values()].flat(), ...[...sale.values()].flat()];
  const docPaid = new Map<string, number>();
  if (docIds.length) {
    const rows = await tx.accountMovement.findMany({ where: { refType: { in: ["WorkOrder", "Sale"] }, refId: { in: docIds }, kind: { notIn: ["IS_EMRI", "SATIS"] } }, select: { refId: true, debit: true, credit: true } });
    for (const r of rows) docPaid.set(r.refId!, (docPaid.get(r.refId!) ?? 0) + num(r.credit) - num(r.debit));
  }
  for (const i of list) {
    const t = totalsOf(i.totals);
    const k = cur.get(i.id)!;
    const total = r2(Math.max(0, t.payable - (ret.get(i.id) ?? 0)));
    const l = lk.get(i.id) ?? { d: 0, c: 0 };
    const own = i.direction === "GELEN" ? l.d - l.c : l.c - l.d;
    const docs = i.direction === "GELEN" ? 0 : [...(wo.get(i.id) ?? []), ...(sale.get(i.id) ?? [])].reduce((a, id) => a + (docPaid.get(id) ?? 0), 0) / k.rate;
    const paid = r2(Math.max(0, own + docs));
    out.set(i.id, { currency: k.c, total, paid, rest: r2(Math.max(0, total - paid)), linked: r2(own) });
  }
  return out;
}

export const invPaySelect = { id: true, direction: true, type: true, docType: true, status: true, currency: true, fxRate: true, totals: true, workOrderIds: true, lines: true } as const;
