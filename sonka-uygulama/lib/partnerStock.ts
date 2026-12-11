import "server-only";
import { db } from "./db";
import { n } from "./format";

export type PartnerGridRow = { warehouseId: string; warehouse: string; holder: string | null; productId: string; product: string; received: number; given: number; used: number; onHand: number; debt: number };
export type PartnerDebtRow = { productId: string; product: string; quantity: number; jobs: { id: string; orderNo: number }[]; manual: number };

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** Partner malı raporu: her depo / teknisyen aracı için alınan, verilen, işte kullanılan, elde duran ve açık ödünç (borç).
 *  Alınan: işe bağlı olmayan girişler (stok girişi, transferle gelen, ödünçle eksiyi kapatan); verilen: işe bağlı olmayan çıkışlar
 *  (transferle giden, stok çıkışı, ödünç kapatmada firmaya geçen); işte kullanılan: iş emri kalemlerinin net düşümü. */
export async function partnerStockReport(partnerId: string) {
  const own = { owner: "PARTNER" as const, ownerPartnerId: partnerId };
  const [moves, plain, loans] = await Promise.all([
    db.stockMovement.groupBy({ by: ["warehouseId", "productId", "refType"], where: own, _sum: { quantity: true } }),
    db.stockMovement.findMany({ where: { ...own, refType: { not: "WorkOrderItem" } }, select: { warehouseId: true, productId: true, quantity: true, refType: true } }),
    db.partnerLoan.findMany({ where: { partnerId, closedAt: null } }),
  ]);
  const lvls = await db.stockLevel.findMany({ where: own, select: { warehouseId: true, productId: true, quantity: true } });
  const key = (w: string, p: string) => `${w}|${p}`;
  const grid = new Map<string, { warehouseId: string; productId: string; received: number; given: number; used: number; onHand: number; debt: number }>();
  const row = (w: string, p: string) => {
    const k = key(w, p);
    let r = grid.get(k);
    if (!r) { r = { warehouseId: w, productId: p, received: 0, given: 0, used: 0, onHand: 0, debt: 0 }; grid.set(k, r); }
    return r;
  };
  for (const m of moves) if (m.refType === "WorkOrderItem") row(m.warehouseId, m.productId).used -= n(m._sum.quantity);
  for (const m of plain) { const q = n(m.quantity); const r = row(m.warehouseId, m.productId); if (q > 0) r.received += q; else r.given -= q; }
  for (const l of lvls) row(l.warehouseId, l.productId).onHand += n(l.quantity);
  for (const l of loans) if (l.warehouseId) row(l.warehouseId, l.productId).debt += n(l.quantity);

  const whIds = [...new Set([...grid.values()].map((r) => r.warehouseId))];
  const prodIds = [...new Set([...grid.values()].map((r) => r.productId).concat(loans.map((l) => l.productId)))];
  const jobIds = [...new Set(loans.map((l) => l.workOrderId).filter((x): x is string => !!x))];
  const [whs, prods, jobs] = await Promise.all([
    db.warehouse.findMany({ where: { id: { in: whIds } }, select: { id: true, name: true, vanOwner: { select: { name: true } } } }),
    db.product.findMany({ where: { id: { in: prodIds } }, select: { id: true, name: true } }),
    jobIds.length ? db.workOrder.findMany({ where: { id: { in: jobIds } }, select: { id: true, orderNo: true } }) : [],
  ]);
  const wName = new Map(whs.map((w) => [w.id, w])), pName = new Map(prods.map((p) => [p.id, p.name])), jMap = new Map(jobs.map((j) => [j.id, j]));

  const rows: PartnerGridRow[] = [...grid.values()]
    .map((r) => ({ ...r, received: r3(r.received), given: r3(r.given), used: r3(r.used), onHand: r3(r.onHand), debt: r3(r.debt), warehouse: wName.get(r.warehouseId)?.name ?? "Depo", holder: wName.get(r.warehouseId)?.vanOwner?.name ?? null, product: pName.get(r.productId) ?? "Ürün" }))
    .filter((r) => r.received || r.given || r.used || r.onHand || r.debt)
    .sort((a, b) => a.warehouse.localeCompare(b.warehouse, "tr") || a.product.localeCompare(b.product, "tr"));

  const debtMap = new Map<string, PartnerDebtRow>();
  for (const l of loans) {
    let d = debtMap.get(l.productId);
    if (!d) { d = { productId: l.productId, product: pName.get(l.productId) ?? "Ürün", quantity: 0, jobs: [], manual: 0 }; debtMap.set(l.productId, d); }
    d.quantity = r3(d.quantity + n(l.quantity));
    const j = l.workOrderId ? jMap.get(l.workOrderId) : null;
    if (j && !d.jobs.some((x) => x.id === j.id)) d.jobs.push(j);
    if (!j) d.manual++;
  }
  const debt = [...debtMap.values()].sort((a, b) => a.product.localeCompare(b.product, "tr"));
  return { rows, debt };
}
