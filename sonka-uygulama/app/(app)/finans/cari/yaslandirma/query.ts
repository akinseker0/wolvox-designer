import "server-only";
import { db } from "@/lib/db";
import { openItems, aging } from "@/lib/cari-aging";

export async function agingList(yon?: string | null, tur?: string | null) {
  const side = yon === "borc" ? "borc" : "alacak";
  const where = tur === "musteri" ? { isCustomer: true } : tur === "tedarikci" ? { isSupplier: true } : tur === "personel" ? { isEmployee: true } : {};
  const rows = aging(await openItems(db, { where }), side);
  const names = new Map((await db.customer.findMany({ where: { id: { in: rows.map((r) => r.customerId) } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
  return { rows, side, tur: tur ?? "hepsi", names };
}
