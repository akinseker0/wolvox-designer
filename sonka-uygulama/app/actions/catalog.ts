"use server";
// Ürünler, kategoriler, markalar, birimler, hizmetler, dolar kuru (10-urunler-hizmetler-kur.md)
import { applyRate, updateFromTcmb, saveManualCurrencyRate, CURRENCIES, tcmbUsdDetail, saveTcmb } from "@/lib/fx";
import { canReprice, repricePlan, applyRepricePlan } from "@/lib/fxPrices";
import { redirect } from "next/navigation";
import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { setSetting } from "@/lib/settings";
import { requirePerm, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { bool, n, num, optNum, optStr, str } from "@/lib/format";
import { removeUpload, saveUpload } from "@/lib/upload";
import { taxDefs } from "@/lib/taxCodes";
import { PRODUCT_KIND, TRACK_MODE } from "@/lib/stockExtra";
import { UNIT_NAME, guessUnitCode, unitCodeFixed } from "@/lib/einvoice/unitCodes";

async function latestRate() {
  const r = await db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" } });
  return r ? n(r.usdTry) : null;
}

async function productData(fd: FormData) {
  const name = str(fd, "name");
  if (!name) throw new UserError("Ürün adını yazın");
  const currency = str(fd, "purchaseCurrency") === "USD" ? "USD" : "TRY";
  const buy = optNum(fd, "purchasePrice");
  let purchasePrice = buy;
  let purchasePriceUsd: number | null = null;
  if (currency === "USD") {
    purchasePriceUsd = buy;
    const rate = await latestRate();
    purchasePrice = buy != null && rate ? Math.round(buy * rate * 10000) / 10000 : null;
  }
  const vat = num(fd, "vatRate");
  const defs = await taxDefs();
  if (!defs.vatRates.includes(vat)) throw new UserError(`KDV oranı ${defs.vatRates.join(", ")} olabilir`);
  const vatExemptionCode = vat === 0 ? optStr(fd, "vatExemptionCode") : null;
  if (vatExemptionCode && !defs.exemptions.some((e) => e.code === vatExemptionCode)) throw new UserError("İstisna kodu tanımlı değil");
  const withholdingCode = vat > 0 ? optStr(fd, "withholdingCode") : null;
  if (withholdingCode && !defs.withholding.some((e) => e.code === withholdingCode)) throw new UserError("Tevkifat kodu tanımlı değil");
  // Formdan "yeni grup" yazıldıysa grup açılır (ya da aynı adlı grup kullanılır) ve ürüne o seçilir
  const newCat = optStr(fd, "newCategory")?.trim();
  let categoryId = optStr(fd, "categoryId");
  if (newCat) categoryId = ((await db.category.findFirst({ where: { name: { equals: newCat } } })) ?? (await db.category.create({ data: { name: newCat.slice(0, 80) } }))).id;
  const kind = PRODUCT_KIND[str(fd, "kind")] ? str(fd, "kind") : "TICARI";
  const unit2Id = optStr(fd, "unit2Id");
  const unit2Factor = unit2Id ? optNum(fd, "unit2Factor") : null;
  if (unit2Id && !(unit2Factor && unit2Factor > 0)) throw new UserError("İkinci birim için çarpanı yazın (1 ikinci birim kaç ana birim)");
  if (unit2Id && unit2Id === optStr(fd, "unitId")) throw new UserError("İkinci birim ana birimle aynı olamaz");
  const minQty = optNum(fd, "minQty"), maxQty = optNum(fd, "maxQty");
  if ((minQty ?? 0) < 0 || (maxQty ?? 0) < 0) throw new UserError("Min / max eksi olamaz");
  if (minQty != null && maxQty != null && maxQty < minQty) throw new UserError("Maksimum stok, minimumdan küçük olamaz");
  const trackMode = TRACK_MODE[str(fd, "trackMode")] ? str(fd, "trackMode") : null;
  // [MÜŞTERİ 2026-12-24] Filtre değişim periyodu (ay); alan formda yoksa kayıtlı değer korunur
  const changeMonths = fd.has("changeMonths") ? optNum(fd, "changeMonths") : undefined;
  if (changeMonths != null && (!Number.isInteger(changeMonths) || changeMonths < 1 || changeMonths > 120)) throw new UserError("Değişim periyodu 1 ile 120 ay arasında tam sayı olmalı");
  // Garanti yalnız yeni ürün formundan gelirse (warrantyForm) yazılır; açık kartta kendi küçük formu var (saveProductWarranty)
  const warrantyData = fd.has("warrantyForm") ? readWarranty(fd) : null;
  return {
    ...(warrantyData ?? {}),
    kind, description: optStr(fd, "description")?.slice(0, 2000) ?? null, model: optStr(fd, "model")?.slice(0, 50) ?? null,
    unit2Id, unit2Factor, trackMode, minQty, maxQty, ...(changeMonths !== undefined ? { changeMonths } : {}),
    name, code: optStr(fd, "code"), barcode: optStr(fd, "barcode"), unitId: optStr(fd, "unitId"), categoryId,
    brandId: optStr(fd, "brandId"),
    // [MÜŞTERİ 2026-12-21] Stok rafı formdan kalktı; alan gelmezse kayıtlı değer korunur (silinmez, istenirse geri açılır)
    ...(fd.has("shelf") ? { shelf: optStr(fd, "shelf") } : {}), purchaseCurrency: currency as "USD" | "TRY", purchasePrice, purchasePriceUsd,
    salePrice: optNum(fd, "salePrice"), vatRate: vat,
    ...(fd.has("saleDiscountPct") ? { saleDiscountPct: ((d) => (d == null ? null : Math.max(0, Math.min(100, d))))(optNum(fd, "saleDiscountPct")) } : {}), pricesIncludeVat: str(fd, "pricesIncludeVat") !== "0",
    vatExemptionCode, withholdingCode, salesBonus: optNum(fd, "salesBonus"),
  };
}

/** [MÜŞTERİ 2026-12-22] Garantili ürün + süre (ay ya da yıl; tarih yok). İşaretliyse süre zorunlu, en çok 20 yıl. */
function readWarranty(fd: FormData): { warranty: boolean; warrantyMonths: number | null } {
  const on = str(fd, "warranty") === "1";
  if (!on) return { warranty: false, warrantyMonths: null };
  const amount = optNum(fd, "warrantyAmount");
  if (amount == null || !Number.isInteger(amount) || amount < 1) throw new UserError("Garantili işaretliyse garanti süresini tam sayı olarak yazın");
  const months = str(fd, "warrantyUnit") === "ay" ? amount : amount * 12;
  if (months > 240) throw new UserError("Garanti süresi en çok 20 yıl olabilir");
  return { warranty: true, warrantyMonths: months };
}

/** Ürün kartının üstündeki "Garantili ürün" formu */
export async function saveProductWarranty(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const data = readWarranty(fd);
    const p = await db.product.update({ where: { id }, data, select: { name: true } });
    await audit(me, "UPDATE", "Product", { entityId: id, label: `${p.name} · garanti ${data.warranty ? data.warrantyMonths + " ay" : "yok"}` });
    return null;
  });
  return done(str(fd, "warranty") === "1" ? "Garanti kaydedildi" : "Garanti kaldırıldı");
}

