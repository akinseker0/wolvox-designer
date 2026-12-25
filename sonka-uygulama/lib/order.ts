// [MÜŞTERİ 8c] Satış siparişi yardımcıları: durum, kalan miktar, stok ayırma ve fatura bağlantısı.
// Sevk iki yoldan olur: irsaliye (deliveredQty, stok irsaliyeden düşer) ya da irsaliyesiz doğrudan fatura
// (fatura satırı kaynağı "SO:<siparişSatırıId>", invoiceShippedQty, stok faturadan düşer). Bir birim yalnız bir yoldan sevk edilir.
// Sevk edilen = deliveredQty + invoiceShippedQty. Kalan = miktar − iptal − sevk edilen.
// invoicedQty faturalanan toplamdır (doğrudan fatura + irsaliyeden kesilen fatura).
import { FEATURES } from "./features";
import "server-only";
import { Prisma } from "@prisma/client";
import { UserError } from "./action";
import { n } from "./format";
import type { ILine } from "./invoice";

type Tx = Prisma.TransactionClient;
type DbLike = Pick<Tx, "salesOrderLine">;

export const ORDER_STATUS: Record<string, string> = { ACIK: "Açık", KISMI: "Kısmi teslim", TAMAMLANDI: "Tamamlandı", IPTAL: "İptal" };
export const ORDER_BADGE: Record<string, string> = { ACIK: "b-ASSIGNED", KISMI: "b-warn", TAMAMLANDI: "b-COMPLETED", IPTAL: "b-CANCELLED" };

