"use server";
// [WOLVOX] Basit üretim: reçete (BASIT_URETIM + BASIT_URETIMHR) ve üretim fişi. Hesap ve stok yazımı lib/production.ts'de.
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, UserError } from "@/lib/action";
import { bool, optStr, parseDate, str } from "@/lib/format";
import { cancelProductionCore, postProductionCore, ProductionError } from "@/lib/production";
import { readNumText } from "@/lib/numparse";

/** Çekirdekteki üretim hatalarını kullanıcıya gösterilecek hataya çevirir. */
async function core<T>(fn: () => Promise<T>): Promise<T> {
  try { return await fn(); } catch (e) { if (e instanceof ProductionError) throw new UserError(e.message); throw e; }
}

/** "1.250,5" ya da "1250.5"; boşsa def. */
function dec(fd: FormData, k: string, label: string, o: { def?: number | null; positive?: boolean } = {}): number | null {
  const t = str(fd, k).replace(/\s/g, "");
  if (!t) return o.def ?? null;
  const r = readNumText(t, "qty");
  if (!r.ok) throw new UserError(`${label}: ${r.error}`);
  const v = r.value ?? 0;
  if ( v < 0 || (o.positive && v === 0)) throw new UserError(`${label} ${o.positive ? "sıfırdan büyük" : "sıfır ya da daha büyük"} bir sayı olmalı`);
  return v;
}

