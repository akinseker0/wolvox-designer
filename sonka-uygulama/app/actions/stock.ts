"use server";
// Stok ve depolar (11-stok-depolar.md)
import type { Prisma, StockOwner } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { n, num, optNum, optStr, parseDateEnd, str } from "@/lib/format";
import { applyStock } from "@/lib/ledger";
import { assertQty, assertQtys } from "@/lib/units";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { WH_PURPOSE, SCRAP_REASON, moveSerials, parseCodes, reservedMap, toBaseQty } from "@/lib/stockExtra";
import { averageCosts } from "@/lib/stock-cost";
import { ensureCounters, takeDocNo } from "@/lib/doc-counter";

type Tx = Prisma.TransactionClient;

/** "Kendi stoğumuz" = FIRMA, "partner:<id>" = partner malı */
function ownerOf(v: string): { owner: StockOwner; ownerPartnerId: string | null } {
  return FEATURES.partner && v.startsWith("partner:") ? { owner: "PARTNER", ownerPartnerId: v.slice(8) } : { owner: "FIRMA", ownerPartnerId: null };
}

async function product(tx: Tx, id: string) {
  const p = await tx.product.findFirst({ where: { id, deletedAt: null } });
  if (!p) throw new UserError("Ürün seçin");
  return p;
}
async function warehouse(tx: Tx, id: string) {
  const w = await tx.warehouse.findFirst({ where: { id, isActive: true } });
  if (!w) throw new UserError("Depo seçin");
  return w;
}

/** Tek ürün: giriş / çıkış / transfer (ürün kartı ve Hareketler sayfası). İkinci birim, seri / lot ve fire / hurda nedeni burada. */
export async function stockOperation(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const op = str(fd, "op"); // IN | OUT | TRANSFER
  const typed = num(fd, "quantity");
  if (!(typed > 0)) return fail("Miktar sıfırdan büyük olmalı");
  const own = ownerOf(str(fd, "owner"));
  const note = optStr(fd, "note");
  const costRaw = str(fd, "unitCost").replace(",", ".");
  let unitCost = op === "IN" && costRaw ? Number(costRaw) : null;
  if (unitCost != null && !(unitCost >= 0)) return fail("Birim maliyet sıfır ya da daha büyük bir sayı olmalı");
  const reason = op === "OUT" && SCRAP_REASON[str(fd, "reason")] ? str(fd, "reason") : null;
  const expiry = optStr(fd, "expiry") ? new Date(str(fd, "expiry")) : null;
  let qty = typed;
  await attempt(async () => {
    const codes = parseCodes(str(fd, "serials"));
    await db.$transaction(async (tx) => {
      const p = await product(tx, str(fd, "productId"));
      const w = await warehouse(tx, str(fd, "warehouseId"));
      qty = toBaseQty(typed, str(fd, "unit"), p);
      // ikinci birimle girilen maliyet ana birime bölünür
      if (unitCost != null && qty !== typed) unitCost = Math.round(((unitCost * typed) / qty) * 10000) / 10000;
      await assertQty(tx, p.id, qty, p.name);
      const track = p.trackMode && own.owner === "FIRMA" ? p.trackMode : null;
      if (!track && codes.length) throw new UserError("Bu ürün seri / lot ile izlenmiyor; kartında izlemeyi açın ya da numaraları silin");
      if (op === "IN") {
        const id = await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: qty, kind: "IN", note: note ?? "Stok girişi", userId: me.id, manual: true, unitCost, ...own });
        if (track) await moveSerials(tx, { productId: p.id, trackMode: track, codes, qty, expiry, to: { warehouseId: w.id, movementId: id } });
      } else if (op === "OUT") {
        const id = await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: -qty, kind: "OUT", note: note ?? (reason ? SCRAP_REASON[reason] : "Stok çıkışı"), userId: me.id, manual: true, reason, ...own });
        if (track) await moveSerials(tx, { productId: p.id, trackMode: track, codes, qty, from: { warehouseId: w.id, movementId: id } });
      } else if (op === "TRANSFER") {
        const to = await warehouse(tx, str(fd, "toWarehouseId"));
        if (to.id === w.id) throw new UserError("Kaynak ve hedef depo aynı olamaz");
        const a = await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: -qty, kind: "TRANSFER", note: note ?? `Transfer → ${to.name}`, userId: me.id, manual: true, refType: "Transfer", ...own });
        const b = await applyStock(tx, { productId: p.id, warehouseId: to.id, quantity: qty, kind: "TRANSFER", note: note ?? `Transfer ← ${w.name}`, userId: me.id, manual: true, refType: "Transfer", ...own });
        if (track) await moveSerials(tx, { productId: p.id, trackMode: track, codes, qty, from: { warehouseId: w.id, movementId: a }, to: { warehouseId: to.id, movementId: b } });
      } else throw new UserError("İşlem seçin");
    });
    return null;
  });
  await audit(me, "CREATE", "StockMovement", { label: `${op}${reason ? " " + reason : ""} ${qty}` });
  return done(op === "TRANSFER" ? "Transfer yapıldı" : op === "IN" ? "Stok girişi yapıldı" : reason ? `${SCRAP_REASON[reason]} kaydedildi` : "Stok çıkışı yapıldı");
}

