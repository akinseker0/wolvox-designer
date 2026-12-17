import "server-only";
import { db } from "./db";
import { n } from "./format";

/** [MÜŞTERİ REVİZE 2026-12-17] Fiyat listesinin dışa aktarımı (Excel / PDF) için ortak satırlar. */
export async function priceListRows(id: string) {
  const l = await db.priceList.findUnique({ where: { id }, include: { lines: { include: { product: { select: { name: true, code: true, barcode: true, vatRate: true, unit: { select: { name: true } } } } }, orderBy: { product: { name: "asc" } } } } });
  if (!l) return null;
  const party = l.supplierId ? await db.customer.findUnique({ where: { id: l.supplierId }, select: { name: true } })
    : l.customerId ? await db.customer.findUnique({ where: { id: l.customerId }, select: { name: true } }) : null;
  const cur = l.currency === "TRY" ? "TL" : l.currency;
  const rows = l.lines.map((x) => {
    const price = n(x.price), disc = n(x.discountPct);
    return { code: x.product.code ?? "", barcode: x.product.barcode ?? "", name: x.product.name, unit: x.product.unit?.name ?? "", vat: x.product.vatRate, price, disc, net: Math.round(price * (1 - disc / 100) * 100) / 100 };
  });
  return { l, party: party?.name ?? null, cur, rows };
}
