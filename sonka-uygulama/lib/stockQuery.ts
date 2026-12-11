import "server-only";
import type { Prisma, StockMoveKind } from "@prisma/client";
import { parseDate } from "./format";

export type MoveFilter = { q?: string; depo?: string; islem?: string; bas?: string; bit?: string; urun?: string };

export function movementWhere(f: MoveFilter): Prisma.StockMovementWhereInput {
  const bas = parseDate(f.bas ?? "");
  const bit = parseDate(f.bit ?? "");
  if (bit) bit.setHours(23, 59, 59, 999);
  const q = f.q?.trim();
  return {
    ...(f.depo ? { warehouseId: f.depo } : {}),
    ...(f.urun ? { productId: f.urun } : {}),
    ...(f.islem ? { kind: f.islem as StockMoveKind } : {}),
    ...(bas || bit ? { createdAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } } : {}),
    ...(q ? { OR: [{ note: { contains: q, mode: "insensitive" } }, { product: { name: { contains: q, mode: "insensitive" } } }, { product: { code: { contains: q, mode: "insensitive" } } }] } : {}),
  };
}
