// Basit üretim (Wolvox: BASIT_URETIM reçete + fiili üretim, BASIT_URETIMHR satırlar, stok STOKHR). "server-only" yok: prisma/demo-veri.ts de kullanır.
//
// Hesap (Wolvox üretim fişindeki Gerekli Miktar / Maliyet Tutarı / S_* alanlarının karşılığı):
//   katsayı          = üretim miktarı / reçete miktarı (baseQty)
//   gerekli miktar   = (miktar + fire) × katsayı; sabit miktarlı satırda (miktar + fire)
//   satır maliyeti   = gerekli miktar × birim maliyet. Malzemede birim maliyet üretim tarihindeki ağırlıklı ortalama maliyet,
//                      yoksa ürün kartındaki TL alış fiyatı; hizmet satırında reçetede yazılan fiyat.
//   diğer maliyetler = reçetedeki diğer maliyetler × katsayı
//   net üretilen     = üretim miktarı − mamul firesi; birim maliyet = toplam maliyet / net üretilen
// Wolvox'un MALIYET_TIPI seçenekleri ve diğer maliyetlerin reçete miktarına mı üretime mi bağlı olduğu şemadan anlaşılmıyor (doğrulanmadı).
import type { Prisma, PrismaClient, StockMoveKind } from "@prisma/client";
import { takeDocNo } from "./doc-counter";
import { averageCosts } from "./stock-cost";

type Tx = Prisma.TransactionClient;
type Client = Tx | PrismaClient;

const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const r2 = (v: number) => Math.round(v * 100) / 100;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const r4 = (v: number) => Math.round(v * 10000) / 10000;

export const COST_SOURCE: Record<string, string> = { AVG: "ortalama maliyet", PURCHASE: "son alış fiyatı", PRICE: "reçete fiyatı", NONE: "maliyet yok" };

export type PlanLine = {
  lineNo: number; productId: string | null; serviceId: string | null; name: string; code: string | null; unit: string | null;
  perBase: number; scrapPerBase: number; fixedQty: boolean;
  quantity: number; scrapQty: number; warehouseId: string | null; warehouseName: string | null;
  unitCost: number; amount: number; costSource: "AVG" | "PURCHASE" | "PRICE" | "NONE";
  available: number | null; short: boolean;
};
export type Plan = {
  recipe: { id: string; code: string; name: string; productId: string; productName: string; baseQty: number; otherCosts: number; active: boolean };
  quantity: number; scrapQty: number; netQty: number; factor: number; warehouseId: string; date: Date;
  /** Üretim deposu bir proje deposuysa o proje: malzemelerin hepsi bu depodan çıkar, mamul bu depoya girer. */
  projectId: string | null;
  lines: PlanLine[]; materialCost: number; otherCost: number; totalCost: number; unitCost: number; shortCount: number;
};

export class ProductionError extends Error {}