async function warehouseOrNull(id: string | null) {
  if (!id) return null;
  const w = await db.warehouse.findFirst({ where: { id, isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, select: { id: true } });
  if (!w) throw new UserError("Depo bulunamadı");
  return w.id;
}

/** Reçete başlığı: mamul, üretim kodu, adı, reçete miktarı, diğer maliyetler, depo. */
export async function saveRecipe(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const id = optStr(fd, "id");
  const rid = await attempt(async () => {
    const code = str(fd, "code");
    const name = str(fd, "name");
    if (!code) throw new UserError("Üretim kodunu yazın");
    const baseQty = dec(fd, "baseQty", "Reçete miktarı", { def: 1, positive: true })!;
    const otherCosts = dec(fd, "otherCosts", "Diğer maliyetler", { def: 0 })!;
    const warehouseId = await warehouseOrNull(optStr(fd, "warehouseId"));
    const data = { code, baseQty, otherCosts, warehouseId, note: optStr(fd, "note"), active: id ? bool(fd, "active") : true };
    const dup = await db.recipe.findFirst({ where: { code, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
    if (dup) throw new UserError(`${code} üretim kodu başka bir reçetede kullanılıyor`);
    if (id) {
      const r = await db.recipe.findUnique({ where: { id }, include: { product: { select: { name: true } } } });
      if (!r) throw new UserError("Reçete bulunamadı");
      await db.recipe.update({ where: { id }, data: { ...data, name: name || r.product.name } });
      await audit(me, "UPDATE", "Recipe", { entityId: id, label: `Reçete ${code}` });
      return id;
    }
    const p = await db.product.findFirst({ where: { id: str(fd, "productId"), deletedAt: null }, select: { id: true, name: true, recipe: { select: { code: true } } } });
    if (!p) throw new UserError("Mamulü (üretilecek ürünü) seçin");
    if (p.recipe) throw new UserError(`${p.name} için reçete zaten var (${p.recipe.code}); Wolvox'taki gibi her mamulün tek reçetesi olur`);
    const r = await db.recipe.create({ data: { ...data, name: name || p.name, productId: p.id, createdById: me.id } });
    await audit(me, "CREATE", "Recipe", { entityId: r.id, label: `Reçete ${code} · ${p.name}` });
    return r.id;
  });
  return done(id ? "Reçete kaydedildi" : "Reçete açıldı; malzemeleri ekleyin", `/stok/uretim/recete/${rid}`);
}

/** Reçete satırı ekle / düzelt: malzeme (stok) ya da hizmet. */
export async function saveRecipeLine(fd: FormData) {
  await requirePerm("stock.manage");
  const recipeId = str(fd, "recipeId");
  const lineId = optStr(fd, "lineId");
  await attempt(async () => {
    const r = await db.recipe.findUnique({ where: { id: recipeId }, select: { id: true, productId: true, _count: { select: { lines: true } } } });
    if (!r) throw new UserError("Reçete bulunamadı");
    const quantity = dec(fd, "quantity", "Miktar", { positive: true });
    if (quantity == null) throw new UserError("Miktarı yazın");
    const scrapQty = dec(fd, "scrapQty", "Fire miktarı", { def: 0 })!;
    const fixedQty = bool(fd, "fixedQty");
    const old = lineId ? await db.recipeLine.findFirst({ where: { id: lineId, recipeId } }) : null;
    if (lineId && !old) throw new UserError("Satır bulunamadı");
    const isService = old ? !!old.serviceId : str(fd, "kind") === "service";
    if (isService) {
      const serviceId = old?.serviceId ?? str(fd, "serviceId");
      const s = await db.service.findFirst({ where: { id: serviceId }, select: { id: true, defaultPrice: true } });
      if (!s) throw new UserError("Hizmeti seçin");
      const unitPrice = dec(fd, "unitPrice", "Birim bedel", { def: s.defaultPrice == null ? 0 : Number(s.defaultPrice) })!;
      const data = { serviceId: s.id, productId: null, quantity, scrapQty, fixedQty, warehouseId: null, unitPrice };
      if (old) await db.recipeLine.update({ where: { id: old.id }, data });
      else await db.recipeLine.create({ data: { ...data, recipeId, lineNo: r._count.lines + 1 } });
      return;
    }
    const productId = old?.productId ?? str(fd, "productId");
    const p = await db.product.findFirst({ where: { id: productId, deletedAt: null }, select: { id: true } });
    if (!p) throw new UserError("Malzemeyi seçin");
    if (p.id === r.productId) throw new UserError("Mamul kendi reçetesinde malzeme olamaz");
    const warehouseId = await warehouseOrNull(optStr(fd, "warehouseId"));
    const data = { productId: p.id, serviceId: null, quantity, scrapQty, fixedQty, warehouseId, unitPrice: null };
    if (old) await db.recipeLine.update({ where: { id: old.id }, data });
    else await db.recipeLine.create({ data: { ...data, recipeId, lineNo: r._count.lines + 1 } });
  });
  return done(lineId ? "Satır düzeltildi" : "Satır eklendi", `/stok/uretim/recete/${recipeId}`);
}

export async function deleteRecipeLine(fd: FormData) {
  await requirePerm("stock.manage");
  const recipeId = str(fd, "recipeId");
  await attempt(async () => {
    const l = await db.recipeLine.findFirst({ where: { id: str(fd, "lineId"), recipeId } });
    if (!l) throw new UserError("Satır bulunamadı");
    await db.$transaction(async (tx) => {
      await tx.recipeLine.delete({ where: { id: l.id } });
      const rest = await tx.recipeLine.findMany({ where: { recipeId }, orderBy: { lineNo: "asc" }, select: { id: true } });
      for (const [i, x] of rest.entries()) await tx.recipeLine.update({ where: { id: x.id }, data: { lineNo: i + 1 } });
    });
  });
  return done("Satır silindi", `/stok/uretim/recete/${recipeId}`);
}

/** Üretimi olmayan reçete silinir; olan reçete yalnız kullanımdan kaldırılabilir. */
export async function deleteRecipe(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const r = await db.recipe.findUnique({ where: { id }, select: { code: true, _count: { select: { productions: true } } } });
    if (!r) throw new UserError("Reçete bulunamadı");
    if (r._count.productions) throw new UserError("Bu reçeteyle üretim yapılmış; silinemez. Kullanımdan kaldırmak için \"Kullanımda\" kutusunu kaldırın");
    await db.recipe.delete({ where: { id } });
    await audit(me, "DELETE", "Recipe", { entityId: id, label: `Reçete ${r.code}` });
  });
  return done("Reçete silindi", "/stok/uretim/receteler");
}

/** Üretim fişi: malzemeler depodan çıkar, net mamul depoya girer. */
export async function createProduction(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const res = await attempt(async () => {
    const quantity = dec(fd, "quantity", "Üretim miktarı", { positive: true });
    if (quantity == null) throw new UserError("Üretim miktarını yazın");
    const scrapQty = dec(fd, "scrapQty", "Mamul firesi", { def: 0 })!;
    const rawDate = str(fd, "date");
    // [DENETİM 2026-12-28] gün seçilince fiş o günün sonuna (bugünse şu ana) yazılır: aynı gün yapılan giriş maliyete girer
    const day = rawDate ? parseDate(rawDate) : null;
    const date = !rawDate ? new Date() : day ? new Date(Math.min(day.getTime() + 86400000 - 1, Date.now())) : null;
    if (!date) throw new UserError("Üretim tarihi geçerli bir tarih olmalı");
    if (date.getTime() > Date.now() + 86400000) throw new UserError("Üretim tarihi ileri bir tarih olamaz");
    // [MÜŞTERİ projede üretim] proje seçiliyse projenin deposu da seçilebilir; proje devam ediyor olmalı
    let projectId = optStr(fd, "projectId");
    if (projectId) {
      const pr = await db.project.findUnique({ where: { id: projectId }, select: { status: true } });
      if (!pr) projectId = null;
      else if (pr.status !== "DEVAM") throw new UserError("Proje devam etmiyor; üretim yalnız devam eden projeye bağlanır");
    }
    const rawWh = optStr(fd, "warehouseId");
    const projWh = rawWh ? await db.warehouse.findFirst({ where: { id: rawWh, isActive: true, type: "PROJE" }, select: { id: true, projectId: true } }) : null;
    if (projWh && !projectId) projectId = projWh.projectId;
    const warehouseId = projWh ? projWh.id : await warehouseOrNull(rawWh);
    const r = await core(() => db.$transaction((tx) => postProductionCore(tx, {
      recipeId: str(fd, "recipeId"), quantity, scrapQty, warehouseId, date, note: optStr(fd, "note"), allowNegative: bool(fd, "allowNegative"), userId: me.id, projectId,
    })));
    // [MÜŞTERİ 8c.4] siparişten açılan üretim sipariş satırına bağlanır (aynı ürün olmalı)
    const solId = optStr(fd, "salesOrderLineId");
    if (solId) {
      const sol = await db.salesOrderLine.findUnique({ where: { id: solId }, select: { id: true, productId: true } });
      const rec = await db.recipe.findUnique({ where: { id: str(fd, "recipeId") }, select: { productId: true } });
      if (sol && rec && sol.productId === rec.productId) await db.production.update({ where: { id: r.id }, data: { salesOrderLineId: sol.id } });
    }
    await audit(me, "CREATE", "Production", { entityId: r.id, label: `Üretim ${r.docNo} · ${r.plan.recipe.productName} × ${r.plan.netQty}` });
    return r;
  });
  return done(`Üretim fişi ${res.docNo} kaydedildi`, res.plan.projectId ? `/projeler/${res.plan.projectId}#uretim` : `/stok/uretim/${res.id}`);
}

export async function cancelProduction(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const no = await core(() => db.$transaction((tx) => cancelProductionCore(tx, id, { userId: me.id, note: optStr(fd, "note") })));
    await audit(me, "UPDATE", "Production", { entityId: id, label: `Üretim ${no} iptal edildi` });
  });
  return done("Üretim iptal edildi; stok hareketleri ters kayıtla geri alındı", `/stok/uretim/${id}`);
}
