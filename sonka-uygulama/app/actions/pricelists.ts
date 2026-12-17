"use server";
// [MÜŞTERİ 8a.1-3] Fiyat listeleri (Wolvox STOK_FIYAT_LISTE). Fiyat çözümü: lib/pricing.ts
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { fail, done, attempt, UserError } from "@/lib/action";
import { str, optStr, num, optNum, parseDate, parseDateEnd } from "@/lib/format";
import { audit } from "@/lib/audit";
import { DOC_CURRENCIES } from "@/lib/quoteCalc";
import { removeUpload } from "@/lib/upload";

const perm = () => requirePerm("pricelists.manage", "catalog.manage");
const pct = (v: number | null) => (v == null ? 0 : Math.max(0, Math.min(100, Math.round(v * 100) / 100)));

export async function savePriceList(fd: FormData) {
  const me = await perm();
  const id = optStr(fd, "id");
  const lid = await attempt(async () => {
    const name = str(fd, "name").slice(0, 120);
    if (!name) throw new UserError("Liste adını yazın");
    const currency = str(fd, "currency") || "TRY";
    if (!DOC_CURRENCIES.includes(currency)) throw new UserError("Para birimi geçersiz");
    const scope = str(fd, "scope");
    const customerId = scope === "musteri" ? optStr(fd, "customerId") : null;
    const partnerId = scope === "grup" ? optStr(fd, "partnerId") : null;
    // tedarikçi listesi: tedarikçinin alış fiyatları; satış fiyatı çözümüne girmez. Satış listesi tedarikçiye, tedarikçi listesi satışa çevrilmez.
    const supplierId = scope === "tedarikci" ? optStr(fd, "supplierId") : null;
    if (scope === "tedarikci" && !supplierId) throw new UserError("Tedarikçiyi seçin");
    if (supplierId && !(await db.customer.findFirst({ where: { id: supplierId, deletedAt: null, isSupplier: true } }))) throw new UserError("Tedarikçi bulunamadı (cari kartında Tedarikçi işaretli olmalı)");
    if (id) {
      const prev = await db.priceList.findUnique({ where: { id }, select: { supplierId: true } });
      if (prev && !!prev.supplierId !== !!supplierId) throw new UserError(prev.supplierId ? "Tedarikçi listesi satış listesine çevrilemez; yeni liste açın" : "Satış listesi tedarikçi listesine çevrilemez; yeni liste açın");
    }
    if (scope === "musteri" && !customerId) throw new UserError("Müşteriyi seçin");
    if (scope === "grup" && !partnerId) throw new UserError("Müşteri grubunu seçin");
    if (customerId && !(await db.customer.findFirst({ where: { id: customerId, deletedAt: null } }))) throw new UserError("Müşteri bulunamadı");
    if (partnerId && !(await db.partner.findUnique({ where: { id: partnerId } }))) throw new UserError("Müşteri grubu bulunamadı");
    const startsAt = parseDate(str(fd, "startsAt")) ?? null;
    const endsAt = parseDateEnd(str(fd, "endsAt")) ?? null; // bitiş günü dahil
    if (startsAt && endsAt && endsAt < startsAt) throw new UserError("Bitiş tarihi başlangıçtan önce olamaz");
    const data = { name, currency, pricesIncludeVat: str(fd, "vatMode") === "INCL", customerId, partnerId, supplierId, isGeneral: scope === "genel", startsAt, endsAt, isActive: str(fd, "isActive") !== "off", note: optStr(fd, "note") };
    if (id) {
      const old = await db.priceList.findUnique({ where: { id } });
      if (!old) throw new UserError("Liste bulunamadı");
      await db.priceList.update({ where: { id }, data });
      await audit(me, "UPDATE", "PriceList", { entityId: id, label: `Fiyat listesi · ${name}`, customerId });
      return id;
    }
    const l = await db.priceList.create({ data });
    await audit(me, "CREATE", "PriceList", { entityId: l.id, label: `Fiyat listesi · ${name}`, customerId });
    return l.id;
  });
  return done(id ? "Liste kaydedildi" : "Liste oluşturuldu; şimdi ürün ekleyin", `/urunler/fiyat-listeleri/${lid}`);
}

export async function deletePriceList(fd: FormData) {
  const me = await perm();
  const l = await db.priceList.findUnique({ where: { id: str(fd, "id") } });
  if (!l) return fail("Liste bulunamadı");
  const files = await db.attachment.findMany({ where: { entityType: "PriceList", entityId: l.id }, select: { url: true } });
  await db.$transaction([db.customer.updateMany({ where: { priceListId: l.id }, data: { priceListId: null } }), db.attachment.deleteMany({ where: { entityType: "PriceList", entityId: l.id } }), db.priceList.delete({ where: { id: l.id } })]);
  for (const f of files) await removeUpload(f.url).catch(() => undefined);
  await audit(me, "DELETE", "PriceList", { entityId: l.id, label: `Fiyat listesi · ${l.name}` });
  return done("Liste silindi", l.supplierId ? "/urunler/fiyat-listeleri?tur=tedarikci" : "/urunler/fiyat-listeleri");
}