/** Satırda "Stok düzelt": sayılan miktara eşitle, fark harekete yazılır */
export async function adjustLevel(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const lvl = await db.stockLevel.findUnique({ where: { id: str(fd, "id") } });
  if (!lvl) return fail("Stok kaydı bulunamadı");
  if (lvl.owner === "FIRMA" && (await db.product.count({ where: { id: lvl.productId, trackMode: { not: null } } }))) return fail("Seri / lot izlenen üründe miktar numarasız değiştirilmez; ürün kartındaki stok işlemiyle numarasını yazarak girin");
  const target = num(fd, "quantity");
  const diff = Math.round((target - n(lvl.quantity)) * 1000) / 1000;
  if (!diff) return done("Değişiklik yok");
  await attempt(() => assertQty(db, lvl.productId, Math.abs(target)));
  await db.$transaction((tx) => applyStock(tx, { productId: lvl.productId, warehouseId: lvl.warehouseId, owner: lvl.owner, ownerPartnerId: lvl.ownerPartnerId, quantity: diff, kind: "ADJUST", note: optStr(fd, "note") ?? "Stok düzeltmesi", userId: me.id, manual: true }));
  await audit(me, "UPDATE", "StockLevel", { entityId: lvl.id, label: `Stok düzeltme ${target}` });
  return done("Stok düzeltildi");
}

/** Stok kaydını sil: miktar sıfırlanır (hareket yazılır), satır kalkar */
export async function deleteLevel(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const lvl = await db.stockLevel.findUnique({ where: { id: str(fd, "id") } });
  if (!lvl) return fail("Stok kaydı bulunamadı");
  if (Math.abs(n(lvl.quantity)) > 0.0001) { if (lvl.owner === "FIRMA" && (await db.product.count({ where: { id: lvl.productId, trackMode: { not: null } } }))) return fail("Seri / lot izlenen üründe miktar numarasız değiştirilmez; ürün kartındaki stok işlemiyle numarasını yazarak girin"); }
  await db.$transaction(async (tx) => {
    if (Math.abs(n(lvl.quantity)) > 0.0001) await applyStock(tx, { productId: lvl.productId, warehouseId: lvl.warehouseId, owner: lvl.owner, ownerPartnerId: lvl.ownerPartnerId, quantity: -n(lvl.quantity), kind: "ADJUST", note: "Stok kaydı silindi", userId: me.id, manual: true });
    await tx.stockLevel.delete({ where: { id: lvl.id } });
  });
  await audit(me, "DELETE", "StockLevel", { entityId: lvl.id });
  return done("Stok kaydı silindi");
}

/** Yalnız elle yapılan hareket silinir; miktar geri alınır. Transferde iki bacak birlikte gider. */
export async function deleteMovement(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const m = await db.stockMovement.findUnique({ where: { id: str(fd, "id") } });
  if (!m) return fail("Hareket bulunamadı");
  if (m.kind === "LOAN") return fail("Ödünç hareketi tek başına silinmez; Eksi stok / ödünç sayfasından ödüncü geri alın");
  if (!m.manual) return fail("Bu hareket bir kayda bağlı; kaynağından düzeltin");
  const legs = m.refType === "Transfer"
    ? await db.stockMovement.findMany({ where: { refType: "Transfer", productId: m.productId, userId: m.userId, createdAt: { gte: new Date(m.createdAt.getTime() - 2000), lte: new Date(m.createdAt.getTime() + 2000) }, quantity: { in: [n(m.quantity), -n(m.quantity)] } } })
    : [m];
  // seri / lot: bu hareketin seri satırları da gider; kalan bakiye eksiye düşmemeli (önce çıkışı silin)
  const sm = await db.stockSerialMove.findMany({ where: { movementId: { in: legs.map((l) => l.id) } } });
  if (sm.length) {
    const others = await db.stockSerialMove.groupBy({ by: ["serialId", "warehouseId"], where: { serialId: { in: sm.map((x) => x.serialId) }, NOT: { id: { in: sm.map((x) => x.id) } } }, _sum: { quantity: true } });
    const keys = new Set(sm.map((x) => `${x.serialId}:${x.warehouseId}`));
    if (others.some((o) => keys.has(`${o.serialId}:${o.warehouseId}`) && n(o._sum.quantity) < -1e-9)) return fail("Bu hareketteki seri / lot numaraları sonra çıkış görmüş; önce o çıkışı silin");
  }
  await db.$transaction(async (tx) => {
    if (sm.length) await tx.stockSerialMove.deleteMany({ where: { id: { in: sm.map((x) => x.id) } } });
    for (const l of legs) {
      const lvl = await tx.stockLevel.findFirst({ where: { productId: l.productId, warehouseId: l.warehouseId, owner: l.owner, ownerPartnerId: l.ownerPartnerId } });
      if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: n(lvl.quantity) - n(l.quantity) } });
      await tx.stockMovement.delete({ where: { id: l.id } });
    }
  });
  await audit(me, "DELETE", "StockMovement", { entityId: m.id });
  return done("Hareket silindi");
}

// ───────── Depolar ─────────
export async function saveWarehouse(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const name = str(fd, "name");
  if (!name) return fail("Depo adını yazın");
  const id = optStr(fd, "id");
  const purpose = WH_PURPOSE[str(fd, "purpose")] ? str(fd, "purpose") : null;
  const extra = fd.has("purpose") ? { purpose, plate: optStr(fd, "plate")?.toLocaleUpperCase("tr-TR").slice(0, 20) ?? null } : {};
  if (id) await db.warehouse.update({ where: { id }, data: { name, ...extra } });
  else await db.warehouse.create({ data: { name, type: "SUBE", branchId: optStr(fd, "branchId"), ...extra } });
  await audit(me, id ? "UPDATE" : "CREATE", "Warehouse", { entityId: id ?? undefined, label: name });
  return done("Depo kaydedildi");
}

