import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n, isoDate, showPhone } from "./format";
import { addressLine } from "@/components/address";
import { quoteCalc } from "./quoteCalc";
import type { DocInit } from "@/app/(app)/teklifler/quote-form";

export const orderInclude = { lines: { orderBy: { sort: "asc" } }, customer: { select: { id: true, name: true, phone: true, email: true, customerNo: true } } } satisfies Prisma.SalesOrderInclude;
export type FullOrder = Prisma.SalesOrderGetPayload<{ include: typeof orderInclude }>;

export const orderTotals = (o: { pricesIncludeVat: boolean; generalDiscount: Prisma.Decimal; lines: { name: string; quantity: Prisma.Decimal; unitPrice: Prisma.Decimal; vatRate: number; discountPct: Prisma.Decimal }[] }) =>
  quoteCalc(o.lines.map((l) => ({ name: l.name, quantity: n(l.quantity), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) })), o.pricesIncludeVat, n(o.generalDiscount));
export const orderTotalTl = (o: FullOrder) => orderTotals(o).total * (o.currency === "TRY" ? 1 : n(o.fxRate ?? 0));

export function orderToInit(o: FullOrder): DocInit {
  return {
    id: o.id, subject: "", validUntil: "", incl: o.pricesIncludeVat, status: "", notes: o.note ?? "", generalDiscount: n(o.generalDiscount), manual: null,
    lines: o.lines.map((l) => ({ productId: l.productId, name: l.name, description: l.description, quantity: n(l.quantity), unit: l.unit, unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct), label: l.productId ? l.name : "Özel satır" })),
    currency: o.currency, fxRate: o.fxRate == null ? null : n(o.fxRate), paymentTerms: o.paymentTerms ?? "", deliveryTerms: o.deliveryTerms ?? "", warrantyTerms: "", showImages: false,
    date: isoDate(o.date), deliveryDate: o.deliveryDate ? isoDate(o.deliveryDate) : "", warehouseId: o.warehouseId, shipAddress: o.shipAddress ?? "", quoteId: o.quoteId, projectId: o.projectId,
  };
}

/** Form yan verileri: depolar ve müşterinin adresleri (sevk adresi önerisi). */
export async function orderFormRefs(customerId: string | null) {
  const [warehouses, addrs] = await Promise.all([
    db.warehouse.findMany({ where: { isActive: true, type: { not: "PROJE" } }, select: { id: true, name: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    customerId ? db.customerAddress.findMany({ where: { customerId }, orderBy: { isPrimary: "desc" } }) : [],
  ]);
  return { warehouses, addresses: addrs.map((a) => addressLine(a)).filter((x) => x !== "—") };
}

export const custInfo = (c: { customerNo: number | null; phone: string | null }) => [c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ");