type QLineLike = { quantity: unknown; deliveredQty: unknown; invoicedQty: unknown; cancelledQty: unknown; invoiceShippedQty: unknown };
const r3 = (v: number) => Math.round(v * 1000) / 1000;
/** Sevk edilen (irsaliye + irsaliyesiz fatura). */
export const doneQty = (l: QLineLike) => r3(n(l.deliveredQty as never) + n(l.invoiceShippedQty as never));
export const remainingQty = (l: QLineLike) => Math.max(0, r3(n(l.quantity as never) - n(l.cancelledQty as never) - doneQty(l)));
/** Siparişten doğrudan faturalanabilir: henüz sevk edilmemiş kalan (irsaliyeyle gidenler irsaliyeden faturalanır). */
export const toInvoiceQty = (l: QLineLike) => remainingQty(l);
/** Henüz faturalanmamış toplam (sevk edilmiş + edilmemiş). */
export const notInvoicedQty = (l: QLineLike) => Math.max(0, r3(n(l.quantity as never) - n(l.cancelledQty as never) - n(l.invoicedQty as never)));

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
  // [MÜŞTERİ 2026-12-25] Ayrılan stok kalktı: sipariş stok ayırmaz (eski kayıtlara dokunulmaz)
  if (!FEATURES.rezervasyon) return;
  await tx.stockReservation.deleteMany({ where: { refType: "SalesOrder", refId: o.id, status: "ACTIVE" } });
  if (status === "IPTAL" || status === "TAMAMLANDI") return;
  const byProduct = new Map<string, number>();
  for (const l of o.lines) if (l.productId) byProduct.set(l.productId, (byProduct.get(l.productId) ?? 0) + remainingQty(l));
  const prods = await tx.product.findMany({ where: { id: { in: [...byProduct.keys()] }, deletedAt: null }, select: { id: true } });
  const ok = new Set(prods.map((p) => p.id));
  for (const [productId, q] of byProduct) {
    if (q <= 0.0005 || !ok.has(productId)) continue;
    await tx.stockReservation.create({ data: { productId, warehouseId: o.warehouseId, quantity: r3(q), refType: "SalesOrder", refId: o.id, refLabel: `Sipariş ${o.docNo}`, customerId: o.customerId, validUntil: o.deliveryDate ? new Date(+o.deliveryDate + 86400000 - 1) : null, userId: userId ?? null } });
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

/** Kesimde +1, iptalde −1: doğrudan faturada invoicedQty ve invoiceShippedQty değişir, sipariş durumu ve stok ayırma yenilenir. */
export async function applyOrderInvoice(tx: Tx, lines: ILine[], sign: 1 | -1, userId?: string | null) {
  const m = orderQtys(lines);
  if (!m.size) return;
  await bumpOrderLines(tx, m, sign, { invoiced: true, shippedByInvoice: true }, userId);
}

/** Sipariş satırı sayaçlarını değiştirir (irsaliye: delivered; irsaliyeden fatura: invoiced). */
export async function bumpOrderLines(tx: Tx, m: Map<string, number>, sign: 1 | -1, what: { delivered?: boolean; invoiced?: boolean; shippedByInvoice?: boolean }, userId?: string | null) {
  const orders = new Set<string>();
  // Satırlar işlem bitene dek kilitlenir: iki kullanıcı aynı anda aynı siparişi sevk eder ya da faturalarsa ikincisi
  // birincinin kaydını bekler, sonra güncel miktarla kontrol edilir (kalan aşılırsa işlemi geri alınır).
  const ids = [...m.keys()].sort();
  if (ids.length) await tx.$queryRaw`SELECT id FROM \`SalesOrderLine\` WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE`;
  for (const [id, q] of m) {
    const ol = await tx.salesOrderLine.findUnique({ where: { id } });
    if (!ol) continue;
    const data: Prisma.SalesOrderLineUpdateInput = {};
    const delivered = what.delivered ? Math.max(0, r3(n(ol.deliveredQty) + sign * q)) : n(ol.deliveredQty);
    const invoiced = what.invoiced ? Math.max(0, r3(n(ol.invoicedQty) + sign * q)) : n(ol.invoicedQty);
    const byInvoice = what.shippedByInvoice ? Math.max(0, r3(n(ol.invoiceShippedQty) + sign * q)) : n(ol.invoiceShippedQty);
    if (sign > 0) {
      const open = r3(n(ol.quantity) - n(ol.cancelledQty));
      if ((what.delivered || what.shippedByInvoice) && delivered + byInvoice > open + 0.0005)
        throw new UserError(`${ol.name}: siparişte kalan ${remainingQty(ol)}; satır bu arada başka bir belgeyle sevk edilmiş ya da faturalanmış, sayfayı yenileyin`);
      if (what.invoiced && invoiced > open + 0.0005)
        throw new UserError(`${ol.name}: siparişte faturalanmamış ${notInvoicedQty(ol)} kaldı; satır bu arada başka bir faturaya girmiş, sayfayı yenileyin`);
    }
    if (what.delivered) data.deliveredQty = delivered;
    if (what.invoiced) data.invoicedQty = invoiced;
    if (what.shippedByInvoice) data.invoiceShippedQty = byInvoice;
    await tx.salesOrderLine.update({ where: { id }, data });
    orders.add(ol.orderId);
  }
  for (const o of orders) await refreshOrder(tx, o, userId);
}

// [MÜŞTERİ 8c.9] Sipariş iadesi: iade faturası satırı kaynağı "SOR:<siparişSatırıId>". Faturalanmış miktardan fazlası iade edilemez.
// İade sipariş durumunu ve kalan miktarı değiştirmez (mal sevk edilip faturalanmıştı); siparişte "İade edilen" olarak görünür, stok faturadan girer.
export const returnableQty = (l: { invoicedQty: unknown; returnedQty: unknown }) => Math.max(0, r3(n(l.invoicedQty as never) - n(l.returnedQty as never)));

export function returnQtys(lines: ILine[]) {
  const m = new Map<string, number>();
  for (const l of lines) {
    const s = l.source ?? "";
    if (s.startsWith("SOR:")) m.set(s.slice(4), (m.get(s.slice(4)) ?? 0) + n(l.quantity));
  }
  return m;
}

/** Taslak / kesim kontrolü: aynı müşteri ve para birimi, iade edilen miktar faturalanmış ve henüz iade edilmemiş miktarı aşmıyor. */
export async function assertOrderReturn(tx: Tx | DbLike, lines: ILine[], customerId: string | null, currency: string) {
  const m = returnQtys(lines);
  if (!m.size) return;
  if (!customerId) throw new UserError("Siparişten gelen iade satırları için kayıtlı müşteri seçili olmalı");
  const ols = await tx.salesOrderLine.findMany({ where: { id: { in: [...m.keys()] } }, include: { order: { select: { docNo: true, customerId: true, currency: true } } } });
  if (ols.length !== m.size) throw new UserError("İade faturasındaki sipariş satırı bulunamadı; satırı silip siparişten yeniden aktarın");
  for (const ol of ols) {
    if (ol.order.customerId !== customerId) throw new UserError(`Sipariş ${ol.order.docNo} başka bir müşterinin`);
    if (ol.order.currency !== currency) throw new UserError(`Sipariş ${ol.order.docNo} ${ol.order.currency} cinsinden; iade faturasını da ${ol.order.currency} kesin`);
    const q = m.get(ol.id)!;
    if (q > returnableQty(ol) + 0.0005) throw new UserError(`${ol.name}: siparişte iade edilebilecek ${returnableQty(ol)} var (faturalanan − iade edilen), iade faturasında ${q} yazıyor`);
  }
}

/** İade faturası kesilince +1, iptalde −1. Satırlar kilitlenir, kesimde faturalanan aşılırsa işlem geri alınır. */
export async function applyOrderReturn(tx: Tx, lines: ILine[], sign: 1 | -1) {
  const m = returnQtys(lines);
  if (!m.size) return;
  const ids = [...m.keys()].sort();
  await tx.$queryRaw`SELECT id FROM \`SalesOrderLine\` WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE`;
  for (const [id, q] of m) {
    const ol = await tx.salesOrderLine.findUnique({ where: { id } });
    if (!ol) continue;
    const next = Math.max(0, r3(n(ol.returnedQty) + sign * q));
    if (sign > 0 && next > n(ol.invoicedQty) + 0.0005)
      throw new UserError(`${ol.name}: siparişte iade edilebilecek ${returnableQty(ol)} kaldı; satır bu arada başka bir iadeye girmiş, sayfayı yenileyin`);
    await tx.salesOrderLine.update({ where: { id }, data: { returnedQty: next } });
  }
}