export async function deleteWarehouse(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const w = await db.warehouse.findUnique({ where: { id: str(fd, "id") } });
  if (!w) return fail("Depo bulunamadı");
  if (w.type === "ARAC" || w.type === "PARTNER") return fail("Araç ve partner depoları otomatik; silinemez");
  if (w.type === "PROJE") return fail("Proje deposu projeyle birlikte açılır ve kapanır; silinemez");
  if (w.type === "MERKEZ" && (await db.warehouse.count({ where: { type: "MERKEZ", isActive: true } })) <= 1) return fail("Tek merkez depo silinemez");
  const stock = await db.stockLevel.findFirst({ where: { warehouseId: w.id, NOT: { quantity: 0 } } });
  if (stock) return fail("İçinde stok olan depo silinemez");
  const usedBy = (await db.stockMovement.count({ where: { warehouseId: w.id } })) + (await db.recipe.count({ where: { warehouseId: w.id } })) + (await db.recipeLine.count({ where: { warehouseId: w.id } }))
    + (await db.stockCount.count({ where: { warehouseId: w.id } })) + (await db.waybill.count({ where: { OR: [{ warehouseId: w.id }, { toWarehouseId: w.id }] } }));
  if (usedBy) await db.warehouse.update({ where: { id: w.id }, data: { isActive: false } });
  else { await db.stockLevel.deleteMany({ where: { warehouseId: w.id } }); await db.productLocation.deleteMany({ where: { warehouseId: w.id } }); await db.warehouse.delete({ where: { id: w.id } }); }
  await audit(me, "DELETE", "Warehouse", { entityId: w.id, label: w.name });
  return done("Depo silindi");
}

// ───────── Toplu giriş ─────────
type BulkRow = { productId?: string; key?: string; name?: string; code?: string; barcode?: string; quantity: number; price?: number | null; warehouse?: string; note?: string; owner?: string; cost?: number | null; unit?: string; vat?: number | null };

/** Dosyadaki "Sahibi" yazısı ("<Firma> malı", "<Partner> malı", "Firma") → stok sahibi. Boşsa null (formdaki sahip kullanılır). */
async function ownerResolver(tx: Tx) {
  const company = (await getSetting<string>("companyName", "Firma")).toLocaleLowerCase("tr");
  const partners = await tx.partner.findMany({ select: { id: true, name: true } });
  return (raw?: string): { owner: StockOwner; ownerPartnerId: string | null } | null | "unknown" => {
    // Partner modülü kapalıyken Sahibi sütunu yok sayılır: formdaki sahip (kendi stoğumuz) kullanılır
    if (!FEATURES.partner) return null;
    const t = (raw ?? "").trim().replace(/\s+malı$/i, "").toLocaleLowerCase("tr");
    if (!t) return null;
    if (t === company || t === "firma") return { owner: "FIRMA", ownerPartnerId: null };
    const pt = partners.find((x) => x.name.toLocaleLowerCase("tr") === t);
    return pt ? { owner: "PARTNER", ownerPartnerId: pt.id } : "unknown";
  };
}

/** Tablo ile toplu giriş: rows = JSON [{productId, quantity}] */
export async function bulkStock(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const op = str(fd, "op");
  let rows: BulkRow[];
  try { rows = JSON.parse(str(fd, "rows") || "[]"); } catch { return fail("Satırlar okunamadı"); }
  rows = rows.filter((r) => (r.productId || r.key) && Number(r.quantity) > 0);
  if (!rows.length) return fail("En az bir satıra ürün ve miktar girin");
  const own = ownerOf(str(fd, "owner"));
  const note = optStr(fd, "note");
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      const w = await warehouse(tx, str(fd, "warehouseId"));
      const to = op === "TRANSFER" ? await warehouse(tx, str(fd, "toWarehouseId")) : null;
      if (to && to.id === w.id) throw new UserError("Kaynak ve hedef depo aynı olamaz");
      await assertQtys(tx, rows.map((r) => ({ productId: r.productId, quantity: Number(r.quantity) })));
      for (const r of rows) {
        const p = await product(tx, r.productId!);
        // [DENETİM 2026-12-28] seri / lot izlenen ürün numarasız girerse sonra çıkamaz, düzeltilemez
        if (p.trackMode) throw new UserError(`${p.name} seri / lot ile izleniyor; numarasıyla stok giriş / çıkış fişinden girin`);
        const q = Number(r.quantity);
        if (op === "IN") await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: q, kind: "IN", note: note ?? "Toplu stok girişi", userId: me.id, manual: true, ...own });
        else if (op === "OUT") await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: -q, kind: "OUT", note: note ?? "Toplu stok çıkışı", userId: me.id, manual: true, ...own });
        else if (to) {
          await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: -q, kind: "TRANSFER", note: note ?? `Transfer → ${to.name}`, userId: me.id, manual: true, refType: "Transfer", ...own });
          await applyStock(tx, { productId: p.id, warehouseId: to.id, quantity: q, kind: "TRANSFER", note: note ?? `Transfer ← ${w.name}`, userId: me.id, manual: true, refType: "Transfer", ...own });
        } else throw new UserError("İşlem seçin");
      }
    }, { timeout: 60000 });
    return null;
  });
  await audit(me, "CREATE", "StockMovement", { label: `Toplu ${op}: ${rows.length} satır` });
  return done(`${rows.length} satır kaydedildi`);
}

