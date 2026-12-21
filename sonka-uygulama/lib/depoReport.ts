import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { FEATURES } from "./features";
import { parseDate } from "./format";
import { movementWhere, type MoveFilter } from "./stockQuery";

/** Depo hareket raporu süzgeci: depo zorunlu; yön = giris | cikis */
export type DepoFilter = MoveFilter & { yon?: string };

/** Rapora konabilecek depolar: kapatılmışlar da (geçmiş hareketleri görülsün diye) sonda */
export async function reportWarehouses() {
  return db.warehouse.findMany({
    where: FEATURES.partner ? {} : { type: { not: "PARTNER" } },
    orderBy: [{ isActive: "desc" }, { type: "asc" }, { name: "asc" }],
    select: { id: true, name: true, isActive: true },
  });
}

export function depoWhere(f: DepoFilter): Prisma.StockMovementWhereInput {
  const yon: Prisma.StockMovementWhereInput = f.yon === "giris" ? { quantity: { gt: 0 } } : f.yon === "cikis" ? { quantity: { lt: 0 } } : {};
  return { ...movementWhere(f), ...yon };
}

/**
 * [WOLVOX] Depo hareket raporu karşılığı: seçilen depoda dönem başı devri, dönem içi giren / çıkan ve kalan, ürün ürün.
 * Devir = dönem başından (bas) önceki hareketlerin toplamı; işlem ve yön süzgeci devri etkilemez.
 */
export async function depoSummary(f: DepoFilter) {
  const period = depoWhere(f);
  const bas = parseDate(f.bas ?? "");
  const before: Prisma.StockMovementWhereInput | null = bas ? { ...movementWhere({ q: f.q, depo: f.depo }), createdAt: { lt: bas } } : null;
  const [inn, out, dev] = await Promise.all([
    db.stockMovement.groupBy({ by: ["productId"], where: { AND: [period, { quantity: { gt: 0 } }] }, _sum: { quantity: true }, _count: { _all: true } }),
    db.stockMovement.groupBy({ by: ["productId"], where: { AND: [period, { quantity: { lt: 0 } }] }, _sum: { quantity: true }, _count: { _all: true } }),
    before ? db.stockMovement.groupBy({ by: ["productId"], where: before, _sum: { quantity: true } }) : Promise.resolve([]),
  ]);
  const rows = new Map<string, { devir: number; giren: number; cikan: number; adet: number }>();
  const row = (id: string) => rows.get(id) ?? (rows.set(id, { devir: 0, giren: 0, cikan: 0, adet: 0 }), rows.get(id)!);
  for (const g of inn) { const r = row(g.productId); r.giren += Number(g._sum.quantity ?? 0); r.adet += g._count._all; }
  for (const g of out) { const r = row(g.productId); r.cikan += -Number(g._sum.quantity ?? 0); r.adet += g._count._all; }
  // Devir yalnız dönemde hareketi olan ürünlere yazılır; dönemde hareketsiz ürün raporda yer almaz
  for (const g of dev) if (rows.has(g.productId)) row(g.productId).devir = Number(g._sum.quantity ?? 0);
  const products = rows.size ? await db.product.findMany({ where: { id: { in: [...rows.keys()] } }, select: { id: true, name: true, code: true, unit: { select: { name: true } } } }) : [];
  return products
    .map((p) => { const r = rows.get(p.id)!; return { p, ...r, kalan: r.devir + r.giren - r.cikan }; })
    .sort((a, b) => (a.p.code ?? a.p.name).localeCompare(b.p.code ?? b.p.name, "tr"));
}
