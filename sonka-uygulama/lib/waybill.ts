// [MÜŞTERİ 9] İrsaliye yardımcıları (sunucu): satış faturası bağlantısı, kaynak belgelerden satır önerisi, veri.
import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { UserError } from "./action";
import { bumpOrderLines, remainingQty } from "./order";
import { applyWaybillInvoiceCore, checkWaybillLines, wbLineLeft, type WaybillType } from "./waybill-core";
import type { ILine } from "./invoice";

type Tx = Prisma.TransactionClient;

export * from "./waybill-core";

export const waybillInclude = {
  lines: { orderBy: { sort: "asc" } },
  customer: { select: { id: true, name: true, phone: true, customerNo: true, taxNumber: true, nationalId: true, taxOffice: true } },
  warehouse: { select: { id: true, name: true } }, toWarehouse: { select: { id: true, name: true } },
  salesOrder: { select: { id: true, docNo: true } }, project: { select: { id: true, name: true } }, photos: { orderBy: { createdAt: "asc" } },
} satisfies Prisma.WaybillInclude;
export type FullWaybill = Prisma.WaybillGetPayload<{ include: typeof waybillInclude }>;

/** Satış faturası (SATIS / IADE) için irsaliye denetimi. */
export async function assertWaybillSales(tx: Tx | typeof db, lines: ILine[], customerId: string | null, currency: string, invType: string) {
  const err = await checkWaybillLines(tx, lines, { customerId, currency, types: invType === "IADE" ? ["SATIS_IADE"] : ["SATIS"] });
  if (err) throw new UserError(err);
}

/** Satış faturası kesiminde +1, iptalinde −1: irsaliye ve (varsa) sipariş satırlarının faturalanan miktarı. */
export async function applyWaybillInvoice(tx: Tx, lines: ILine[], sign: 1 | -1, userId?: string | null) {
  const ol = await applyWaybillInvoiceCore(tx, lines, sign);
  if (ol.size) await bumpOrderLines(tx, ol, sign, { invoiced: true }, userId);
}

/** Seçilen irsaliyelerin faturalanmamış satırları fatura satırı olarak (kaynak WB:). Hepsi aynı cari, tür ve para biriminde olmalı. */
export async function fromWaybills(ids: string[]) {
  const ws = await db.waybill.findMany({ where: { id: { in: ids } }, include: { lines: { orderBy: { sort: "asc" } }, customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } }, orderBy: { date: "asc" } });
  if (!ws.length || ws.length !== new Set(ids).size) return { error: "İrsaliye bulunamadı" as const };
  if (ws.some((w) => w.cancelledAt)) return { error: "İptal edilmiş irsaliye faturalanmaz" as const };
  const first = ws[0];
  if (ws.some((w) => w.type !== first.type)) return { error: "Aynı faturaya yalnız aynı türdeki irsaliyeler aktarılır" as const };
  if (first.type === "TRANSFER") return { error: "Depolar arası sevk irsaliyesi faturalanmaz" as const };
  if (ws.some((w) => w.customerId !== first.customerId) || !first.customerId) return { error: "Aynı faturaya yalnız aynı carinin irsaliyeleri aktarılır" as const };
  if (ws.some((w) => w.currency !== first.currency)) return { error: "İrsaliyelerin para birimi farklı" as const };
  const lines: ILine[] = ws.flatMap((w) => w.lines.filter((l) => wbLineLeft(l) > 0).map((l) => ({
    productId: l.productId, name: l.name, description: `İrsaliye ${w.docNo}`, quantity: wbLineLeft(l), unit: l.unit, vatRate: l.vatRate, discountPct: n(l.discountPct), unitPrice: n(l.unitPrice), source: `WB:${l.id}`,
  })));
  if (!lines.length) return { error: "Seçilen irsaliyelerde faturalanacak miktar kalmadı" as const };
  const rate = first.currency === "TRY" ? null : ws.map((w) => (w.fxRate ? n(w.fxRate) : 0)).find((x) => x > 0) ?? null;
  return { waybills: ws, customer: first.customer, type: first.type as WaybillType, currency: first.currency, fxRate: rate, warehouseId: first.warehouseId, lines };
}

const KDV = (v: number, rate: number) => v / (1 + rate / 100);

/** Siparişin sevk edilmemiş kalanı irsaliye satırı olarak. Fiyat KDV hariç, satır ve genel indirim uygulanmış birim fiyat. */
export async function orderToWaybillLines(orderId: string) {
  const o = await db.salesOrder.findUnique({ where: { id: orderId }, include: { lines: { orderBy: { sort: "asc" } } } });
  if (!o) return { error: "Sipariş bulunamadı" as const };
  if (o.cancelledAt) return { error: "Sipariş iptal edilmiş" as const };
  // genel indirim siparişte KDV dahil toplamdan düşülür; oran da KDV dahil toplama göre alınır (fiyatlar KDV hariç girilmiş olsa bile)
  const gross = o.lines.reduce((a, l) => { const b = (n(l.quantity) - n(l.cancelledQty)) * n(l.unitPrice) * (1 - n(l.discountPct) / 100); return a + (o.pricesIncludeVat ? b : b * (1 + l.vatRate / 100)); }, 0);
  const g = gross > 0 ? Math.min(1, n(o.generalDiscount) / gross) : 0;
  const lines = o.lines.filter((l) => remainingQty(l) > 0).map((l) => ({
    salesOrderLineId: l.id, productId: l.productId, name: l.name, unit: l.unit, quantity: remainingQty(l), max: remainingQty(l), vatRate: l.vatRate,
    unitPrice: Math.round((o.pricesIncludeVat ? KDV(n(l.unitPrice), l.vatRate) : n(l.unitPrice)) * (1 - n(l.discountPct) / 100) * (1 - g) * 10000) / 10000,
  }));
  if (!lines.length) return { error: "Siparişte sevk edilecek miktar kalmadı" as const };
  return { order: o, lines };
}

/** Projenin irsaliyeye girmemiş ürün kalemleri (stok proje kaleminden zaten düştü). */
export async function projectToWaybillLines(projectId: string) {
  const p = await db.project.findUnique({ where: { id: projectId }, include: { items: { where: { kind: { in: ["PRODUCT_SALE", "PRODUCT_USE"] }, productId: { not: null } }, orderBy: { date: "asc" } } } });
  if (!p) return { error: "Proje bulunamadı" as const };
  const used = await db.waybillLine.groupBy({ by: ["projectItemId"], where: { projectItemId: { in: p.items.map((i) => i.id) }, waybill: { cancelledAt: null } }, _sum: { quantity: true } });
  const usedMap = new Map(used.map((u) => [u.projectItemId!, n(u._sum.quantity)]));
  const prods = await db.product.findMany({ where: { id: { in: p.items.map((i) => i.productId!) } }, select: { id: true, name: true, vatRate: true, unit: { select: { name: true } } } });
  const lines = p.items.map((i) => {
    const left = Math.round((n(i.quantity) - (usedMap.get(i.id) ?? 0)) * 1000) / 1000;
    const pr = prods.find((x) => x.id === i.productId);
    return { projectItemId: i.id, productId: i.productId, name: i.title || pr?.name || "Ürün", unit: pr?.unit?.name ?? null, quantity: left, max: left, vatRate: pr?.vatRate ?? 20, unitPrice: Math.round(KDV(n(i.unitPrice), pr?.vatRate ?? 20) * 10000) / 10000 }; // proje fiyatı KDV dahil
  }).filter((l) => l.quantity > 0);
  if (!lines.length) return { error: "Projede irsaliyeye girmemiş ürün kalemi yok" as const };
  return { project: p, lines };
}