/** Excel (CSV) ile yükle: key = stok adı / kodu / barkod. mode IN (miktarı ekle) | COUNT (depodaki miktarı eşitle). */
export async function importStock(fd: FormData) {
  const me = await requirePerm("stock.manage");
  // [2026-12-23] OPENING: açılış stoğu (Wolvox'tan aktarım): seçilen tarihli, maliyetli stok girişi; maliyet ortalamaya girer
  // [MÜŞTERİ 2026-12-25] sayım kipi kalktı (FEATURES.sayim); yanlış miktar Stok durumundaki "Düzelt" ile düzeltilir
  const mode = str(fd, "mode") === "COUNT" && FEATURES.sayim ? "COUNT" : str(fd, "mode") === "OPENING" ? "OPENING" : "IN";
  const createMissing = fd.get("createMissing") === "on";
  const openRaw = str(fd, "openingDate");
  const openingDate = mode === "OPENING" && /^\d{4}-\d{2}-\d{2}$/.test(openRaw) ? new Date(`${openRaw}T12:00:00+03:00`) : null;
  if (mode === "OPENING" && (!openingDate || Number.isNaN(+openingDate))) return fail("Açılış tarihini seçin");
  let rows: BulkRow[];
  try { rows = JSON.parse(str(fd, "rows") || "[]"); } catch { return fail("Dosya okunamadı"); }
  rows = rows.filter((r) => r.key && Number.isFinite(Number(r.quantity)));
  if (!rows.length) return fail("Dosyada işlenecek satır yok");
  const formOwn = ownerOf(str(fd, "owner"));
  const result = await attempt(async () => db.$transaction(async (tx) => {
    const defaultWh = await warehouse(tx, str(fd, "warehouseId"));
    const whs = await tx.warehouse.findMany({ where: { isActive: true } });
    const ownerOfRow = await ownerResolver(tx);
    const unknown = [...new Set(rows.filter((r) => ownerOfRow(r.owner) === "unknown").map((r) => r.owner!.trim()))];
    if (unknown.length) throw new UserError(`Dosyada tanınmayan stok sahibi: ${unknown.slice(0, 3).join(", ")}. Sahibi sütunu firma adı ya da kayıtlı partner adı olmalı`);
    let created = 0, skipped = 0, done_ = 0, noCost = 0;
    let unitId: string | null | undefined;
    const adet = async () => {
      if (unitId !== undefined) return unitId;
      const u = await tx.unit.findFirst({ where: { isActive: true, OR: [{ name: { equals: "Adet" } }, { code: "C62" }] } })
        ?? await tx.unit.create({ data: { name: "Adet", code: "C62" } });
      return (unitId = u.id);
    };
    const free = async (f: "code" | "barcode", v?: string) => (v && !(await tx.product.findFirst({ where: { [f]: v }, select: { id: true } })) ? v : null);
    // Dosyadaki birim adı tanımlı birimle eşleşir (büyük / küçük harf ayrılmaz), yoksa Adet
    const units = await tx.unit.findMany({ where: { isActive: true }, select: { id: true, name: true, code: true } });
    const unitOf = async (u?: string) => { const t = (u ?? "").trim().toLocaleLowerCase("tr"); return (t && units.find((x) => x.name.toLocaleLowerCase("tr") === t || x.code?.toLowerCase() === t)?.id) || (await adet()); };
    const VATS = [0, 1, 10, 20];
    const vatOk = (v?: number | null) => { if (v == null) return null; const n = Math.round(v > 0 && v < 1 ? v * 100 : v); return VATS.includes(n) ? n : null; }; // 0,2 → %20
    const costOk = (v?: number | null) => (v != null && Number.isFinite(v) && v > 0 ? Math.round(v * 10000) / 10000 : null);
    for (const r of rows) {
      const key = r.key!.trim();
      const name = r.name?.trim();
      let p = await tx.product.findFirst({ where: { deletedAt: null, OR: [{ code: key }, { barcode: key }, { name: { equals: key } }, ...(name ? [{ name: { equals: name } }] : [])] } });
      if (!p && createMissing) {
        p = await tx.product.create({ data: { name: name || key, code: await free("code", r.code?.trim()), barcode: await free("barcode", r.barcode?.trim()), unitId: await unitOf(r.unit), salePrice: r.price ?? null,
          purchasePrice: costOk(r.cost), ...(vatOk(r.vat) != null ? { vatRate: vatOk(r.vat)! } : {}) } });
        created++;
        if (r.price != null) await tx.productPriceLog.create({ data: { productId: p.id, field: "SALE", oldValue: null, newValue: r.price, currency: "TRY", userId: me.id } }); // kura göre fiyat güncellemesi bu anın kuruna oranlar
      }
      if (!p) { skipped++; continue; }
      if (p.trackMode) throw new UserError(`${p.name} seri / lot ile izleniyor; Excel'den girilemez, numarasıyla stok giriş fişinden girin`);
      if (r.price != null && p.salePrice == null) {
        await tx.product.update({ where: { id: p.id }, data: { salePrice: r.price } });
        await tx.productPriceLog.create({ data: { productId: p.id, field: "SALE", oldValue: null, newValue: r.price, currency: "TRY", userId: me.id } });
      }
      if (costOk(r.cost) != null && p.purchasePrice == null) await tx.product.update({ where: { id: p.id }, data: { purchasePrice: costOk(r.cost) } });
      const w = r.warehouse ? whs.find((x) => x.name.toLocaleLowerCase("tr") === r.warehouse!.toLocaleLowerCase("tr")) ?? defaultWh : defaultWh;
      const q = Number(r.quantity);
      const ro = ownerOfRow(r.owner);
      const own = ro && ro !== "unknown" ? ro : formOwn;
      await assertQty(tx, p.id, Math.abs(q), `${key}`);
      if (mode === "IN") {
        if (!(q > 0)) { skipped++; continue; }
        if (q > 0) await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: q, kind: "IN", note: r.note || "Excel ile stok girişi", userId: me.id, manual: true, ...own });
      } else if (mode === "OPENING") {
        // maliyet dosyada yoksa kart alış fiyatı (TL); o da yoksa maliyetsiz girer
        const cost = costOk(r.cost) ?? (p.purchasePrice != null && n(p.purchasePrice) > 0 && p.purchaseCurrency === "TRY" ? n(p.purchasePrice) : null); // 0 maliyet bilinmiyor sayılır
        if (cost == null && q > 0) noCost++;
        if (!(q > 0)) { skipped++; continue; } // eksi / sıfır açılış satırı girilmez, işlendi sayılmaz
        if (q > 0) await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: q, kind: "IN", note: r.note || "Açılış stoğu (Excel)", userId: me.id, manual: true, unitCost: cost, date: openingDate, ...own });
      } else {
        const lvl = await tx.stockLevel.findFirst({ where: { productId: p.id, warehouseId: w.id, owner: own.owner, ownerPartnerId: own.ownerPartnerId } });
        const diff = Math.round((q - n(lvl?.quantity)) * 1000) / 1000;
        if (diff) await applyStock(tx, { productId: p.id, warehouseId: w.id, quantity: diff, kind: "ADJUST", note: r.note || "Sayım (Excel)", userId: me.id, manual: true, ...own });
      }
      done_++;
    }
    return { created, skipped, done_, noCost };
  }, { timeout: 120000 }));
  await audit(me, "CREATE", "StockMovement", { label: `Excel ${mode === "OPENING" ? "açılış stoğu" : mode}: ${result.done_} satır` });
  return done(`${result.done_} satır işlendi${result.created ? `, ${result.created} yeni ürün kartı açıldı` : ""}${result.skipped ? `, ${result.skipped} satır atlandı (ürün eşleşmedi ya da miktar sıfır / eksi)` : ""}${result.noCost ? `; ${result.noCost} satırda maliyet yoktu, maliyetsiz girdi` : ""}`);
}