/** Tek ürün ekle / güncelle. */
export async function setPriceListLine(fd: FormData) {
  const me = await perm();
  const l = await db.priceList.findUnique({ where: { id: str(fd, "priceListId") } });
  const p = await db.product.findFirst({ where: { id: str(fd, "productId"), deletedAt: null } });
  if (!l || !p) return fail("Liste ya da ürün bulunamadı");
  const price = num(fd, "price");
  if (!(price >= 0)) return fail("Fiyat geçersiz");
  const discountPct = pct(optNum(fd, "discountPct"));
  await db.priceListLine.upsert({ where: { priceListId_productId: { priceListId: l.id, productId: p.id } }, create: { priceListId: l.id, productId: p.id, price, discountPct }, update: { price, discountPct } });
  await audit(me, "UPDATE", "PriceList", { entityId: l.id, label: `Fiyat listesi · ${l.name} · ${p.name}: ${price} ${l.currency}${discountPct ? ` %${discountPct}` : ""}` });
  return done(`${p.name} kaydedildi`);
}

export async function removePriceListLine(fd: FormData) {
  const me = await perm();
  const ln = await db.priceListLine.findUnique({ where: { id: str(fd, "id") }, include: { priceList: true, product: { select: { name: true } } } });
  if (!ln) return fail("Satır bulunamadı");
  await db.priceListLine.delete({ where: { id: ln.id } });
  await audit(me, "UPDATE", "PriceList", { entityId: ln.priceListId, label: `Fiyat listesi · ${ln.priceList.name} · ${ln.product.name} çıkarıldı` });
  return done("Ürün listeden çıkarıldı");
}

/** Toplu: seçili kategorideki (ya da tüm) ürünleri kart fiyatından ± yüzde ile listeye ekler. Yalnız TL listede. */
export async function fillPriceList(fd: FormData) {
  const me = await perm();
  const l = await db.priceList.findUnique({ where: { id: str(fd, "priceListId") } });
  if (!l) return fail("Liste bulunamadı");
  if (l.currency !== "TRY") return fail("Kart fiyatından toplu doldurma yalnız TL listede yapılır; döviz listesinde fiyatları tek tek yazın");
  const change = optNum(fd, "change") ?? 0;
  if (change < -100 || change > 1000) return fail("Yüzde değişim -100 ile 1000 arasında olmalı");
  const categoryId = optStr(fd, "categoryId");
  const overwrite = str(fd, "overwrite") === "on";
  // tedarikçi listesinde kaynak ürün kartındaki alış fiyatı (KDV hariç kabul edilir; döviz alışlı kartlar atlanır)
  const buy = !!l.supplierId;
  const ps = (await db.product.findMany({ where: { deletedAt: null, ...(buy ? { purchasePrice: { not: null }, purchaseCurrency: "TRY" } : { salePrice: { not: null } }), ...(categoryId ? { categoryId } : {}) }, select: { id: true, salePrice: true, purchasePrice: true, pricesIncludeVat: true, vatRate: true } }))
    .map((p) => (buy ? { ...p, salePrice: p.purchasePrice, pricesIncludeVat: false } : p));
  const have = new Set((await db.priceListLine.findMany({ where: { priceListId: l.id }, select: { productId: true } })).map((x) => x.productId));
  let count = 0;
  await db.$transaction(async (tx) => {
    for (const p of ps) {
      if (have.has(p.id) && !overwrite) continue;
      let base = Number(p.salePrice);
      // kart fiyatını listenin KDV durumuna çevir
      if (p.pricesIncludeVat && !l.pricesIncludeVat) base = base / (1 + p.vatRate / 100);
      if (!p.pricesIncludeVat && l.pricesIncludeVat) base = base * (1 + p.vatRate / 100);
      const price = Math.round(base * (1 + change / 100) * 100) / 100;
      await tx.priceListLine.upsert({ where: { priceListId_productId: { priceListId: l.id, productId: p.id } }, create: { priceListId: l.id, productId: p.id, price }, update: { price } });
      count++;
    }
  });
  await audit(me, "UPDATE", "PriceList", { entityId: l.id, label: `Fiyat listesi · ${l.name} · kart fiyatından ${count} ürün (%${change})` });
  return done(`${count} ürün listeye yazıldı`);
}

/** Müşteri kartına liste bağla (müşteri formu dışında, liste sayfasından). */
export async function assignPriceList(fd: FormData) {
  const me = await requirePerm("customers.edit");
  const c = await db.customer.findFirst({ where: { id: str(fd, "customerId"), deletedAt: null } });
  if (!c) return fail("Müşteri bulunamadı");
  const listId = optStr(fd, "priceListId");
  if (listId) {
    const l = await db.priceList.findUnique({ where: { id: listId }, select: { customerId: true, partnerId: true, supplierId: true } });
    if (!l) return fail("Liste bulunamadı");
    if (l.supplierId) return fail("Tedarikçi fiyat listesi müşteriye bağlanmaz");
    // başka müşteriye ya da başka partnere özel liste bu müşteriye bağlanmaz
    if ((l.customerId && l.customerId !== c.id) || (l.partnerId && l.partnerId !== c.partnerId)) return fail("Bu liste başka bir müşteriye ya da partnere özel");
  }
  await db.customer.update({ where: { id: c.id }, data: { priceListId: listId } });
  await audit(me, "UPDATE", "Customer", { entityId: c.id, customerId: c.id, label: `${c.name} · fiyat listesi ${listId ? "bağlandı" : "kaldırıldı"}` });
  return done("Kaydedildi");
}
