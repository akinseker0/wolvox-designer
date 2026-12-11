import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { UserError } from "./action";

type Tx = Prisma.TransactionClient | typeof db;

/** Miktar, birimin ondalık hassasiyetine uyuyor mu? (0 = tam sayı, 1-3 = ondalık basamak) */
export function fitsDecimals(q: number, decimals: number): boolean {
  const d = Math.max(0, Math.min(3, decimals | 0));
  const f = 10 ** d;
  return Math.abs(q * f - Math.round(q * f)) < 1e-6;
}

function rule(unit: string, d: number) {
  return d === 0 ? `${unit} tam sayı olmalı` : `${unit} en çok ${d} ondalık basamak alır`;
}

/** Ürün satırlarının miktarlarını birimin hassasiyetine göre denetler. Birimi olmayan ürün 3 ondalığa kadar kabul edilir. */
export async function assertQtys(tx: Tx, rows: { productId?: string | null; quantity: number; name?: string | null }[]) {
  const ids = [...new Set(rows.map((r) => r.productId).filter((x): x is string => !!x))];
  if (!ids.length) return;
  const prods = await tx.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, unit: { select: { name: true, decimals: true } } } });
  const map = new Map(prods.map((p) => [p.id, p]));
  for (const r of rows) {
    const p = r.productId ? map.get(r.productId) : null;
    if (!p) continue;
    const d = p.unit?.decimals ?? 3;
    if (!fitsDecimals(r.quantity, d)) throw new UserError(`${r.name || p.name}: miktar ${rule(p.unit?.name ?? "Bu birim", d)}`);
  }
}

export const assertQty = (tx: Tx, productId: string | null | undefined, quantity: number, name?: string | null) => assertQtys(tx, [{ productId, quantity, name }]);