/** Reçeteden üretim hesabı (stoğa dokunmaz). Önizleme ve kayıt aynı hesabı kullanır. */
export async function planProduction(db: Client, o: { recipeId: string; quantity: number; scrapQty?: number; warehouseId?: string | null; date?: Date | null }): Promise<Plan> {
  const recipe = await db.recipe.findUnique({
    where: { id: o.recipeId },
    include: {
      product: { select: { id: true, name: true, deletedAt: true } },
      lines: { orderBy: { lineNo: "asc" }, include: { product: { select: { id: true, name: true, code: true, purchasePrice: true, purchaseCurrency: true, deletedAt: true, unit: { select: { name: true } } } }, service: { select: { id: true, name: true } }, warehouse: { select: { id: true, name: true } } } },
    },
  });
  if (!recipe) throw new ProductionError("Reçete bulunamadı");
  const quantity = r3(o.quantity);
  const scrapQty = r3(o.scrapQty ?? 0);
  if (!(quantity > 0)) throw new ProductionError("Üretim miktarı sıfırdan büyük olmalı");
  if (scrapQty < 0 || scrapQty >= quantity) throw new ProductionError("Mamul firesi sıfır ya da üretim miktarından küçük olmalı");
  const warehouseId = o.warehouseId || recipe.warehouseId;
  if (!warehouseId) throw new ProductionError("Üretim deposu seçilmeli");
  const date = o.date ?? new Date();
  // [MÜŞTERİ projede üretim] Proje deposunda üretim: reçete satırındaki depo yok sayılır, malzemeler projenin deposundan çıkar.
  const mainWh = await db.warehouse.findUnique({ where: { id: warehouseId }, select: { type: true, projectId: true } });
  const projectId = mainWh?.type === "PROJE" ? mainWh.projectId : null;
  const baseQty = num(recipe.baseQty) || 1;
  const factor = quantity / baseQty;

  const productIds = recipe.lines.map((l) => l.productId).filter((x): x is string => !!x);
  // [MÜŞTERİ 2026-12-17] Proje deposu ekranda görünmez: projeye üretimde malzeme, projede (eski aktarımlarla) yeterince bekliyorsa
  // oradan, yoksa reçete satırının / reçetenin deposundan, o da yoksa merkez depodan çıkar. Mamul projenin deposuna girer.
  let lineWh = (w: string | null, _p?: string | null, _q?: number) => w ?? warehouseId;
  if (projectId) {
    const fallback = recipe.warehouseId && recipe.warehouseId !== warehouseId ? recipe.warehouseId
      : (await db.warehouse.findFirst({ where: { isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true } }))?.id ?? warehouseId;
    const inProj = new Map<string, number>();
    if (productIds.length) for (const x of await db.stockLevel.findMany({ where: { productId: { in: productIds }, warehouseId, owner: "FIRMA" }, select: { productId: true, quantity: true } })) inProj.set(x.productId, (inProj.get(x.productId) ?? 0) + num(x.quantity));
    lineWh = (w, pid, q) => (pid && q != null && (inProj.get(pid) ?? 0) >= q - 0.0005 ? warehouseId : w && w !== warehouseId ? w : fallback);
  }
  const costs = await averageCosts(db, { productIds, until: date });
  const qtyOf = (l: (typeof recipe.lines)[number]) => r3((num(l.quantity) + num(l.scrapQty)) * (l.fixedQty ? 1 : factor));
  const whIds = [...new Set(recipe.lines.map((l) => lineWh(l.warehouseId, l.productId, qtyOf(l))))];
  const levels = productIds.length
    ? await db.stockLevel.findMany({ where: { productId: { in: productIds }, warehouseId: { in: whIds }, owner: "FIRMA" }, select: { productId: true, warehouseId: true, quantity: true } })
    : [];
  const whNames = new Map((await db.warehouse.findMany({ where: { id: { in: [...whIds, warehouseId] } }, select: { id: true, name: true } })).map((w) => [w.id, w.name]));
  // Aynı ürün iki satırda aynı depodan çıkarsa yeterlilik toplamla değerlendirilir.
  const need = new Map<string, number>();

  const lines: PlanLine[] = recipe.lines.map((l, i) => {
    const perBase = num(l.quantity), scrapPerBase = num(l.scrapQty);
    const q = r3((perBase + scrapPerBase) * (l.fixedQty ? 1 : factor));
    const s = r3(scrapPerBase * (l.fixedQty ? 1 : factor));
    const wh = l.productId ? lineWh(l.warehouseId, l.productId, q) : null;
    let unitCost = 0, costSource: PlanLine["costSource"] = "NONE";
    if (l.productId) {
      const avg = costs.get(l.productId)?.avg;
      const last = l.product?.purchaseCurrency === "TRY" && l.product.purchasePrice != null && num(l.product.purchasePrice) > 0 ? num(l.product.purchasePrice) : null; // 0 bilinmeyen maliyet
      if (avg != null) { unitCost = avg; costSource = "AVG"; } else if (last != null) { unitCost = last; costSource = "PURCHASE"; }
    } else if (l.unitPrice != null) { unitCost = num(l.unitPrice); costSource = "PRICE"; }
    if (wh && l.productId) need.set(`${l.productId}|${wh}`, (need.get(`${l.productId}|${wh}`) ?? 0) + q);
    return {
      lineNo: i + 1, productId: l.productId, serviceId: l.serviceId,
      name: l.product?.name ?? l.service?.name ?? "—", code: l.product?.code ?? null, unit: l.product?.unit?.name ?? null,
      perBase, scrapPerBase, fixedQty: l.fixedQty, quantity: q, scrapQty: s,
      warehouseId: wh, warehouseName: wh ? whNames.get(wh) ?? null : null,
      unitCost: r4(unitCost), amount: r2(q * unitCost), costSource, available: null, short: false,
    };
  });
  for (const l of lines) {
    if (!l.productId || !l.warehouseId) continue;
    const have = levels.filter((x) => x.productId === l.productId && x.warehouseId === l.warehouseId).reduce((s, x) => s + num(x.quantity), 0);
    l.available = r3(have);
    l.short = (need.get(`${l.productId}|${l.warehouseId}`) ?? 0) > have + 0.0005;
  }
  const materialCost = r2(lines.reduce((s, l) => s + l.amount, 0));
  const otherCost = r2(num(recipe.otherCosts) * factor);
  const totalCost = r2(materialCost + otherCost);
  const netQty = r3(quantity - scrapQty);
  return {
    recipe: { id: recipe.id, code: recipe.code, name: recipe.name, productId: recipe.productId, productName: recipe.product.name, baseQty, otherCosts: num(recipe.otherCosts), active: recipe.active && !recipe.product.deletedAt },
    quantity, scrapQty, netQty, factor, warehouseId, date, projectId, lines,
    materialCost, otherCost, totalCost, unitCost: r4(totalCost / netQty), shortCount: lines.filter((l) => l.short).length,
  };
}