async function uniqueGuard(code: string | null, barcode: string | null, id?: string) {
  if (code && (await db.product.findFirst({ where: { code, deletedAt: null, ...(id ? { NOT: { id } } : {}) } }))) throw new UserError("Bu stok kodu başka bir üründe kayıtlı");
  if (barcode && (await db.product.findFirst({ where: { barcode, deletedAt: null, ...(id ? { NOT: { id } } : {}) } }))) throw new UserError("Bu barkod başka bir üründe kayıtlı");
}

export async function createProduct(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const id = await attempt(async () => {
    const data = await productData(fd);
    await uniqueGuard(data.code, data.barcode);
    const p = await db.product.create({ data });
    const first = [
      ...(data.purchasePrice != null ? [{ field: "PURCHASE", newValue: data.purchaseCurrency === "USD" ? data.purchasePriceUsd : data.purchasePrice, currency: data.purchaseCurrency }] : []),
      ...(data.salePrice != null ? [{ field: "SALE", newValue: data.salePrice, currency: "TRY" }] : []),
    ];
    if (first.length) await db.productPriceLog.createMany({ data: first.map((l) => ({ productId: p.id, userId: me.id, ...l })) });
    return p.id;
  });
  await audit(me, "CREATE", "Product", { entityId: id, label: str(fd, "name") });
  return done("Ürün kaydedildi", `/urunler?id=${id}`);
}

