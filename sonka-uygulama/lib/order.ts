// [MÜŞTERİ 8c] Satış siparişi yardımcıları: durum, kalan miktar, stok ayırma ve fatura bağlantısı.
// Fatura satırı kaynağı "SO:<siparişSatırıId>". Kesilen faturada miktar invoicedQty'ye eklenir, iptalde geri düşer.
// Teslim edilen = max(irsaliye ile teslim, faturalanan). Kalan = miktar − iptal − teslim edilen.
import "server-only";
import type { Prisma } from "@prisma/client";
import { UserError } from "./action";
import { n } from "./format";
import type { ILine } from "./invoice";

type Tx = Prisma.TransactionClient;
type DbLike = Pick<Tx, "salesOrderLine">;

export const ORDER_STATUS: Record<string, string> = { ACIK: "Açık", KISMI: "Kısmi teslim", TAMAMLANDI: "Tamamlandı", IPTAL: "İptal" };
export const ORDER_BADGE: Record<string, string> = { ACIK: "b-ASSIGNED", KISMI: "b-warn", TAMAMLANDI: "b-COMPLETED", IPTAL: "b-CANCELLED" };

type QLineLike = { quantity: unknown; deliveredQty: unknown; invoicedQty: unknown; cancelledQty: unknown };
const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const doneQty = (l: QLineLike) => Math.max(n(l.deliveredQty as never), n(l.invoicedQty as never));
export const remainingQty = (l: QLineLike) => Math.max(0, r3(n(l.quantity as never) - n(l.cancelledQty as never) - doneQty(l)));
/** Faturalanabilir kalan (teslim edilmiş ama faturalanmamış dahil). */
export const toInvoiceQty = (l: QLineLike) => Math.max(0, r3(n(l.quantity as never) - n(l.cancelledQty as never) - n(l.invoicedQty as never)));

export function orderStatusOf(o: { cancelledAt: Date | null; lines: QLineLike[] }) {
  if (o.cancelledAt) return "IPTAL";
  const open = o.lines.filter((l) => n(l.quantity as never) - n(l.cancelledQty as never) > 0.0005);
  if (!open.length) return "TAMAMLANDI";
  if (open.every((l) => remainingQty(l) <= 0.0005)) return "TAMAMLANDI";
  return o.lines.some((l) => doneQty(l) > 0.0005) ? "KISMI" : "ACIK";
}

/** Durumu yeniden hesaplar ve kalan miktar kadar stok ayırır (açık siparişte). */
export async function refreshOrder(tx: Tx, orderId: string, userId?: string | null) {
  const o = await tx.salesOrder.findUnique({ where: { id: orderId }, include: { lines: true } });
  if (!o) return;
  const status = orderStatusOf(o);
  if (status !== o.status) await tx.salesOrder.update({ where: { id: o.id }, data: { status } });
  await tx.stockReservation.deleteMany({ where: { refType: "SalesOrder", refId: o.id, status: "ACTIVE" } });
  if (status === "IPTAL" || status === "TAMAMLANDI") return;
  const byProduct = new Map<string, number>();
  for (const l of o.lines) if (l.productId) byProduct.set(l.productId, (byProduct.get(l.productId) ?? 0) + remainingQty(l));
  const prods = await tx.product.findMany({ where: { id: { in: [...byProduct.keys()] }, deletedAt: null }, select: { id: true } });
  const ok = new Set(prods.map((p) => p.id));
  for (const [productId, q] of byProduct) {
    if (q <= 0.0005 || !ok.has(productId)) continue;
    await tx.stockReservation.create({ data: { productId, warehouseId: o.warehouseId, quantity: r3(q), refType: "SalesOrder", refId: o.id, refLabel: `Sipariş ${o.docNo}`, customerId: o.customerId, validUntil: o.deliveryDate, userId: userId ?? null } });
  }
}

/** Fatura satırlarındaki sipariş miktarları (satır id → miktar). */
export function orderQtys(lines: ILine[]) {
  const m = new Map<string, number>();
  for (const l of lines) {
    const s = l.source ?? "";
    if (s.startsWith("SO:")) m.set(s.slice(3), (m.get(s.slice(3)) ?? 0) + n(l.quantity));
  }
  return m;
}

/** Taslak / kesim kontrolü: sipariş açık, müşteri aynı, miktar faturalanmamış kalanı aşmıyor. */
export async function assertOrderLines(tx: Tx | DbLike, lines: ILine[], customerId: string | null, currency: string) {
  const m = orderQtys(lines);
  if (!m.size) return;
  if (!customerId) throw new UserError("Siparişten gelen satırlar için kayıtlı müşteri seçili olmalı");
  const ols = await tx.salesOrderLine.findMany({ where: { id: { in: [...m.keys()] } }, include: { order: { select: { docNo: true, customerId: true, cancelledAt: true, currency: true } } } });
  if (ols.length !== m.size) throw new UserError("Faturadaki sipariş satırı bulunamadı; satırı silip siparişten yeniden aktarın");
  for (const ol of ols) {
    if (ol.order.cancelledAt) throw new UserError(`Sipariş ${ol.order.docNo} iptal edilmiş; satırlarını faturadan çıkarın`);
    if (ol.order.customerId !== customerId) throw new UserError(`Sipariş ${ol.order.docNo} başka bir müşterinin`);
    if (ol.order.currency !== currency) throw new UserError(`Sipariş ${ol.order.docNo} ${ol.order.currency} cinsinden; faturayı da ${ol.order.currency} kesin`);
    const q = m.get(ol.id)!;
    const left = toInvoiceQty(ol);
    if (q > left + 0.0005) throw new UserError(`${ol.name}: siparişte faturalanacak ${left} kaldı, faturada ${q} yazıyor`);
  }
}

/** Kesimde +1, iptalde −1: invoicedQty değişir, sipariş durumu ve stok ayırma yenilenir. */
export async function applyOrderInvoice(tx: Tx, lines: ILine[], sign: 1 | -1, userId?: string | null) {
  const m = orderQtys(lines);
  if (!m.size) return;
  const orders = new Set<string>();
  for (const [id, q] of m) {
    const ol = await tx.salesOrderLine.findUnique({ where: { id } });
    if (!ol) continue;
    const next = Math.max(0, r3(n(ol.invoicedQty) + sign * q));
    await tx.salesOrderLine.update({ where: { id }, data: { invoicedQty: next } });
    orders.add(ol.orderId);
  }
  for (const o of orders) await refreshOrder(tx, o, userId);
}