/** lib/ledger.ts applyStock ile aynı yazım (o dosya server-only olduğu için demo buradan yazar). */
async function stockMove(tx: Tx, m: { productId: string; warehouseId: string; quantity: number; kind: StockMoveKind; refId: string; note: string; userId: string | null; unitCost: number | null; date: Date; docLineId: string | null }) {
  if (!m.quantity) return;
  await tx.stockMovement.create({
    data: {
      productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null, quantity: m.quantity, kind: m.kind, refType: "Production", refId: m.refId, note: m.note, userId: m.userId,
      ...(m.unitCost != null ? { unitCost: m.unitCost, amount: r2(Math.abs(m.quantity) * m.unitCost) } : {}), date: m.date, docLineId: m.docLineId,
    },
  });
  const lvl = await tx.stockLevel.findFirst({ where: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null } });
  if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: num(lvl.quantity) + m.quantity } });
  else await tx.stockLevel.create({ data: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", quantity: m.quantity } });
}

/** Üretim fişi: belge no, satırlar, malzeme çıkışı (birim maliyetle), net mamul girişi (birim üretim maliyetiyle). */
export async function postProductionCore(tx: Tx, o: { recipeId: string; quantity: number; scrapQty?: number; warehouseId?: string | null; date?: Date | null; note?: string | null; allowNegative?: boolean; userId: string | null; projectId?: string | null }) {
  const plan = await planProduction(tx, o);
  if (plan.projectId && o.projectId && o.projectId !== plan.projectId) throw new ProductionError("Seçilen depo başka bir projenin deposu");
  const projectId = plan.projectId ?? o.projectId ?? null;
  if (!plan.recipe.active) throw new ProductionError("Reçete ya da mamul kullanımda değil");
  if (!plan.lines.length) throw new ProductionError("Reçetede satır yok");
  if (plan.lines.some((l) => l.productId === plan.recipe.productId)) throw new ProductionError("Mamul kendi reçetesinde malzeme olamaz");
  if (plan.shortCount && !o.allowNegative) {
    const s = plan.lines.filter((l) => l.short).map((l) => `${l.name} (gerekli ${l.quantity}, depoda ${l.available ?? 0})`).join(", ");
    throw new ProductionError(`Depoda yeterli malzeme yok: ${s}. Yine de üretmek için "stok eksiye düşebilir" kutusunu işaretleyin.`);
  }
  const docNo = await takeDocNo(tx, "URETIM", { taken: async (no) => !!(await tx.production.findFirst({ where: { docNo: no }, select: { id: true } })) });
  if (!docNo) throw new ProductionError("Üretim fişi sayacı kapalı (Ayarlar > Belge numaraları)");
  const p = await tx.production.create({
    data: {
      docNo, recipeId: plan.recipe.id, productId: plan.recipe.productId, warehouseId: plan.warehouseId, date: plan.date,
      quantity: plan.quantity, scrapQty: plan.scrapQty, netQty: plan.netQty,
      materialCost: plan.materialCost, otherCost: plan.otherCost, totalCost: plan.totalCost, unitCost: plan.unitCost,
      note: o.note ?? null, createdById: o.userId, projectId,
    },
  });
  const note = `Üretim ${docNo} · ${plan.recipe.productName}`;
  for (const l of plan.lines) {
    const line = await tx.productionLine.create({
      data: {
        productionId: p.id, lineNo: l.lineNo, productId: l.productId, serviceId: l.serviceId, name: l.name, quantity: l.quantity, scrapQty: l.scrapQty,
        warehouseId: l.warehouseId, unitCost: l.unitCost, amount: l.amount, costSource: l.costSource,
      },
    });
    if (l.productId && l.warehouseId) await stockMove(tx, { productId: l.productId, warehouseId: l.warehouseId, quantity: -l.quantity, kind: "OUT", refId: p.id, note, userId: o.userId, unitCost: l.costSource === "NONE" ? null : l.unitCost, date: plan.date, docLineId: line.id });
  }
  await stockMove(tx, { productId: plan.recipe.productId, warehouseId: plan.warehouseId, quantity: plan.netQty, kind: "IN", refId: p.id, note, userId: o.userId, unitCost: plan.unitCost, date: plan.date, docLineId: null });
  return { id: p.id, docNo, plan };
}

/** İptal: fişin stok hareketleri aynı birim maliyetle ters yazılır; fiş "iptal" olarak kalır. */
export async function cancelProductionCore(tx: Tx, id: string, o: { userId: string | null; note?: string | null }) {
  const p = await tx.production.findUnique({ where: { id } });
  if (!p) throw new ProductionError("Üretim fişi bulunamadı");
  if (p.cancelledAt) throw new ProductionError("Üretim fişi zaten iptal edilmiş");
  const moves = await tx.stockMovement.findMany({ where: { refType: "Production", refId: id }, orderBy: { createdAt: "asc" } });
  const note = `Üretim iptali ${p.docNo}`;
  for (const m of moves) {
    await stockMove(tx, { productId: m.productId, warehouseId: m.warehouseId, quantity: -num(m.quantity), kind: num(m.quantity) > 0 ? "OUT" : "IN", refId: id, note, userId: o.userId, unitCost: m.unitCost == null ? null : num(m.unitCost), date: m.date ?? p.date, docLineId: m.docLineId });
  }
  await tx.production.update({ where: { id }, data: { cancelledAt: new Date(), cancelledById: o.userId, cancelNote: o.note ?? null } });
  return p.docNo;
}