export async function updateProduct(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const data = await productData(fd);
    await uniqueGuard(data.code, data.barcode, id);
    const old = await db.product.findUnique({ where: { id } });
    if (!old) throw new UserError("Ürün bulunamadı");
    if ((old.trackMode ?? null) !== data.trackMode && (await db.stockSerial.count({ where: { productId: id } }))) throw new UserError("Seri / lot kaydı olan üründe izleme türü değiştirilemez");
    // [DENETİM 2026-12-28] stoğu olan ürün sonradan seri / lot izlemeye alınırsa numarasız stok çıkamaz, düzeltilemez
    if (!old.trackMode && data.trackMode && (await db.stockLevel.count({ where: { productId: id, quantity: { not: 0 } } }))) throw new UserError("Stoğu olan ürün seri / lot izlemeye alınamaz. Önce stoğu sıfırlayın, sonra numaralarıyla girin");
    const logs: { field: string; oldValue: number | null; newValue: number | null; currency: string }[] = [];
    const oldBuy = old.purchaseCurrency === "USD" ? old.purchasePriceUsd : old.purchasePrice;
    const newBuy = data.purchaseCurrency === "USD" ? data.purchasePriceUsd : data.purchasePrice;
    if ((oldBuy == null ? null : n(oldBuy)) !== newBuy || old.purchaseCurrency !== data.purchaseCurrency) logs.push({ field: "PURCHASE", oldValue: oldBuy == null ? null : n(oldBuy), newValue: newBuy, currency: data.purchaseCurrency });
    if ((old.salePrice == null ? null : n(old.salePrice)) !== data.salePrice) logs.push({ field: "SALE", oldValue: old.salePrice == null ? null : n(old.salePrice), newValue: data.salePrice, currency: "TRY" });
    await db.$transaction([
      db.product.update({ where: { id }, data }),
      ...logs.map((l) => db.productPriceLog.create({ data: { productId: id, userId: me.id, ...l } })),
    ]);
    return null;
  });
  await audit(me, "UPDATE", "Product", { entityId: id, label: str(fd, "name") });
  return done("Kaydedildi");
}

/** Kullanılmış ürün silinmez, gizlenir (geçmiş korunur); stok kodu/barkod serbest kalır */
export async function deleteProduct(fd: FormData) {
  const me = await requirePerm("catalog.delete");
  const p = await db.product.findUnique({ where: { id: str(fd, "id") } });
  if (!p) return fail("Ürün bulunamadı");
  const used = (await db.stockMovement.count({ where: { productId: p.id } })) + (await db.saleLine.count({ where: { productId: p.id } })) + (await db.workOrderItem.count({ where: { kind: "PRODUCT", catalogId: p.id } }))
    + (await db.recipe.count({ where: { productId: p.id } })) + (await db.recipeLine.count({ where: { productId: p.id } })) + (await db.productionLine.count({ where: { productId: p.id } }));
  const stock = await db.stockLevel.aggregate({ where: { productId: p.id }, _sum: { quantity: true } });
  if (Math.abs(n(stock._sum.quantity)) > 0.0001) return fail("Depolarda stoğu olan ürün silinemez; önce stoğu sıfırlayın");
  if (used) await db.product.update({ where: { id: p.id }, data: { deletedAt: new Date(), code: null, barcode: null } });
  else { await db.stockLevel.deleteMany({ where: { productId: p.id } }); await db.product.delete({ where: { id: p.id } }); }
  await audit(me, "DELETE", "Product", { entityId: p.id, label: p.name });
  return done("Ürün silindi", "/urunler");
}

export async function uploadProductImage(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const p = await db.product.findUnique({ where: { id: str(fd, "id") } });
  if (!p) return fail("Ürün bulunamadı");
  let url: string;
  try { url = await saveUpload(fd.get("file") as File, "urun"); } catch (e) { return fail((e as Error).message); }
  if (p.imageUrl) await removeUpload(p.imageUrl);
  await db.product.update({ where: { id: p.id }, data: { imageUrl: url } });
  await audit(me, "UPDATE", "Product", { entityId: p.id, label: `${p.name} · resim`, changes: [{ field: "imageUrl", label: "Resim", before: p.imageUrl ? "Var" : "Yok", after: "Yeni resim" }] });
  return done(p.imageUrl ? "Resim değiştirildi" : "Resim eklendi");
}

