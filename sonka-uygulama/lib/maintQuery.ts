import "server-only";
import type { MaintenanceCallResult, Prisma } from "@prisma/client";
import { parseDate, dayStart, parseDateEnd } from "./format";
import { db } from "./db";

export type MaintFilter = { durum?: string; bas?: string; bit?: string; ilce?: string; not?: string; plan?: string; q?: string };

export const MAINT_DURUM: Record<string, string> = {
  "": "Açık (tümü)", GECMIS: "Zamanı geçmiş", AY: "1 ay içinde", SONRA: "1 aydan sonra", DONUSEN: "Servise dönüşen", KAPALI: "Kapatılan", TUMU: "Tümü (kapananlar dahil)",
};
export const MAINT_RESULT: Record<string, string> = { ULASILAMADI: "Ulaşılamadı", DUSUNECEK: "Düşünecek / tekrar aranacak", ISTEMIYOR: "İstemiyor", ALACAK: "Alacak" };

export function bounds() {
  const today = dayStart();
  const in30 = new Date(today.getTime() + 31 * 86400000 - 1);
  return { today, in30 };
}

/** Yalnız kendi müşterilerimiz (partner müşterileri hariç) */
export function maintWhere(f: MaintFilter): Prisma.MaintenanceReminderWhereInput {
  const { today, in30 } = bounds();
  const bas = parseDate(f.bas ?? "");
  const bit = parseDateEnd(f.bit ?? "");
  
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
  else if (f.not) and.push({ callNotes: { some: { result: f.not as MaintenanceCallResult } } }); // kaba süzgeç; kesin hali maintWhereExact'te
  if (f.plan === "VAR") and.push({ customer: { tasks: { some: { status: "OPEN", source: "MAINTENANCE" } } } });
  if (f.plan === "YOK") and.push({ customer: { tasks: { none: { status: "OPEN", source: "MAINTENANCE" } } } });
  if (q) and.push({
    OR: [
      { note: { contains: q } },
      { customer: { name: { contains: q } } },
      ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }] : []),
      ...(/^\d+$/.test(q) ? [{ customer: { customerNo: Number(q) } }] : []),
      { address: { district: { contains: q } } },
      { callNotes: { some: { note: { contains: q } } } },
    ],
  });
  return { AND: and };
}

export const maintInclude = {
  address: true,
  customer: { include: { addresses: { where: { isPrimary: true }, take: 1 }, group: { select: { name: true } }, midGroup: { select: { name: true } }, subGroup: { select: { name: true } }, workOrders: { where: { status: { in: ["DONE", "COMPLETED"] } }, orderBy: { doneAt: "desc" }, take: 1, include: { service: true } } } },
  callNotes: { orderBy: { createdAt: "desc" }, take: 1 },
  device: { select: { id: true, label: true } },
  contract: { select: { id: true, contractNo: true } },
} satisfies Prisma.MaintenanceReminderInclude;

/** Müşteri grubu (grup › ara grup › alt grup), listede ve Excel'de aynı yazım */
export const maintGroup = (c: { group: { name: string } | null; midGroup: { name: string } | null; subGroup: { name: string } | null }) =>
  [c.group?.name, c.midGroup?.name, c.subGroup?.name].filter(Boolean).join(" › ");

/**
 * maintWhere + kesin süzgeçler: "Görüşme notu" bu hatırlatmanın SON notunun sonucuna,
 * "Planlı arama" bu hatırlatmaya bağlı açık arama görevine bakar.
 */
export async function maintWhereExact(f: MaintFilter): Promise<Prisma.MaintenanceReminderWhereInput> {
  const and: Prisma.MaintenanceReminderWhereInput[] = [maintWhere({ ...f, not: f.not === "NONE" ? "NONE" : undefined, plan: undefined })];
  if (f.not && f.not !== "NONE" && f.not in MAINT_RESULT) {
    const rows = await db.$queryRaw<{ id: string }[]>`SELECT x.\`reminderId\` AS id FROM (SELECT \`reminderId\`, \`result\` AS r, ROW_NUMBER() OVER (PARTITION BY \`reminderId\` ORDER BY \`createdAt\` DESC) AS rn FROM \`MaintenanceCallNote\`) x WHERE x.rn = 1 AND x.r = ${f.not}`;
    and.push({ id: { in: rows.map((r) => r.id) } });
  }
  if (f.plan === "VAR" || f.plan === "YOK") {
    const rows = await db.$queryRaw<{ id: string }[]>`SELECT DISTINCT \`maintenanceReminderId\` AS id FROM \`Task\` WHERE \`status\` = 'OPEN' AND \`maintenanceReminderId\` IS NOT NULL`;
    const ids = rows.map((r) => r.id);
    and.push(f.plan === "VAR" ? { id: { in: ids } } : { id: { notIn: ids } });
  }
  return { AND: and };
}

export const MAINT_SMS_MAX = 5000;

/** Toplu bakım SMS'inin gideceği kişiler (ekrandaki liste ile gönderilen aynı olsun diye tek yerde). Numara başına bir kayıt.
 *  [MÜŞTERİ 2026-12-25] Yalnız açık hatırlatmalar; kapatılan / servise dönüşen, cep telefonu olmayan ve tekrar eden numara nedeniyle ayrı listelenir. */
export async function maintSmsTargets(f: MaintFilter) {
  const filtered = Object.values(f).some(Boolean);
  const { in30 } = bounds();
  const where = await maintWhereExact(f);
  const rows = await db.maintenanceReminder.findMany({
    where: filtered ? where : { AND: [where, { dueDate: { lte: in30 } }] }, orderBy: { dueDate: "asc" }, take: MAINT_SMS_MAX + 1,
    select: { id: true, dueDate: true, status: true, customer: { select: { id: true, name: true, phone: true } } },
  });
  const seen = new Set<string>();
  const out: typeof rows = [];
  const skipped: { name: string; phone: string; reason: string }[] = [];
  for (const r of rows.slice(0, MAINT_SMS_MAX)) {
    const p = r.customer.phone ?? "";
    if (r.status === "CANCELLED") skipped.push({ name: r.customer.name, phone: p, reason: "bakım kapatılmış" });
    else if (r.status === "CONVERTED") skipped.push({ name: r.customer.name, phone: p, reason: "servise dönüşmüş" });
    else if (r.status !== "OPEN") skipped.push({ name: r.customer.name, phone: p, reason: "açık değil" });
    else if (!p || !/^5\d{9}$/.test(p)) skipped.push({ name: r.customer.name, phone: p, reason: "cep telefonu yok" });
    else if (seen.has(p)) skipped.push({ name: r.customer.name, phone: p, reason: "aynı numara listede var" });
    else { seen.add(p); out.push(r); }
  }
  return { targets: out, skipped, tooMany: rows.length > MAINT_SMS_MAX, filtered };
}
