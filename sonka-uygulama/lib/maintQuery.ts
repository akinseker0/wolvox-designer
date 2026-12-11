import "server-only";
import type { MaintenanceCallResult, Prisma } from "@prisma/client";
import { parseDate } from "./format";

export type MaintFilter = { durum?: string; bas?: string; bit?: string; ilce?: string; not?: string; plan?: string; q?: string };

export const MAINT_DURUM: Record<string, string> = {
  "": "Açık (tümü)", GECMIS: "Zamanı geçmiş", AY: "1 ay içinde", SONRA: "1 aydan sonra", DONUSEN: "İş emrine dönüşen", KAPALI: "Kapatılan", TUMU: "Tümü (kapananlar dahil)",
};
export const MAINT_RESULT: Record<string, string> = { ULASILAMADI: "Ulaşılamadı", DUSUNECEK: "Düşünecek / tekrar aranacak", ISTEMIYOR: "İstemiyor", ALACAK: "Alacak" };

export function bounds() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const in30 = new Date(today.getTime() + 31 * 86400000 - 1);
  return { today, in30 };
}

/** Yalnız kendi müşterilerimiz (partner müşterileri hariç) */
export function maintWhere(f: MaintFilter): Prisma.MaintenanceReminderWhereInput {
  const { today, in30 } = bounds();
  const bas = parseDate(f.bas ?? "");
  const bit = parseDate(f.bit ?? "");
  if (bit) bit.setHours(23, 59, 59, 999);
  const q = f.q?.trim();
  const digits = q?.replace(/\D/g, "").replace(/^0/, "") ?? "";
  const status: Prisma.MaintenanceReminderWhereInput =
    f.durum === "GECMIS" ? { status: "OPEN", dueDate: { lt: today } }
    : f.durum === "AY" ? { status: "OPEN", dueDate: { gte: today, lte: in30 } }
    : f.durum === "SONRA" ? { status: "OPEN", dueDate: { gt: in30 } }
    : f.durum === "DONUSEN" ? { status: "CONVERTED" }
    : f.durum === "KAPALI" ? { status: "CANCELLED" }
    : f.durum === "TUMU" ? {}
    : { status: "OPEN" };
  const and: Prisma.MaintenanceReminderWhereInput[] = [status, { customer: { deletedAt: null, partnerId: null } }];
  if (bas || bit) and.push({ dueDate: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } });
  if (f.ilce) and.push({ OR: [{ address: { district: f.ilce } }, { addressId: null, customer: { addresses: { some: { isPrimary: true, district: f.ilce } } } }] });
  if (f.not === "NONE") and.push({ callNotes: { none: {} } });
  else if (f.not) and.push({ callNotes: { some: { result: f.not as MaintenanceCallResult } } });
  if (f.plan === "VAR") and.push({ customer: { tasks: { some: { status: "OPEN", source: "MAINTENANCE" } } } });
  if (f.plan === "YOK") and.push({ customer: { tasks: { none: { status: "OPEN", source: "MAINTENANCE" } } } });
  if (q) and.push({
    OR: [
      { note: { contains: q, mode: "insensitive" } },
      { customer: { name: { contains: q, mode: "insensitive" } } },
      ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }] : []),
      ...(/^\d+$/.test(q) ? [{ customer: { customerNo: Number(q) } }] : []),
      { address: { district: { contains: q, mode: "insensitive" } } },
      { callNotes: { some: { note: { contains: q, mode: "insensitive" } } } },
    ],
  });
  return { AND: and };
}

export const maintInclude = {
  address: true,
  customer: { include: { addresses: { where: { isPrimary: true }, take: 1 }, workOrders: { where: { status: { in: ["DONE", "COMPLETED"] } }, orderBy: { doneAt: "desc" }, take: 1, include: { service: true } } } },
  callNotes: { orderBy: { createdAt: "desc" }, take: 1 },
} satisfies Prisma.MaintenanceReminderInclude;