/** [MÜŞTERİ 2026-12-21] Ürün resmini kaldır (dosya silinir; teklifte de görünmez). */
export async function removeProductImage(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const p = await db.product.findUnique({ where: { id: str(fd, "id") } });
  if (!p) return fail("Ürün bulunamadı");
  if (!p.imageUrl) return done();
  await db.product.update({ where: { id: p.id }, data: { imageUrl: null } });
  await removeUpload(p.imageUrl);
  await audit(me, "UPDATE", "Product", { entityId: p.id, label: `${p.name} · resim kaldırıldı`, changes: [{ field: "imageUrl", label: "Resim", before: "Var", after: "Yok" }] });
  return done("Resim kaldırıldı");
}

/** "Barkod oluştur": 200 ile başlayan, kontrol haneli EAN-13 (mağaza içi önek; çıkarım) */
export async function generateBarcode(): Promise<string> {
  await requirePerm("catalog.manage");
  for (let i = 0; i < 20; i++) {
    const digits = "200" + String(randomInt(0, 1e9)).padStart(9, "0");
    const sum = digits.split("").reduce((s, ch, idx) => s + Number(ch) * (idx % 2 ? 3 : 1), 0);
    const code = digits + ((10 - (sum % 10)) % 10);
    if (!(await db.product.findFirst({ where: { barcode: code } }))) return code;
  }
  return "";
}

// ───────── Kategori / marka ─────────
type Kind = "category" | "brand";
const KIND_LABEL: Record<Kind, string> = { category: "Kategori", brand: "Marka" };

export async function saveTaxon(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const kind = str(fd, "kind") as Kind;
  if (kind !== "category" && kind !== "brand") return fail("Geçersiz kayıt");
  const name = str(fd, "name");
  if (!name) return fail(`${KIND_LABEL[kind]} adını yazın`);
  const id = optStr(fd, "id");
  const model = kind === "category" ? db.category : db.brand;
  // @ts-expect-error iki model aynı yapıda
  const dup = await model.findFirst({ where: { name: { equals: name }, ...(id ? { NOT: { id } } : {}) } });
  if (dup) return fail(`Bu ${KIND_LABEL[kind].toLowerCase()} zaten var`);
  if (kind === "category") {
    // alt grup: üst grup seçilir (tek seviye; üst grubun üstü olmaz, kendisi olmaz)
    const parentId = optStr(fd, "parentId");
    if (parentId) {
      if (parentId === id) return fail("Grup kendi altına konamaz");
      const par = await db.category.findUnique({ where: { id: parentId } });
      if (!par) return fail("Üst grup bulunamadı");
      if (par.parentId) return fail("Alt grubun altına grup açılamaz; ana grup seçin");
      if (id && (await db.category.count({ where: { parentId: id } }))) return fail("Alt grupları olan grup başka grubun altına konamaz");
    }
    const data = { name, ...(fd.has("parentId") ? { parentId } : {}) };
    if (id) await db.category.update({ where: { id }, data }); else await db.category.create({ data });
  } else if (id) await db.brand.update({ where: { id }, data: { name } }); else await db.brand.create({ data: { name } });
  await audit(me, id ? "UPDATE" : "CREATE", kind === "category" ? "Category" : "Brand", { entityId: id ?? undefined, label: name });
  return done(`${KIND_LABEL[kind]} kaydedildi`);
}

export async function deleteTaxon(fd: FormData) {
  const me = await requirePerm("catalog.delete");
  const kind = str(fd, "kind") as Kind;
  const id = str(fd, "id");
  const used = await db.product.count({ where: kind === "category" ? { categoryId: id, deletedAt: null } : { brandId: id, deletedAt: null } });
  if (used) return fail(`Bu ${KIND_LABEL[kind]?.toLowerCase() ?? "kayıt"} ${used} üründe kullanılıyor`);
  if (kind === "category" && (await db.category.count({ where: { parentId: id } }))) return fail("Alt grupları olan grup silinemez; önce alt grupları silin ya da taşıyın");
  await db.product.updateMany({ where: kind === "category" ? { categoryId: id } : { brandId: id }, data: kind === "category" ? { categoryId: null } : { brandId: null } });
  if (kind === "category") await db.category.delete({ where: { id } }); else await db.brand.delete({ where: { id } });
  await audit(me, "DELETE", kind === "category" ? "Category" : "Brand", { entityId: id });
  return done("Silindi");
}