// ───────── Eksi stok / ödünç ─────────

/** Eksi satırı kapatma: IN (stok girişi yap), FROM (başka depodan transfer), LOAN (firma malı takıldı: ödünç), RESET (bilinmiyor, sıfırla) */
export async function resolveNegative(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const lvl = await db.stockLevel.findUnique({ where: { id: str(fd, "id") }, include: { product: true } });
  if (!lvl) return fail("Stok kaydı bulunamadı");
  const missing = -n(lvl.quantity);
  if (missing <= 0) return fail("Bu satır artık eksi değil");
  const how = str(fd, "how");
  const note = optStr(fd, "note");
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      const base = { productId: lvl.productId, owner: lvl.owner, ownerPartnerId: lvl.ownerPartnerId, userId: me.id, manual: true };
      if (how === "IN") {
        const q = num(fd, "quantity");
        if (!(q > 0)) throw new UserError("Miktar yazın");
        await assertQty(tx, lvl.productId, q, lvl.product.name);
        await applyStock(tx, { ...base, warehouseId: lvl.warehouseId, quantity: q, kind: "IN", note: note ?? "Eksi stok kapatma · stok girişi" });
      } else if (how === "FROM") {
        const from = await warehouse(tx, str(fd, "fromWarehouseId"));
        if (from.id === lvl.warehouseId) throw new UserError("Başka bir depo seçin");
        await applyStock(tx, { ...base, warehouseId: from.id, quantity: -missing, kind: "TRANSFER", refType: "Transfer", note: note ?? "Eksi stok kapatma · başka depodan alındı" });
        await applyStock(tx, { ...base, warehouseId: lvl.warehouseId, quantity: missing, kind: "TRANSFER", refType: "Transfer", note: note ?? "Eksi stok kapatma · başka depodan alındı" });
      } else if (how === "LOAN") {
        if (lvl.owner !== "PARTNER" || !lvl.ownerPartnerId) throw new UserError("Ödünç yalnız partner adına eksi satırlarda seçilebilir");
        const from = await warehouse(tx, str(fd, "fromWarehouseId"));
        // Eksiyi doğuran son servis kalemi: ödünç o işe bağlanır (borç tablosunda "kullanıldığı iş")
        const used = await tx.stockMovement.findFirst({ where: { productId: lvl.productId, warehouseId: lvl.warehouseId, owner: "PARTNER", ownerPartnerId: lvl.ownerPartnerId, refType: "WorkOrderItem", quantity: { lt: 0 } }, orderBy: { createdAt: "desc" }, select: { refId: true } });
        const item = used?.refId ? await tx.workOrderItem.findUnique({ where: { id: used.refId }, select: { workOrderId: true } }) : null;
        const loan = await tx.partnerLoan.create({ data: { partnerId: lvl.ownerPartnerId, productId: lvl.productId, quantity: missing, warehouseId: from.id, workOrderId: item?.workOrderId ?? null } });
        // İki bacak ödünç kaydına bağlı (elle değil): tek tek silinmez, "Ödüncü geri al" ile birlikte geri alınır
        const legs = { ...base, manual: false, kind: "LOAN" as const, refType: "PartnerLoan", refId: loan.id, note: note ?? "Firma malı partnere ödünç" };
        await applyStock(tx, { ...legs, owner: "FIRMA", ownerPartnerId: null, warehouseId: from.id, quantity: -missing });
        await applyStock(tx, { ...legs, warehouseId: lvl.warehouseId, quantity: missing });
      } else if (how === "RESET") {
        if (!note) throw new UserError("Açıklama zorunlu (ör. sayımda fark çıktı)");
        await applyStock(tx, { ...base, warehouseId: lvl.warehouseId, quantity: missing, kind: "ADJUST", note: `Nereden geldiği bilinmiyor · ${note}` });
      } else throw new UserError("Bu ürün nereden geldi? Seçin");
    });
    return null;
  });
  await audit(me, "UPDATE", "StockLevel", { entityId: lvl.id, label: `Eksi stok kapatma (${how})` });
  return done("Eksi stok kapatıldı");
}

