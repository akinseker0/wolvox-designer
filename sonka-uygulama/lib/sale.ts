import { withYearFloor } from "@/lib/numbering";
import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { mainWarehouseId, numberLock } from "./ledger";

type Tx = Prisma.TransactionClient;

/** Satış no: YYYY + 4 hane sıra */
export async function nextSaleNo(tx: Tx | typeof db): Promise<number> {
  const y = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  await numberLock(tx); // aynı anda iki satışta biri düşmesin
  const rows = await tx.$queryRaw<{ saleNo: number }[]>`SELECT \`saleNo\` FROM \`Sale\` WHERE \`saleNo\` >= ${y * 10000} AND \`saleNo\` < ${(y + 1) * 10000} ORDER BY \`saleNo\` DESC LIMIT 1 FOR UPDATE`;
  const last = rows[0] ? { saleNo: Number(rows[0].saleNo) } : null;
  return withYearFloor(tx, "saleNo", last ? last.saleNo + 1 : y * 10000 + 1, y);
}

/** Satışta stokun düştüğü depo: kullanıcının şubesine bağlı merkez/şube deposu, yoksa ana merkez depo. */
export async function saleWarehouse(userId: string): Promise<{ id: string; name: string } | null> {
  const u = await db.user.findUnique({ where: { id: userId }, select: { branchId: true } });
  if (u?.branchId) {
    const w = await db.warehouse.findFirst({ where: { branchId: u.branchId, isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, orderBy: [{ type: "asc" }, { name: "asc" }], select: { id: true, name: true } });
    if (w) return w;
  }
  const id = await mainWarehouseId(db);
  return id ? db.warehouse.findUnique({ where: { id }, select: { id: true, name: true } }) : null;
}

/** Cihaz kategorisindeki ürün: kategori adında "cihaz" geçiyorsa (canlıda kategori işaretinin adı belgede yok). */
export const isDeviceCategory = (name: string | null | undefined) => !!name && name.toLocaleLowerCase("tr").includes("cihaz");
