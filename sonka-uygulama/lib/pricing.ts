// [MÜŞTERİ 8a.1-3] Satış fiyatı çözümü (Wolvox STOK_FIYAT_LISTE + CARI iskontosu + STOK.SATIS_ISKONTO_ORANI).
// Sıra: müşteriye özel liste → karta bağlı liste → müşteri grubunun listesi → genel liste → ürün kartı fiyatı.
// İskonto: liste satırında iskonto varsa o, yoksa ürünün satış iskontosu; müşteri kartındaki iskonto bunun üstüne eklenir
// (zincir iskonto: 1 − (1 − a)(1 − b)). Teklif, sipariş ve fatura formları aynı fonksiyonu kullanır.
import "server-only";
import { db } from "./db";
import { n } from "./format";
export { convertPrice } from "./quoteCalc";

export type Priced = {
  price: number; // fiyatın kendi para biriminde
  currency: string;
  incl: boolean; // fiyat KDV dahil mi
  discountPct: number;
  source: string; // ekranda gösterilen kaynak: liste adı ya da "Ürün kartı"
};

type Cust = { id: string; partnerId: string | null; priceListId: string | null; discountRate: unknown } | null;

const chain = (a: number, b: number) => Math.round((1 - (1 - a / 100) * (1 - b / 100)) * 10000) / 100;

/** Müşteri için geçerli fiyat listeleri, öncelik sırasıyla. */
export async function listsFor(c: Cust, at = new Date()) {
  const or = [
    { isGeneral: true },
    ...(c ? [{ customerId: c.id }] : []),
    ...(c?.priceListId ? [{ id: c.priceListId }] : []),
    ...(c?.partnerId ? [{ partnerId: c.partnerId }] : []),
  ];
  const lists = await db.priceList.findMany({
    where: { isActive: true, supplierId: null, OR: or, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: at } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: at } }] }] },
    select: { id: true, name: true, currency: true, pricesIncludeVat: true, customerId: true, partnerId: true, isGeneral: true },
  });
  const rank = (l: (typeof lists)[number]) => (c && l.customerId === c.id ? 0 : c?.priceListId === l.id ? 1 : c?.partnerId && l.partnerId === c.partnerId ? 2 : 3);
  // genel liste yalnız müşteriye / gruba bağlı değilse geçerli
  return lists.filter((l) => rank(l) < 3 || (l.isGeneral && !l.customerId && !l.partnerId)).sort((a, b) => rank(a) - rank(b));
}

/** Ürünlerin bu müşteriye satış fiyatı. Listede olmayan ürün kart fiyatıyla gelir. */
export async function priceFor(customerId: string | null | undefined, productIds: string[]): Promise<Map<string, Priced>> {
  const out = new Map<string, Priced>();
  if (!productIds.length) return out;
  const c = customerId ? await db.customer.findUnique({ where: { id: customerId }, select: { id: true, partnerId: true, priceListId: true, discountRate: true } }) : null;
  const custDisc = c?.discountRate != null ? n(c.discountRate) : 0;
  const lists = await listsFor(c);
  const lines = lists.length ? await db.priceListLine.findMany({ where: { priceListId: { in: lists.map((l) => l.id) }, productId: { in: productIds } } }) : [];
  const prods = await db.product.findMany({ where: { id: { in: productIds } }, select: { id: true, salePrice: true, pricesIncludeVat: true, saleDiscountPct: true } });
  for (const p of prods) {
    const prodDisc = p.saleDiscountPct != null ? n(p.saleDiscountPct) : 0;
    let hit: Priced | null = null;
    for (const l of lists) {
      const ln = lines.find((x) => x.priceListId === l.id && x.productId === p.id);
      if (!ln) continue;
      const own = n(ln.discountPct);
      hit = { price: n(ln.price), currency: l.currency, incl: l.pricesIncludeVat, discountPct: chain(own || prodDisc, custDisc), source: l.name };
      break;
    }
    out.set(p.id, hit ?? { price: n(p.salePrice ?? 0), currency: "TRY", incl: p.pricesIncludeVat, discountPct: chain(prodDisc, custDisc), source: "Ürün kartı" });
  }
  return out;
}

// [MÜŞTERİ REVİZE 2026-12-17] Alış fiyatı tedarikçinin fiyat listesinden: alış faturası ve satın alma siparişinde ürün eklenince
// birim fiyat buradan gelir (elle değiştirilebilir). Geçerli (tarih aralığında, "Geçerli" durumlu) listelerden en yeni başlangıçlı olan önce.
// Fiyat TL'ye çevrilir (liste dövizse güncel kurla) ve KDV hariç verilir; iskonto ayrı döner.
export type SupplierPrice = { price: number; disc: number; src: string };

export async function supplierPrices(supplierId: string | null | undefined, rates: Record<string, number | null | undefined>, at = new Date()): Promise<Map<string, SupplierPrice>> {
  const out = new Map<string, SupplierPrice>();
  if (!supplierId) return out;
  const lists = await db.priceList.findMany({
    where: { supplierId, isActive: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: at } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: at } }] }] },
    orderBy: [{ startsAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    select: { id: true, name: true, currency: true, pricesIncludeVat: true, lines: { select: { productId: true, price: true, discountPct: true, product: { select: { vatRate: true } } } } },
  });
  for (const l of lists) {
    const rate = l.currency === "TRY" ? 1 : Number(rates[l.currency] ?? 0);
    if (!(rate > 0)) continue;
    for (const ln of l.lines) {
      if (out.has(ln.productId)) continue;
      const excl = l.pricesIncludeVat ? n(ln.price) / (1 + ln.product.vatRate / 100) : n(ln.price);
      out.set(ln.productId, { price: Math.round(excl * rate * 10000) / 10000, disc: n(ln.discountPct), src: l.name });
    }
  }
  return out;
}