/** "Ödüncü kapat": seçilen depodaki partner malından ödünç kadarı firma stoğuna geçer */
export async function closeLoan(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const loan = await db.partnerLoan.findUnique({ where: { id: str(fd, "id") } });
  if (!loan || loan.closedAt) return fail("Açık ödünç bulunamadı");
  const q = n(loan.quantity);
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      const w = await warehouse(tx, str(fd, "warehouseId"));
      const lvl = await tx.stockLevel.findFirst({ where: { productId: loan.productId, warehouseId: w.id, owner: "PARTNER", ownerPartnerId: loan.partnerId } });
      if (n(lvl?.quantity) < q) throw new UserError("Bu depoda yeterli partner malı yok; önce partner adına stok girişi yapın");
      const base = { productId: loan.productId, warehouseId: w.id, userId: me.id, manual: false, kind: "LOAN" as const, refType: "PartnerLoanClose", refId: loan.id, note: "Ödünç kapatıldı" };
      await applyStock(tx, { ...base, owner: "PARTNER", ownerPartnerId: loan.partnerId, quantity: -q });
      await applyStock(tx, { ...base, owner: "FIRMA", ownerPartnerId: null, quantity: q });
      await tx.partnerLoan.update({ where: { id: loan.id }, data: { closedAt: new Date() } });
    });
    return null;
  });
  await audit(me, "UPDATE", "PartnerLoan", { entityId: loan.id, label: "Ödünç kapatıldı" });
  return done("Ödünç kapatıldı");
}

/** "Ödüncü geri al": elle açılmış (iş kalemine bağlı olmayan) açık ödüncün iki stok bacağı birlikte geri alınır, kayıt silinir.
 *  Servis kaleminden doğan ödünç kalemle birlikte düzelir; burada geri alınmaz. */
export async function cancelLoan(fd: FormData) {
  const me = await requirePerm("stock.manage");
  const loan = await db.partnerLoan.findUnique({ where: { id: str(fd, "id") } });
  if (!loan || loan.closedAt) return fail("Açık ödünç bulunamadı");
  if (loan.workOrderItemId) return fail("Bu ödünç servis kaleminden doğdu; servisteki ürünü düzeltin");
  if (str(fd, "ack") !== "on") return fail("Önce onay kutusunu işaretleyin");
  await attempt(async () => {
    await db.$transaction(async (tx) => {
      let legs = await tx.stockMovement.findMany({ where: { refType: "PartnerLoan", refId: loan.id } });
      if (!legs.length) {
        // Eski kayıt: hareketler ödünce bağlanmadan yazılmış; aynı anda yazılan iki LOAN bacağını bul
        const q = n(loan.quantity), t = loan.createdAt.getTime();
        legs = await tx.stockMovement.findMany({ where: { kind: "LOAN", refId: null, productId: loan.productId, quantity: { in: [q, -q] }, createdAt: { gte: new Date(t - 3000), lte: new Date(t + 3000) } } });
        if (legs.length !== 2) throw new UserError("Bu ödüncün stok hareketleri bulunamadı; stok düzeltmesiyle elle düzeltin");
      }
      for (const l of legs) {
        const lvl = await tx.stockLevel.findFirst({ where: { productId: l.productId, warehouseId: l.warehouseId, owner: l.owner, ownerPartnerId: l.ownerPartnerId } });
        if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: n(lvl.quantity) - n(l.quantity) } });
        await tx.stockMovement.delete({ where: { id: l.id } });
      }
      await tx.partnerLoan.delete({ where: { id: loan.id } });
    });
    return null;
  });
  await audit(me, "DELETE", "PartnerLoan", { entityId: loan.id, label: `Ödünç geri alındı · ${n(loan.quantity)}` });
  return done("Ödünç geri alındı");
}

// ───────── Depo bazında min / max (koridor / raf / yer alanları ekrandan kalktı, kayıtlı değerler korunur) ─────────
export async function saveLocation(fd: FormData) {
  const me = await requirePerm("stock.manage", "catalog.manage");
  const productId = str(fd, "productId");
  const warehouseId = str(fd, "warehouseId");
  const t = (k: string) => optStr(fd, k)?.slice(0, 10) ?? null;
  const minQty = optNum(fd, "minQty"), maxQty = optNum(fd, "maxQty");
  if ((minQty != null && minQty < 0) || (maxQty != null && maxQty < 0)) return fail("Min / max eksi olamaz");
  if (minQty != null && maxQty != null && maxQty < minQty) return fail("Maksimum, minimumdan küçük olamaz");
  await attempt(async () => {
    await product(db as unknown as Tx, productId);
    await warehouse(db as unknown as Tx, warehouseId);
    return null;
  });
  // [MÜŞTERİ 2026-12-21] Koridor / raf / yer formdan kalktı: gönderilmeyen alan değişmez (eski değerler silinmez)
  const place = Object.fromEntries((["aisle", "rack", "bin"] as const).filter((k) => fd.has(k)).map((k) => [k, t(k)]));
  const data = { ...place, minQty, maxQty };
  const old = await db.productLocation.findUnique({ where: { productId_warehouseId: { productId, warehouseId } } });
  const merged = { aisle: old?.aisle ?? null, rack: old?.rack ?? null, bin: old?.bin ?? null, ...data };
  if (Object.values(merged).every((v) => v == null)) await db.productLocation.deleteMany({ where: { productId, warehouseId } });
  else await db.productLocation.upsert({ where: { productId_warehouseId: { productId, warehouseId } }, create: { productId, warehouseId, ...data }, update: data });
  await audit(me, "UPDATE", "ProductLocation", { entityId: productId, label: `min ${minQty ?? "-"} / max ${maxQty ?? "-"}` });
  return done("Min / max kaydedildi");
}