// ───────── Birimler ─────────
export async function saveUnit(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const name = str(fd, "name");
  if (!name) return fail("Birim adını yazın");
  const decimals = Math.min(3, Math.max(0, num(fd, "decimals")));
  const id = optStr(fd, "id");
  const same = await db.unit.findFirst({ where: { name: { equals: name }, ...(id ? { NOT: { id } } : {}) } });
  if (same) return fail("Bu birim zaten var");
  // [MÜŞTERİ 2026-12-30] e-Fatura karşılığı addan gelir (Koli → CT, kg → KGM); tanınan adda seçilen değer dikkate alınmaz,
  // kayıtlı dolu kod değişmez. Tanınmayan adda listeden seçilir, seçilmezse Adet. Listede olmayan eski kod kaybolmaz.
  const old = id ? await db.unit.findUnique({ where: { id }, select: { code: true } }) : null;
  const posted = optStr(fd, "code");
  const ok = (c: string | null | undefined) => !!c && (!!UNIT_NAME[c] || c === old?.code);
  const code = unitCodeFixed({ name, code: old?.code ?? null }) ? (old?.code || guessUnitCode(name)!) : ok(posted) ? posted! : old?.code || "C62";
  if (id) await db.unit.update({ where: { id }, data: { name, decimals, code, isActive: bool(fd, "isActive") } });
  else await db.unit.create({ data: { name, decimals, code } });
  await audit(me, id ? "UPDATE" : "CREATE", "Unit", { entityId: id ?? undefined, label: name });
  return done("Birim kaydedildi");
}

export async function deleteUnit(fd: FormData) {
  const me = await requirePerm("catalog.delete");
  const id = str(fd, "id");
  if (await db.product.count({ where: { unitId: id } })) return fail("Kullanan ürün olduğu için silinemez; pasif yapabilirsiniz");
  const u = await db.unit.delete({ where: { id } });
  await audit(me, "DELETE", "Unit", { entityId: id, label: u.name });
  return done("Birim silindi");
}

// ───────── Hizmetler ─────────
export async function saveService(fd: FormData) {
  const me = await requirePerm("catalog.manage");
  const name = str(fd, "name");
  if (!name) return fail("Hizmet adını yazın");
  const vat = num(fd, "vatRate");
  const months = optNum(fd, "maintenanceMonths");
  const code = optStr(fd, "code")?.slice(0, 30) ?? null;
  const sid = optStr(fd, "id");
  if (code && (await db.service.findFirst({ where: { code, ...(sid ? { NOT: { id: sid } } : {}) } }))) return fail("Bu hizmet kodu başka bir hizmette kayıtlı");
  const data = {
    code, unitName: optStr(fd, "unitName")?.slice(0, 20) ?? null,
    kind: ["ISCILIK", "ULASIM"].includes(str(fd, "kind")) ? str(fd, "kind") : "DIGER",
    name, defaultPrice: optNum(fd, "defaultPrice") ?? 0, maintenanceMonths: months && months > 0 ? Math.round(months) : null,
    vatRate: (await taxDefs()).vatRates.includes(vat) ? vat : 20, needsTargetAddress: bool(fd, "needsTargetAddress"),
  };
  const id = optStr(fd, "id");
  if (id) await db.service.update({ where: { id }, data }); else await db.service.create({ data });
  await audit(me, id ? "UPDATE" : "CREATE", "Service", { entityId: id ?? undefined, label: name });
  return done("Hizmet kaydedildi", "/urunler/hizmetler");
}

/** Serviste kullanılmış hizmet pasif yapılır (geçmiş korunur) */
export async function deleteService(fd: FormData) {
  const me = await requirePerm("catalog.delete");
  const s = await db.service.findUnique({ where: { id: str(fd, "id") } });
  if (!s) return fail("Hizmet bulunamadı");
  const used = (await db.workOrder.count({ where: { serviceId: s.id } })) + (await db.recipeLine.count({ where: { serviceId: s.id } })) + (await db.productionLine.count({ where: { serviceId: s.id } }));
  if (used) await db.service.update({ where: { id: s.id }, data: { active: false } });
  else await db.service.delete({ where: { id: s.id } });
  await audit(me, "DELETE", "Service", { entityId: s.id, label: s.name });
  return done("Hizmet silindi", "/urunler/hizmetler");
}

