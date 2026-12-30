// [MÜŞTERİ 2026-12-30] Ürünün belge belge alış ve satış fiyatları. Fiyat geçmişi sayfası ve stok kartındaki
// "Son alış / Son satış" aynı hesabı kullanır; iki yerde farklı sonuç çıkmaz.
import "server-only";
import { db } from "./db";
import { n } from "./format";

export type PriceRow = { key: string; date: Date; doc: string; href?: string; who: string; q: number; price: number; cur: string };

/** Birim fiyatlar KDV hariç ve satır iskontosu düşülmüş. Mağaza satışı satırı KDV dahil tutulur; ürünün KDV oranıyla
 *  KDV hariçe çevrilir (kâr raporundaki gibi). Faturaya aktarılmış mağaza satışı yalnız faturadan sayılır. */
export async function priceHistory(productId: string, vatRate: number, take = 200): Promise<{ buys: PriceRow[]; sells: PriceRow[] }> {
  const [inLines, manual, outLines, saleLines] = await Promise.all([
    db.invoiceLine.findMany({ where: { productId, invoice: { direction: "GELEN", status: { not: "CANCELLED" }, OR: [{ docType: "ALIS" }, { docType: null }] } }, include: { invoice: { select: { id: true, docType: true, docNo: true, invoiceNo: true, supplierInvoiceNo: true, issuedAt: true, createdAt: true, currency: true, customer: { select: { name: true } } } } }, orderBy: { invoice: { createdAt: "desc" } }, take }),
    db.stockMovement.findMany({ where: { productId, kind: "IN", unitCost: { not: null }, refType: null }, orderBy: { createdAt: "desc" }, take: Math.min(take, 100), select: { id: true, createdAt: true, date: true, quantity: true, unitCost: true, note: true } }),
    db.invoiceLine.findMany({ where: { productId, invoice: { direction: "GIDEN", status: { in: ["SENT", "ERROR"] }, type: { not: "IADE" } } }, include: { invoice: { select: { id: true, docNo: true, invoiceNo: true, issuedAt: true, createdAt: true, currency: true, customer: { select: { name: true } } } } }, orderBy: { invoice: { createdAt: "desc" } }, take }),
    db.saleLine.findMany({ where: { productId, sale: { cancelledAt: null } }, include: { sale: { select: { id: true, saleNo: true, createdAt: true, customer: { select: { name: true } } } } }, orderBy: { sale: { createdAt: "desc" } }, take }),
  ]);
  const invoicedSales = new Set(outLines.flatMap((l) => (l.source?.startsWith("SALE:") ? [l.source.slice(5)] : [])));
  const net = (gross: number) => Math.round((gross / (1 + vatRate / 100)) * 10000) / 10000;
  const buys: PriceRow[] = [
    ...inLines.map((l) => ({ key: l.id, date: l.invoice.issuedAt ?? l.invoice.createdAt, doc: `Alış ${l.invoice.supplierInvoiceNo ?? l.invoice.docNo ?? l.invoice.invoiceNo ?? ""}`.trim(), href: l.invoice.docType ? `/fatura/alis/${l.invoice.id}` : `/fatura/${l.invoice.id}`, who: l.invoice.customer?.name ?? "—", q: n(l.quantity), price: n(l.unitPrice) * (1 - n(l.discountPct) / 100), cur: l.invoice.currency })),
    ...manual.map((m) => ({ key: m.id, date: m.date ?? m.createdAt, doc: "Elle stok girişi", who: m.note ?? "—", q: n(m.quantity), price: n(m.unitCost), cur: "TRY" })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());
  const sells: PriceRow[] = [
    ...outLines.map((l) => ({ key: l.id, date: l.invoice.issuedAt ?? l.invoice.createdAt, doc: `Fatura ${l.invoice.invoiceNo ?? l.invoice.docNo ?? ""}`.trim(), href: `/fatura/${l.invoice.id}`, who: l.invoice.customer?.name ?? "—", q: n(l.quantity), price: n(l.unitPrice) * (1 - n(l.discountPct) / 100), cur: l.invoice.currency })),
    ...saleLines.filter((l) => !invoicedSales.has(l.sale.id)).map((l) => ({ key: l.id, date: l.sale.createdAt, doc: `Satış #${l.sale.saleNo}`, href: `/satis/${l.sale.id}`, who: l.sale.customer?.name ?? "Müşteri seçilmedi", q: n(l.quantity), price: net(n(l.quantity) ? (n(l.unitPrice) * n(l.quantity) - n(l.discount)) / n(l.quantity) : n(l.unitPrice)), cur: "TRY" })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());
  return { buys, sells };
}

export const priceText = (v: number, cur = "TRY") => `${v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${cur === "TRY" ? "TL" : cur}`;