// ───────── Ayrılan stok (Wolvox STOK_BLOKE) ─────────
export async function reserveStock(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.rezervasyon) return fail("Ayrılan stok kaldırıldı");
  const q = num(fd, "quantity");
  if (!(q > 0)) return fail("Miktar sıfırdan büyük olmalı");
  const refType = ["Project", "Customer"].includes(str(fd, "refType")) ? str(fd, "refType") : null;
  const refId = refType ? optStr(fd, "refId") : null;
  if (refType && !refId) return fail(refType === "Project" ? "Proje seçin" : "Cari seçin");
  const validUntil = parseDateEnd(optStr(fd, "validUntil")); // İstanbul günü sonu
  const msg = await attempt(async () => {
    const p = await product(db as unknown as Tx, str(fd, "productId"));
    await assertQty(db, p.id, q, p.name);
    const whId = optStr(fd, "warehouseId");
    if (whId) await warehouse(db as unknown as Tx, whId);
    let refLabel: string | null = null, customerId: string | null = null;
    if (refType === "Project") {
      const pr = await db.project.findUnique({ where: { id: refId! }, select: { name: true, customerId: true } });
      if (!pr) throw new UserError("Proje bulunamadı");
      refLabel = `Proje: ${pr.name}`; customerId = pr.customerId ?? null;
    } else if (refType === "Customer") {
      const c = await db.customer.findFirst({ where: { id: refId!, deletedAt: null }, select: { name: true } });
      if (!c) throw new UserError("Cari bulunamadı");
      refLabel = c.name; customerId = refId;
    }
    const onHand = n((await db.stockLevel.aggregate({ where: { productId: p.id, owner: "FIRMA", ...(whId ? { warehouseId: whId } : {}) }, _sum: { quantity: true } }))._sum.quantity);
    const reserved = (await reservedMap(db, [p.id], whId ?? undefined)).get(p.id) ?? 0;
    await db.stockReservation.create({ data: { productId: p.id, warehouseId: whId, quantity: q, refType, refId, refLabel, customerId, validUntil, note: optStr(fd, "note"), userId: me.id } });
    const free = onHand - reserved - q;
    return free < 0 ? `Stok ayrıldı; kullanılabilir stok ${free.toLocaleString("tr-TR")} (eksi: ayrılan, eldekinden fazla)` : "Stok ayrıldı";
  });
  await audit(me, "CREATE", "StockReservation", { label: `${q}` });
  return done(msg);
}

/** İptal (RELEASED) ya da kullanıldı (USED) */
export async function closeReservation(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.rezervasyon) return fail("Ayrılan stok kaldırıldı");
  const status = str(fd, "status") === "USED" ? "USED" : "RELEASED";
  const r = await db.stockReservation.findUnique({ where: { id: str(fd, "id") } });
  if (!r || r.status !== "ACTIVE") return fail("Açık ayırma bulunamadı");
  await db.stockReservation.update({ where: { id: r.id }, data: { status, closedAt: new Date() } });
  await audit(me, "UPDATE", "StockReservation", { entityId: r.id, label: status });
  return done(status === "USED" ? "Kullanıldı olarak kapatıldı" : "Ayırma iptal edildi");
}

// ───────── Sayım fişi (Wolvox STOK_SAYIM) ─────────
export async function createCount(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.sayim) return fail("Sayım kaldırıldı; yanlış miktarı Stok durumundaki Düzelt ile düzeltin");
  const id = await attempt(async () => {
    const w = await warehouse(db as unknown as Tx, str(fd, "warehouseId"));
    const date = optStr(fd, "date") ? new Date(`${str(fd, "date")}T12:00:00`) : new Date();
    const cat = optStr(fd, "categoryId");
    // depoda kaydı olan ürünler + (grup seçildiyse) o gruptaki tüm ürünler
    const levels = await db.stockLevel.findMany({ where: { warehouseId: w.id, owner: "FIRMA", product: { deletedAt: null, ...(cat ? { categoryId: cat } : {}) } }, select: { productId: true, quantity: true } });
    const extra = cat ? await db.product.findMany({ where: { deletedAt: null, categoryId: cat }, select: { id: true } }) : [];
    const ids = [...new Set([...levels.map((l) => l.productId), ...extra.map((e) => e.id)])];
    if (!ids.length) throw new UserError("Bu depoda sayılacak ürün yok; bir grup seçin");
    const costs = await averageCosts(db, { productIds: ids });
    const qtyOf = new Map<string, number>();
    for (const l of levels) qtyOf.set(l.productId, (qtyOf.get(l.productId) ?? 0) + n(l.quantity));
    await ensureCounters(db);
    const no = await takeDocNo(db, "STOK_SAYIM", { taken: async (x) => !!(await db.stockCount.findFirst({ where: { no: x }, select: { id: true } })) });
    const c = await db.stockCount.create({
      data: {
        no, warehouseId: w.id, date, countedBy: optStr(fd, "countedBy"), note: optStr(fd, "note"), userId: me.id,
        lines: { create: ids.map((pid) => ({ productId: pid, systemQty: qtyOf.get(pid) ?? 0, unitCost: costs.get(pid)?.avg ?? null })) },
      },
    });
    return c.id;
  });
  await audit(me, "CREATE", "StockCount", { entityId: id });
  return done("Sayım fişi açıldı", `/stok/sayim/${id}`);
}

