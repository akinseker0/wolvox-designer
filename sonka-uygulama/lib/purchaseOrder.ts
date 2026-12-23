import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { UserError } from "./action";
import type { InvLine } from "./invoiceCalc";

/** [MÜŞTERİ 11b.2] Satın alma siparişi (Wolvox SIPARIS alış türü). Alış faturası satırı kaynağı "PO:<satırId>". */
type Tx = Prisma.TransactionClient;
type DbLike = Tx | typeof db;
export const PO_STATUS: Record<string, string> = { ACIK: "Açık", KISMI: "Kısmen geldi", TAMAM: "Tamamlandı", IPTAL: "İptal" };
export const PO_BADGE: Record<string, string> = { ACIK: "b-CENTER", KISMI: "b-ASSIGNED", TAMAM: "b-COMPLETED", IPTAL: "b-CANCELLED" };

export const poLeft = (l: { quantity: Prisma.Decimal | number; receivedQty: Prisma.Decimal | number }) => Math.max(0, Math.round((n(l.quantity) - n(l.receivedQty)) * 1000) / 1000);
export function poStatusOf(lines: { quantity: Prisma.Decimal | number; receivedQty: Prisma.Decimal | number }[]) {
  const got = lines.reduce((a, l) => a + n(l.receivedQty), 0);
  if (got <= 0.0005) return "ACIK";
  return lines.every((l) => poLeft(l) <= 0.0005) ? "TAMAM" : "KISMI";
}
export const poTotal = (lines: { quantity: Prisma.Decimal | number; unitPrice: Prisma.Decimal | number; vatRate: number; discountPct: Prisma.Decimal | number }[]) =>
  Math.round(lines.reduce((a, l) => a + n(l.quantity) * n(l.unitPrice) * (1 - n(l.discountPct) / 100) * (1 + l.vatRate / 100), 0) * 100) / 100;

const qtys = (lines: InvLine[]) => {
  const m = new Map<string, number>();
  for (const l of lines) if (l.source?.startsWith("PO:")) m.set(l.source.slice(3), (m.get(l.source.slice(3)) ?? 0) + n(l.quantity));
  return m;
};

/** Siparişten gelen satırlar: aynı tedarikçi, TL, iptal edilmemiş sipariş, kalan miktarı aşmaz. */
export async function assertPOLines(tx: DbLike, lines: InvLine[], customerId: string, currency: string, docType: string) {
  const m = qtys(lines);
  if (!m.size) return;
  if (docType !== "ALIS") throw new UserError("Satın alma siparişi yalnız alış faturasına aktarılır");
  if (currency !== "TRY") throw new UserError("Satın alma siparişi satırları TL faturalanır");
  const ls = await tx.purchaseOrderLine.findMany({ where: { id: { in: [...m.keys()] } }, include: { order: { select: { docNo: true, supplierId: true, status: true } } } });
  if (ls.length !== m.size) throw new UserError("Faturadaki sipariş satırı bulunamadı; satırı silip siparişten yeniden aktarın");
  for (const l of ls) {
    if (l.order.status === "IPTAL") throw new UserError(`Sipariş ${l.order.docNo} iptal edilmiş`);
    if (l.order.supplierId !== customerId) throw new UserError(`Sipariş ${l.order.docNo} başka bir tedarikçinin`);
    const q = m.get(l.id)!;
    if (q > poLeft(l) + 0.0005) throw new UserError(`${l.name}: siparişte gelecek ${poLeft(l)} kaldı, faturada ${q} yazıyor`);
  }
}

/** Alış faturası işlenince +1, iptalde −1: gelen miktar ve sipariş durumu. */
export async function applyPOInvoice(tx: Tx, lines: InvLine[], sign: 1 | -1) {
  const m = qtys(lines);
  if (!m.size) return;
  const orders = new Set<string>();
  // Satırlar işlem bitene dek kilitlenir: aynı sipariş iki faturaya aynı anda aktarılırsa ikincisi birincinin kaydını bekler,
  // sonra güncel miktarla kontrol edilir; kalan aşılırsa işlem geri alınır.
  const ids = [...m.keys()].sort();
  await tx.$queryRaw`SELECT id FROM \`PurchaseOrderLine\` WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE`;
  for (const [id, q] of m) {
    const l = await tx.purchaseOrderLine.update({ where: { id }, data: { receivedQty: { increment: sign * q } } });
    if (n(l.receivedQty) < -0.0005) throw new UserError(`${l.name}: gelen miktar eksiye düşüyor`);
    if (sign > 0 && n(l.receivedQty) > n(l.quantity) + 0.0005)
      throw new UserError(`${l.name}: siparişte gelecek ${Math.max(0, Math.round((n(l.quantity) - n(l.receivedQty) + q) * 1000) / 1000)} kalmıştı; satır bu arada başka bir faturaya girmiş, sayfayı yenileyin`);
    orders.add(l.orderId);
  }
  for (const oid of orders) {
    const o = await tx.purchaseOrder.findUnique({ where: { id: oid }, include: { lines: true } });
    if (o && o.status !== "IPTAL") await tx.purchaseOrder.update({ where: { id: oid }, data: { status: poStatusOf(o.lines) } });
  }
}

/** Siparişten alış faturası: kalan miktarlar, KDV hariç fiyat. */
export async function fromPurchaseOrder(id: string) {
  const o = await db.purchaseOrder.findUnique({ where: { id }, include: { supplier: { select: { id: true, name: true } }, lines: { orderBy: { sort: "asc" } } } });
  if (!o) return { error: "Sipariş bulunamadı" as const };
  if (o.status === "IPTAL") return { error: "Sipariş iptal edilmiş" as const };
  const lines: InvLine[] = o.lines.filter((l) => poLeft(l) > 0).map((l) => ({ productId: l.productId, name: l.name, quantity: poLeft(l), unit: l.unit, unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct), source: `PO:${l.id}` }) as InvLine);
  if (!lines.length) return { error: "Siparişteki her şey geldi; faturalanacak kalan yok" as const };
  return { order: o, supplier: o.supplier, lines };
}
