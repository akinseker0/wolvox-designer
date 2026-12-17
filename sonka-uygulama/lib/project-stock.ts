import "server-only";
import type { Prisma, PrismaClient } from "@prisma/client";
import { n } from "./format";
import { UserError } from "./action";
import { averageCosts } from "./stock-cost";

// [MÜŞTERİ proje deposu] Her projenin kendi deposu (Wolvox'ta proje tablosu yok; karşılığı ayrı DEPO + Depo Transferi).
// Projeye ayrılan stok bu depoya transferle girer, projede kullanılınca buradan çıkar ve o anki ortalama maliyetle gider yazılır.
// Projeye bağlı alış faturası malı doğrudan bu depoya alabilir. Depodaki mal henüz gider sayılmaz (kullanılınca sayılır; çift sayım olmaz).

type Client = Prisma.TransactionClient | PrismaClient;

export const projectWarehouseName = (p: { code: string | null; name: string }) => `Proje: ${p.code ?? p.name}`.slice(0, 120);

/** Projenin deposu; yoksa açar. Proje devam ediyorsa depo açık (seçilebilir) tutulur. */
export async function ensureProjectWarehouse(tx: Client, p: { id: string; code: string | null; name: string; status: string }): Promise<string> {
  const w = await tx.warehouse.findUnique({ where: { projectId: p.id }, select: { id: true, isActive: true, name: true } });
  const name = projectWarehouseName(p);
  if (!w) return (await tx.warehouse.create({ data: { type: "PROJE", name, projectId: p.id, purpose: "GENEL" }, select: { id: true } })).id;
  if ((p.status === "DEVAM" && !w.isActive) || w.name !== name) await tx.warehouse.update({ where: { id: w.id }, data: { name, ...(p.status === "DEVAM" ? { isActive: true } : {}) } });
  return w.id;
}

/** Proje kapandıysa ve deposu boşsa depo seçim listelerinden kalkar (silinmez; hareket geçmişi kalır). */
export async function closeProjectWarehouseIfEmpty(tx: Client, projectId: string) {
  const w = await tx.warehouse.findUnique({ where: { projectId }, select: { id: true, project: { select: { status: true } } } });
  if (!w || w.project?.status === "DEVAM") return false;
  const left = await tx.stockLevel.findFirst({ where: { warehouseId: w.id, NOT: { quantity: 0 } }, select: { id: true } });
  if (left) return false;
  await tx.warehouse.update({ where: { id: w.id }, data: { isActive: false } });
  return true;
}

export type ProjectStockRow = { productId: string; name: string; code: string | null; unit: string | null; qty: number; avg: number | null; value: number; trackMode: string | null };

/** Proje deposundaki mallar, ortalama maliyet ve değeri (KDV hariç). */
export async function projectStock(db: Client, warehouseId: string | null | undefined): Promise<ProjectStockRow[]> {
  if (!warehouseId) return [];
  const levels = await db.stockLevel.findMany({ where: { warehouseId, owner: "FIRMA", NOT: { quantity: 0 } }, include: { product: { select: { id: true, name: true, code: true, purchasePrice: true, trackMode: true, unit: { select: { name: true } } } } } });
  if (!levels.length) return [];
  const costs = await averageCosts(db, { productIds: levels.map((l) => l.productId) });
  return levels
    .map((l) => {
      const qty = n(l.quantity);
      const avg = costs.get(l.productId)?.avg ?? (l.product.purchasePrice != null ? n(l.product.purchasePrice) : null);
      return { productId: l.productId, name: l.product.name, code: l.product.code, unit: l.product.unit?.name ?? null, qty, avg, value: Math.round(qty * (avg ?? 0) * 100) / 100, trackMode: l.product.trackMode };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

/** Projede kullanılan malın birim maliyeti: o tarihe kadarki ağırlıklı ortalama alış maliyeti, yoksa kartındaki alış fiyatı. */
export async function projectUnitCost(db: Client, productId: string, date: Date, purchasePrice: Prisma.Decimal | number | null): Promise<number> {
  const avg = (await averageCosts(db, { productIds: [productId], until: date })).get(productId)?.avg;
  return Math.round((avg ?? n(purchasePrice ?? 0)) * 10000) / 10000;
}

/** Alış belgesinin deposu bir proje deposuysa: proje boşsa o projeye bağlanır, başka proje seçiliyse hata. Dönen değer belgenin proje id'si. */
export async function purchaseProjectOf(db: Client, warehouseId: string | null, projectId: string | null): Promise<string | null> {
  if (!warehouseId) return projectId;
  const w = await db.warehouse.findUnique({ where: { id: warehouseId }, select: { type: true, projectId: true, name: true, project: { select: { status: true, name: true } } } });
  if (!w || w.type !== "PROJE" || !w.projectId) return projectId;
  if (projectId && projectId !== w.projectId) throw new UserError(`${w.name} başka bir projenin deposu; faturadaki projeyle aynı projenin deposunu seçin`);
  if (w.project?.status !== "DEVAM") throw new UserError(`${w.project?.name ?? "Proje"} kapanmış; deposuna mal girilmez`);
  return w.projectId;
}
