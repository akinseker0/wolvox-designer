import "server-only";
import { db } from "@/lib/db";
import { openItems, ageDays } from "@/lib/cari-aging";

export type VadeQuery = { yon?: string | null; durum?: string | null; gun?: string | null };

/** Vade takibi: açık kalemlerden vadesi geçen ya da önümüzdeki N gün içinde dolanlar. */
export async function vadeList(sp: VadeQuery) {
  const yon = sp.yon === "borc" ? "borc" : "alacak";
  const durum = sp.durum === "yaklasan" ? "yaklasan" : sp.durum === "hepsi" ? "hepsi" : "gecen";
  const gun = Math.min(365, Math.max(1, Number(sp.gun) || 30));
  const now = new Date();
  const items = (await openItems(db)).filter((i) => (yon === "alacak" ? i.open > 0 : i.open < 0)).map((i) => ({ ...i, days: ageDays(i.due, now) }));
  const rows = items
    .filter((i) => (durum === "gecen" ? i.days > 0 : durum === "yaklasan" ? i.days <= 0 && -i.days <= gun : true))
    .sort((a, b) => +a.due - +b.due);
  const names = new Map((await db.customer.findMany({ where: { id: { in: [...new Set(rows.map((r) => r.customerId))] } }, select: { id: true, name: true, phone: true } })).map((c) => [c.id, c]));
  return { rows, yon, durum, gun, names };
}