/** Sayılan miktarları kaydeder (q_<satırId>); boş bırakılan satır sayılmadı sayılır */
export async function saveCountLines(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.sayim) return fail("Sayım kaldırıldı; yanlış miktarı Stok durumundaki Düzelt ile düzeltin");
  const c = await db.stockCount.findUnique({ where: { id: str(fd, "id") }, include: { lines: true } });
  if (!c || c.status !== "DRAFT") return fail("Taslak sayım fişi bulunamadı");
  await attempt(async () => {
    const upd: { id: string; v: number | null }[] = [];
    for (const l of c.lines) {
      if (!fd.has(`q_${l.id}`)) continue;
      const raw = str(fd, `q_${l.id}`).replace(",", ".");
      const v = raw === "" ? null : Number(raw);
      if (v != null && !(v >= 0)) throw new UserError("Sayılan miktar sıfır ya da daha büyük olmalı");
      if (v != null) await assertQty(db, l.productId, v);
      upd.push({ id: l.id, v });
    }
    await db.$transaction(upd.map((u) => db.stockCountLine.update({ where: { id: u.id }, data: { countedQty: u.v } })));
    if (fd.has("countedBy")) await db.stockCount.update({ where: { id: c.id }, data: { countedBy: optStr(fd, "countedBy"), note: optStr(fd, "note") } });
    return null;
  });
  await audit(me, "UPDATE", "StockCount", { entityId: c.id });
  return done("Sayım kaydedildi");
}

/** Sayımı uygula: sayılan satırlarda (eldeki − sayılan) farkı ADJUST hareketi olur. Sayılmayan satırlara dokunulmaz. */
export async function applyCount(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.sayim) return fail("Sayım kaldırıldı; yanlış miktarı Stok durumundaki Düzelt ile düzeltin");
  const c = await db.stockCount.findUnique({ where: { id: str(fd, "id") }, include: { lines: true } });
  if (!c || c.status !== "DRAFT") return fail("Taslak sayım fişi bulunamadı");
  const counted = c.lines.filter((l) => l.countedQty != null);
  if (!counted.length) return fail("Hiç satır sayılmamış");
  let changed = 0;
  // seri / lot izlenen üründe fark numarasız işlenmez (seri bakiyesi bozulur): elle stok işlemiyle numara yazılarak girilir
  const tracked = new Map((await db.product.findMany({ where: { id: { in: counted.map((l) => l.productId) }, trackMode: { not: null } }, select: { id: true, name: true } })).map((p) => [p.id, p.name]));
  const skipped: string[] = [];
  await attempt(() => db.$transaction(async (tx) => {
    // iki kez basılırsa ikinci uygulama farkı yeniden yazmasın
    if (!(await tx.stockCount.updateMany({ where: { id: c.id, status: "DRAFT" }, data: { status: "APPLIED", appliedAt: new Date() } })).count) throw new UserError("Sayım fişi zaten uygulanmış");
    for (const l of counted) {
      const now = n((await tx.stockLevel.aggregate({ where: { productId: l.productId, warehouseId: c.warehouseId, owner: "FIRMA" }, _sum: { quantity: true } }))._sum.quantity);
      const diff = Math.round((n(l.countedQty) - now) * 1000) / 1000;
      await tx.stockCountLine.update({ where: { id: l.id }, data: { systemQty: now } });
      if (!diff) continue;
      if (tracked.has(l.productId)) { skipped.push(`${tracked.get(l.productId)} (${diff > 0 ? "+" : ""}${diff.toLocaleString("tr-TR")})`); continue; }
      // fazla çıkan mal ortalama maliyetle girer (maliyet ortalamayı bozmaz)
      await applyStock(tx, { productId: l.productId, warehouseId: c.warehouseId, quantity: diff, kind: "ADJUST", note: `Sayım ${c.no ?? ""}`.trim(), userId: me.id, refType: "StockCount", refId: c.id, ...(diff > 0 && l.unitCost != null ? { unitCost: n(l.unitCost), date: c.date } : {}) });
      changed++;
    }
  }));
  await audit(me, "UPDATE", "StockCount", { entityId: c.id, label: `Uygulandı, ${changed} fark` });
  return done(`Sayım uygulandı: ${changed} üründe fark işlendi${skipped.length ? `. Seri / lot izlenen ürünlerde fark numarasız işlenmedi, ürün kartındaki stok işlemiyle numarasını yazarak girin: ${skipped.join(", ")}` : ""}`);
}

export async function deleteCount(fd: FormData) {
  const me = await requirePerm("stock.manage");
  if (!FEATURES.sayim) return fail("Sayım kaldırıldı; yanlış miktarı Stok durumundaki Düzelt ile düzeltin");
  const c = await db.stockCount.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return fail("Sayım fişi bulunamadı");
  if (c.status !== "DRAFT") return fail("Uygulanmış sayım silinemez");
  await db.stockCount.delete({ where: { id: c.id } });
  await audit(me, "DELETE", "StockCount", { entityId: c.id });
  return done("Sayım fişi silindi", "/stok/sayim");
}
