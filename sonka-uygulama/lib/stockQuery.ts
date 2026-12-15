import "server-only";
import type { Prisma, StockMoveKind } from "@prisma/client";
import { parseDate, parseDateEnd } from "./format";

export type MoveFilter = { q?: string; depo?: string; islem?: string; bas?: string; bit?: string; urun?: string };

export function movementWhere(f: MoveFilter): Prisma.StockMovementWhereInput {
  const bas = parseDate(f.bas ?? "");
  const bit = parseDateEnd(f.bit ?? "");
  
  const q = f.q?.trim();
  return {
    ...(f.depo ? { warehouseId: f.depo } : {}),
    ...(f.urun ? { productId: f.urun } : {}),
    ...(f.islem === "FIRE" || f.islem === "HURDA" ? { reason: f.islem } : f.islem ? { kind: f.islem as StockMoveKind } : {}),
    ...(bas || bit ? { createdAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } } : {}),
    ...(q ? { OR: [{ note: { contains: q, mode: "insensitive" } }, { product: { name: { contains: q, mode: "insensitive" } } }, { product: { code: { contains: q, mode: "insensitive" } } }] } : {}),
  };
}