// ───────── Dolar kuru ─────────
export async function saveManualRate(fd: FormData) {
  const me = await requirePerm("fx.manual");
  const rate = num(fd, "rate");
  if (!(rate > 0)) return fail("Kuru yazın (ör. 49,7892)");
  await applyRate(rate, "MANUAL", me.id, optStr(fd, "note"));
  await audit(me, "UPDATE", "ExchangeRate", { label: `Elle kur ${rate}` });
  return done("Kur kaydedildi");
}

/** USD dışındaki döviz için elle kur (EUR, GBP, CHF). */
export async function saveManualOtherRate(fd: FormData) {
  const me = await requirePerm("fx.manual");
  const cur = str(fd, "currency");
  if (!(CURRENCIES as readonly string[]).includes(cur) || cur === "TRY" || cur === "USD") return fail("Döviz seçin");
  const rate = num(fd, "rate");
  if (!(rate > 0)) return fail("Kuru yazın");
  await saveManualCurrencyRate(cur, rate, me.id, optStr(fd, "note"));
  await audit(me, "UPDATE", "CurrencyRate", { label: `Elle ${cur} kuru ${rate}` });
  return done(`${cur} kuru kaydedildi`);
}

/** TCMB günlük bülteni (today.xml), USD döviz satış */
export async function fetchTcmbRate() {
  const me = await requirePerm("fx.manual", "catalog.manage");
  await setSetting("fx.usd.checkedAt", new Date().toISOString());
  const r = await updateFromTcmb(me.id);
  if ("error" in r) return fail(`TCMB kuru alınamadı: ${r.error}. Kuru elle girebilirsiniz.`);
  return done(`Kur güncellendi: ${r.rate}`);
}

// ───────── Kura göre fiyat güncelle (Stok maliyeti) [MÜŞTERİ 2026-12-30] ─────────
const MALIYET = "/stok/maliyet";
const kurYaz = (v: number) => v.toLocaleString("tr-TR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
async function repriceUser() {
  const me = await requireUser();
  if (!canReprice(me)) redirect("/yetkisiz");
  return me;
}

/** 1. adım: TCMB'den güncel kuru alır (kaydetmez), onay kutusunu açar. */
export async function repricePreview() {
  await repriceUser();
  const r = await tcmbUsdDetail();
  if ("error" in r) return fail(`TCMB kuru alınamadı: ${r.error}. Fiyatlara dokunulmadı.`, MALIYET);
  return done(undefined, `${MALIYET}?kurOnay=${r.rate}`);
}

/** 2. adım: kur onaydakiyle aynıysa kaydeder; dolarlı kartların TL alışı ve satış fiyatı yeni kurla yenilenir. */
export async function repriceByRate(fd: FormData) {
  const me = await repriceUser();
  const shown = num(fd, "rate");
  const r = await tcmbUsdDetail();
  if ("error" in r) return fail(`TCMB kuru alınamadı: ${r.error}. Fiyatlara dokunulmadı.`, MALIYET);
  if (!(Math.abs(r.rate - shown) < 0.00001)) return fail(`Kur bu arada ${kurYaz(r.rate)} oldu; fiyatlara dokunulmadı. Yeni değerlere bakıp yeniden onaylayın.`, `${MALIYET}?kurOnay=${r.rate}`);
  const plan = await repricePlan(r.rate); // satış fiyatlarının dayandığı eski kurlar, yeni kur kaydedilmeden okunur
  await setSetting("fx.usd.checkedAt", new Date().toISOString());
  await saveTcmb(r, me.id); // kur kaydı + dolarlı kartların TL alışı (applyRate)
  await applyRepricePlan(plan, me.id);
  await audit(me, "UPDATE", "Product", { label: `Kura göre fiyat güncelleme: kur ${r.rate}, ${plan.buyCount} ürünün TL alışı, ${plan.rows.length} ürünün satış fiyatı` });
  return done(`Kur ${kurYaz(r.rate)}: ${plan.buyCount} ürünün TL alış fiyatı${plan.rows.length ? `, ${plan.rows.length} ürünün satış fiyatı` : ""} güncellendi`, MALIYET);
}
