import "server-only";
import { FEATURES } from "./features";
// [MÜŞTERİ 10a.3, 10b.22] Garantisi biten / bitecek cihazlar ve değişimi yaklaşan filtreler raporu (ekran ve Excel ortak).
import { db } from "./db";
import { dayStart } from "./format";

export type DevRepFilter = { tur: "garanti" | "filtre"; gun: number; gecmis: boolean };

export function readDevRep(sp: Record<string, string | undefined>): DevRepFilter {
  const g = Number(sp.gun);
  return { tur: sp.tur === "filtre" || !FEATURES.cihazGaranti ? "filtre" : "garanti", gun: Number.isInteger(g) && g >= 0 && g <= 730 ? g : 30, gecmis: sp.gecmis === "1" };
}

const today = () => dayStart();
const plus = (days: number) => new Date(+today() + (days + 1) * 86400000 - 1);

export async function warrantyRows(f: DevRepFilter) {
  return db.customerDevice.findMany({
    where: { active: true, customer: { deletedAt: null }, warrantyEnd: { ...(f.gecmis ? {} : { gte: today() }), lte: plus(f.gun) } },
    orderBy: { warrantyEnd: "asc" }, take: 2000,
    include: { customer: { select: { id: true, name: true, phone: true } } },
  });
}

export async function filterRows(f: DevRepFilter) {
  return db.deviceComponent.findMany({
    where: { active: true, nextDueAt: { ...(f.gecmis ? {} : { gte: today() }), lte: plus(f.gun) }, device: { active: true, customer: { deletedAt: null } } },
    orderBy: { nextDueAt: "asc" }, take: 2000,
    include: { device: { select: { id: true, label: true, serialNo: true, customer: { select: { id: true, name: true, phone: true } } } } },
  });
}
