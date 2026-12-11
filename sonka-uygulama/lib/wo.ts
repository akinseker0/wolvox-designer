import "server-only";
import type { Prisma, WorkOrderStatus } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { n, parseDate } from "./format";
import { applyStock, vanWarehouseId } from "./ledger";

type Tx = Prisma.TransactionClient;

export const LISTS: Record<string, { title: string; statuses: WorkOrderStatus[] | null }> = {
  tum: { title: "Tüm iş emirleri", statuses: null },
  merkez: { title: "Merkez", statuses: ["CENTER"] },
  atanan: { title: "Atanan", statuses: ["ASSIGNED"] },
  yapilan: { title: "Yapılan", statuses: ["DONE"] },
  tamamlanan: { title: "Tamamlanan", statuses: ["COMPLETED"] },
  ertelenen: { title: "Ertelenen", statuses: ["POSTPONED"] },
  iptal: { title: "İptal", statuses: ["CANCELLED"] },
};
export const OPEN: WorkOrderStatus[] = ["CENTER", "ASSIGNED", "POSTPONED"];

export const staffWhere = (perm: "staff.technician" | "staff.sales"): Prisma.UserWhereInput => ({
  isActive: true,
  role: { permissions: { some: { permission: perm } } },
});
export const technicians = () => db.user.findMany({ where: staffWhere("staff.technician"), select: { id: true, name: true }, orderBy: { name: "asc" } });
export const sellers = () => db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });

/** Görebileceği işler: tümü yetkisi yoksa yalnız kendine atananlar */
export function visibleWhere(u: CurrentUser): Prisma.WorkOrderWhereInput {
  if (can(u, "workorders.viewAll")) return {};
  if (u.partnerId) return { partnerId: u.partnerId };
  return { technicianId: u.id };
}

export function canSee(u: CurrentUser, wo: { technicianId: string | null; partnerId: string | null }) {
  if (can(u, "workorders.viewAll")) return true;
  if (u.partnerId) return wo.partnerId === u.partnerId;
  return can(u, "workorders.own") && wo.technicianId === u.id;
}
/** Teknisyenin kendi açık işi */
export function isOwnOpen(u: CurrentUser, wo: { technicianId: string | null; status: WorkOrderStatus }) {
  return wo.technicianId === u.id && OPEN.includes(wo.status) && can(u, "workorders.own");
}

export type WoFilter = { tarih?: string; bas?: string; bit?: string; ilce?: string; grup?: string; atanan?: string; hizmet?: string; q?: string };

export function filterWhere(f: WoFilter): Prisma.WorkOrderWhereInput {
  const and: Prisma.WorkOrderWhereInput[] = [];
  const from = parseDate(f.bas), to = parseDate(f.bit);
  const field = f.tarih === "plan" ? "scheduledAt" : f.tarih === "kayit" ? "createdAt" : null;
  if (field && (from || to)) and.push({ [field]: { ...(from ? { gte: from } : {}), ...(to ? { lt: new Date(to.getTime() + 86400000) } : {}) } });
  if (f.ilce) and.push({ address: { district: f.ilce } });
  if (f.grup === "SELF") and.push({ partnerId: null });
  else if (f.grup) and.push({ partnerId: f.grup });
  if (f.atanan === "NONE") and.push({ technicianId: null });
  else if (f.atanan) and.push({ technicianId: f.atanan });
  if (f.hizmet) and.push({ serviceId: f.hizmet });
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const or: Prisma.WorkOrderWhereInput[] = [
      { customer: { name: { contains: q, mode: "insensitive" } } },
      { service: { name: { contains: q, mode: "insensitive" } } },
      { description: { contains: q, mode: "insensitive" } },
    ];
    if (digits.length >= 3) or.push({ customer: { phone: { contains: digits.replace(/^0/, "") } } });
    if (/^\d{5,8}$/.test(digits)) or.push({ orderNo: Number(digits) });
    and.push({ OR: or });
  }
  return and.length ? { AND: and } : {};
}

/**
 * Bir ürün kaleminin stok etkisini istenen duruma getirir: ürün, işin teknisyeninin araç deposundan düşer.
 * Teknisyen değişince eskisine geri döner, yenisinden düşer; kalem silinince/iptal edilince geri döner.
 */
export async function syncItemStock(tx: Tx, itemId: string, userId: string | null, opts: { remove?: boolean } = {}) {
  const item = await tx.workOrderItem.findUnique({ where: { id: itemId }, include: { workOrder: { select: { id: true, technicianId: true, status: true, orderNo: true } } } });
  if (!item || item.kind !== "PRODUCT" || !item.catalogId || item.fromSale) return;
  const moves = await tx.stockMovement.groupBy({ by: ["warehouseId"], where: { refType: "WorkOrderItem", refId: itemId }, _sum: { quantity: true } });
  const current = new Map(moves.map((m) => [m.warehouseId, n(m._sum.quantity)]));
  const wanted = new Map<string, number>();
  const active = !opts.remove && item.workOrder.status !== "CANCELLED" && item.result !== "CANCELLED";
  const van = active ? await vanWarehouseId(tx, item.workOrder.technicianId) : null;
  if (van) wanted.set(van, -n(item.quantity));
  for (const wh of new Set([...current.keys(), ...wanted.keys()])) {
    const delta = (wanted.get(wh) ?? 0) - (current.get(wh) ?? 0);
    if (Math.abs(delta) > 0.0001) {
      await applyStock(tx, {
        productId: item.catalogId, warehouseId: wh, quantity: delta, kind: delta < 0 ? "OUT" : "IN",
        refType: "WorkOrderItem", refId: itemId, note: `İş emri #${item.workOrder.orderNo} · ${item.name}`, userId,
      });
    }
  }
}

export async function syncAllItems(tx: Tx, workOrderId: string, userId: string | null) {
  const items = await tx.workOrderItem.findMany({ where: { workOrderId, kind: "PRODUCT" }, select: { id: true } });
  for (const i of items) await syncItemStock(tx, i.id, userId);
}

export const EVENT: Record<string, string> = {
  CREATED: "Oluşturma", ASSIGNED: "Teknisyen atandı", CENTER: "Merkeze alındı", POSTPONED: "Ertelendi", CANCELLED: "İptal",
  DONE: "İş yapıldı", COMPLETED: "Tamamlandı", REOPENED: "Yeniden açıldı", EDITED: "Düzenlendi", CORRECTION: "Düzeltme",
  PAYMENT: "Tahsilat", EARNING_FIXED: "Hakediş düzeltildi", EARNING_REMOVED: "Hakediş silindi", RESCHEDULED: "Plan değişti",
  PHOTO: "Fotoğraf", INVOICE: "Fatura", LOCATION: "Konum kaydedildi", PARTNER_COLLECTED: "Partner tahsil etti", ITEM: "Kalem",
};

/** İş emrine adresin o anki kopyası (adres sonradan değişse de iş emrinde eski hali kalır) */
export function snapshotOf(a: Record<string, unknown> | null) {
  if (!a) return undefined;
  const { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } = a;
  return { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } as Prisma.InputJsonValue;
}
