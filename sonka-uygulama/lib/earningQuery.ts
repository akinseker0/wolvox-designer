import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { monthBounds } from "./finance";

export const EARNING_TYPE: Record<string, string> = { IS_EMRI: "İş emri", SATICI_PRIMI: "Satış (satıcı primi)", SATIS_PRIMI: "Satış primi", FIRMA_PAYI: "Firma payı" };

/** Hakediş listesi: ay + durum + personel (FIRMA_PAYI partner özetinde görünür) */
export async function earningList(month: string, status: string | undefined, userId: string | undefined) {
  const b = monthBounds(month);
  const where: Prisma.EarningWhereInput = {
    type: { not: "FIRMA_PAYI" }, userId: userId ? userId : { not: null },
    ...(status === "PENDING" ? { status: "PENDING" } : status === "PAID" ? { status: "PAID" } : {}),
    // bekleyenler ay fark etmeksizin görünür; ödenenler ödeme ayına, diğerleri oluşma ayına göre
    OR: status === "PENDING" ? undefined : [{ createdAt: { gte: b.from, lt: b.to } }, { paidAt: { gte: b.from, lt: b.to } }, ...(status === "PAID" ? [] : [{ status: "PENDING" as const }])],
  };
  const rows = await db.earning.findMany({
    where,
    include: { user: { select: { id: true, name: true } }, workOrder: { select: { id: true, orderNo: true, customer: { select: { name: true } }, service: { select: { name: true } } } }, lines: true },
    orderBy: [{ createdAt: "desc" }],
  });
  // Satış primlerinde satış ve müşteri (Earning.saleId ilişki değil; ayrıca okunur)
  const saleIds = [...new Set(rows.map((r) => r.saleId).filter((x): x is string => !!x))];
  const sales = saleIds.length ? await db.sale.findMany({ where: { id: { in: saleIds } }, select: { id: true, saleNo: true, customer: { select: { name: true } } } }) : [];
  const byId = new Map(sales.map((x) => [x.id, { id: x.id, saleNo: x.saleNo, customer: x.customer?.name ?? "Perakende müşteri" }]));
  // Satış faturasına elle eklenen hakedişlerde fatura
  const invIds = [...new Set(rows.map((r) => r.invoiceId).filter((x): x is string => !!x))];
  const invs = invIds.length ? await db.invoice.findMany({ where: { id: { in: invIds } }, select: { id: true, invoiceNo: true, buyerName: true, status: true } }) : [];
  const invById = new Map(invs.map((x) => [x.id, x]));
  return rows.map((r) => ({ ...r, sale: r.saleId ? byId.get(r.saleId) ?? null : null, invoice: r.invoiceId ? invById.get(r.invoiceId) ?? null : null }));
}
