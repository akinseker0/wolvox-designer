import type { Prisma, PrismaClient } from "@prisma/client";
import { asLines, totalsOf } from "./invoice";
import { jl } from "./jsonList";

type Tx = Prisma.TransactionClient | PrismaClient;
const r2 = (v: number) => Math.round(v * 100) / 100;
const num = (v: unknown) => Number(v ?? 0);

export type InvPay = { total: number; paid: number; rest: number };
type InvLite = { id: string; direction: string; type: string; docType: string | null; status: string; currency: string; fxRate: unknown; totals: unknown; workOrderIds: unknown; lines: unknown };

/** [MÜŞTERİ 2026-12-28] Faturanın ödenen ve kalan tutarı (TL), Wolvox'taki "kapalı fatura" gibi.
 *  Ödenen: bu faturaya bağlanan cari tahsilat / ödemeler (AccountMovement.invoiceId) + faturadaki servis ve mağaza satışlarının
 *  kendi tahsilatları. İade faturası ve kesilmemiş fatura için hesaplanmaz. */
export async function invoicePays(tx: Tx, invs: InvLite[]): Promise<Map<string, InvPay>> {
  const out = new Map<string, InvPay>();
  const list = invs.filter((i) => i.status === "SENT" && i.type !== "IADE" && i.docType !== "ALIS_IADE");
  if (!list.length) return out;
  const ids = list.map((i) => i.id);
  const linked = await tx.accountMovement.groupBy({ by: ["invoiceId"], where: { invoiceId: { in: ids } }, _sum: { debit: true, credit: true } });
  const lk = new Map(linked.map((x) => [x.invoiceId!, { d: num(x._sum.debit), c: num(x._sum.credit) }]));
  // servis / mağaza satışı satırlı faturada o belgelerin tahsilatı da faturayı kapatır
  const wo = new Map(list.map((i) => [i.id, jl(i.workOrderIds)]));
  const sale = new Map(list.map((i) => [i.id, [...new Set(asLines(i.lines).map((l) => l.source ?? "").filter((s) => s.startsWith("SALE:")).map((s) => s.slice(5)))]]));
  // kesilmiş iade faturası asıl faturanın kalanını düşürür
  const rets = await tx.invoice.findMany({ where: { refInvoiceId: { in: ids }, status: "SENT", OR: [{ type: "IADE" }, { docType: "ALIS_IADE" }] }, select: { refInvoiceId: true, totals: true, currency: true, fxRate: true } });
  const retTl = new Map<string, number>();
  for (const r of rets) retTl.set(r.refInvoiceId!, (retTl.get(r.refInvoiceId!) ?? 0) + totalsOf(r.totals).payable * (r.currency !== "TRY" ? num(r.fxRate) || 1 : 1));
  const docIds = [...[...wo.values()].flat(), ...[...sale.values()].flat()];
  const docPaid = new Map<string, number>();
  if (docIds.length) {
    const rows = await tx.accountMovement.findMany({ where: { refType: { in: ["WorkOrder", "Sale"] }, refId: { in: docIds }, kind: { notIn: ["IS_EMRI", "SATIS"] } }, select: { refId: true, debit: true, credit: true } });
    for (const r of rows) docPaid.set(r.refId!, (docPaid.get(r.refId!) ?? 0) + num(r.credit) - num(r.debit));
  }
  for (const i of list) {
    const t = totalsOf(i.totals);
    const total = r2(Math.max(0, t.payable * (i.currency !== "TRY" ? num(i.fxRate) || 1 : 1) - (retTl.get(i.id) ?? 0)));
    const l = lk.get(i.id) ?? { d: 0, c: 0 };
    const own = i.direction === "GELEN" ? l.d - l.c : l.c - l.d;
    const docs = i.direction === "GELEN" ? 0 : [...(wo.get(i.id) ?? []), ...(sale.get(i.id) ?? [])].reduce((a, id) => a + (docPaid.get(id) ?? 0), 0);
    const paid = r2(Math.max(0, own + docs));
    out.set(i.id, { total, paid, rest: r2(Math.max(0, total - paid)) });
  }
  return out;
}

export const invPaySelect = { id: true, direction: true, type: true, docType: true, status: true, currency: true, fxRate: true, totals: true, workOrderIds: true, lines: true } as const;
