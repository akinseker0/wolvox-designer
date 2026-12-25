"use server";
// [MÜŞTERİ 10b.23] Bakım sözleşmeleri (Wolvox SERVIS_SOZLESME): bedel cariye borç yazılır, periyoda göre bakım hatırlatması ve bakım işi açılır.
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { addMonths, dayStart, isoDate, num, optStr, parseDate, str, tl } from "@/lib/format";
import { serviceTime } from "@/lib/service-time";
import { syncCari } from "@/lib/cari-core";
import { takeDocNo } from "@/lib/doc-counter";
import { nextOrderNo, woEvent } from "@/lib/ledger";
import { EVENT, mustStaff, snapshotOf } from "@/lib/wo";
import { CONTRACT_STATUS } from "@/lib/service-core";
import { FEATURES } from "@/lib/features";

type Tx = Prisma.TransactionClient;
const page = (id: string) => `/periyodik-bakim/sozlesmeler/${id}`;

async function readContract(tx: Tx, fd: FormData, customerId: string) {
  const startDate = parseDate(str(fd, "startDate"));
  if (!startDate) throw new UserError("Başlangıç tarihini girin");
  const endRaw = str(fd, "endDate");
  const endDate = parseDate(endRaw);
  if (endRaw && !endDate) throw new UserError("Bitiş tarihi okunamadı");
  if (endDate && endDate <= startDate) throw new UserError("Bitiş tarihi başlangıçtan sonra olmalı");
  const periodMonths = num(fd, "periodMonths");
  if (!Number.isInteger(periodMonths) || periodMonths < 1 || periodMonths > 60) throw new UserError("Bakım periyodu 1 ile 60 ay arasında tam sayı olmalı");
  const amount = num(fd, "amount");
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) throw new UserError("Sözleşme bedeli geçersiz");
  const addressId = optStr(fd, "addressId");
  if (addressId && !(await tx.customerAddress.count({ where: { id: addressId, customerId, deletedAt: null } }))) throw new UserError("Seçilen adres bu müşteriye ait değil");
  const serviceId = optStr(fd, "serviceId");
  if (serviceId && !(await tx.service.count({ where: { id: serviceId } }))) throw new UserError("Hizmet bulunamadı");
  const responsibleRaw = optStr(fd, "responsibleId");
  const responsibleId = responsibleRaw && (await tx.user.count({ where: { id: responsibleRaw, isActive: true } })) ? responsibleRaw : null;
  if (responsibleRaw && !responsibleId) throw new UserError("Sorumlu personel bulunamadı");
  const techRaw = optStr(fd, "technicianId");
  const technicianId = techRaw ? await mustStaff(tx, techRaw, "technician") : null;
  const firstRaw = str(fd, "nextDueAt");
  const first = parseDate(firstRaw);
  if (firstRaw && !first) throw new UserError("İlk bakım tarihi okunamadı");
  const deviceIds = [...new Set(fd.getAll("deviceId").map(String).filter(Boolean))];
  if (deviceIds.length && (await tx.customerDevice.count({ where: { id: { in: deviceIds }, customerId } })) !== deviceIds.length) throw new UserError("Seçilen cihazlardan biri bu müşteriye ait değil");
  return {
    data: { title: optStr(fd, "title"), startDate, endDate, periodMonths, amount, addressId, serviceId, responsibleId, technicianId, note: optStr(fd, "note") },
    first, deviceIds,
  };
}

/** Sözleşmenin tek açık hatırlatması: gelecek bakım tarihinde (Periyodik bakım listesinde görünür). */
async function syncContractReminder(tx: Tx, id: string) {
  const k = await tx.maintenanceContract.findUniqueOrThrow({ where: { id }, include: { devices: { select: { deviceId: true }, take: 1 } } });
  const open = await tx.maintenanceReminder.findFirst({ where: { contractId: id, status: "OPEN" } });
  if (k.status !== "AKTIF" || !k.nextDueAt) {
    if (open) await tx.maintenanceReminder.update({ where: { id: open.id }, data: { status: "CANCELLED", closeReason: `Sözleşme ${CONTRACT_STATUS[k.status] ?? k.status}` } });
    return;
  }
  if (open) {
    if (+open.dueDate !== +k.nextDueAt) await tx.maintenanceReminder.update({ where: { id: open.id }, data: { dueDate: k.nextDueAt } });
  } else {
    await tx.maintenanceReminder.create({ data: { customerId: k.customerId, addressId: k.addressId, dueDate: k.nextDueAt, contractId: id, deviceId: k.devices[0]?.deviceId ?? null, note: "Bakım sözleşmesi" } });
  }
}

export async function createContract(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const customerId = str(fd, "customerId");
  return attempt(async () => {
    const c = await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, select: { id: true, name: true } });
    if (!c) throw new UserError("Müşteri seçin");
    const k = await db.$transaction(async (tx) => {
      const r = await readContract(tx, fd, customerId);
      const contractNo = await takeDocNo(tx, "BAKIM_SOZLESME", { taken: async (no) => !!(await tx.maintenanceContract.findUnique({ where: { contractNo: no }, select: { id: true } })) });
      if (!contractNo) throw new UserError("Bakım sözleşmesi numara sayacı bulunamadı (Ayarlar > Belge numaraları)");
      const nextDueAt = r.first ?? addMonths(r.data.startDate, r.data.periodMonths);
      const k = await tx.maintenanceContract.create({
        data: { ...r.data, contractNo, customerId, createdById: me.id, nextDueAt: r.data.endDate && nextDueAt > r.data.endDate ? null : nextDueAt, devices: { create: r.deviceIds.map((deviceId) => ({ deviceId })) } },
      });
      await syncCari(tx, "MaintenanceContract", k.id);
      await syncContractReminder(tx, k.id);
      return k;
    });
    await audit(me, "CREATE", "MaintenanceContract", { entityId: k.id, label: `${k.contractNo} · ${c.name} · ${tl(k.amount)}`, customerId });
    return done(`Sözleşme ${k.contractNo} oluşturuldu`, page(k.id));
  });
}

export async function updateContract(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const id = str(fd, "id");
  return attempt(async () => {
    const before = await db.maintenanceContract.findUnique({ where: { id } });
    if (!before) throw new UserError("Sözleşme bulunamadı");
    if (before.status === "IPTAL") throw new UserError("İptal edilmiş sözleşme değiştirilemez");
    await db.$transaction(async (tx) => {
      const r = await readContract(tx, fd, before.customerId);
      const nextDueAt = r.first ?? before.nextDueAt;
      await tx.maintenanceContract.update({ where: { id }, data: { ...r.data, nextDueAt: nextDueAt && r.data.endDate && nextDueAt > r.data.endDate ? null : nextDueAt } });
      await tx.maintenanceContractDevice.deleteMany({ where: { contractId: id, deviceId: { notIn: r.deviceIds } } });
      for (const deviceId of r.deviceIds) await tx.maintenanceContractDevice.upsert({ where: { contractId_deviceId: { contractId: id, deviceId } }, create: { contractId: id, deviceId }, update: {} });
      await syncCari(tx, "MaintenanceContract", id);
      await syncContractReminder(tx, id);
    });
    await audit(me, "UPDATE", "MaintenanceContract", { entityId: id, label: before.contractNo, customerId: before.customerId });
    return done("Sözleşme kaydedildi", page(id));
  });
}

/** Askıya al / sürdür / bitti / iptal. İptal cari borcunu kaldırır; bitti borcu bırakır. */
export async function setContractStatus(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (!(status in CONTRACT_STATUS)) return fail("Geçersiz durum");
  const k = await db.maintenanceContract.findUnique({ where: { id } });
  if (!k) return fail("Sözleşme bulunamadı");
  if (k.status === "IPTAL") return fail("İptal edilmiş sözleşmenin durumu değişmez");
  if (k.status === status) return done();
  const reason = optStr(fd, "reason");
  if (status === "IPTAL" && !reason) return fail("İptal sebebi yazın");
  await db.$transaction(async (tx) => {
    await tx.maintenanceContract.update({ where: { id }, data: { status, ...(status === "IPTAL" ? { cancelReason: reason } : {}), ...(status === "AKTIF" && !k.nextDueAt ? { nextDueAt: addMonths(new Date(), k.periodMonths) } : {}) } });
    await syncCari(tx, "MaintenanceContract", id);
    await syncContractReminder(tx, id);
  });
  await audit(me, "UPDATE", "MaintenanceContract", { entityId: id, label: `${k.contractNo} · ${CONTRACT_STATUS[status]}${reason ? ` · ${reason}` : ""}`, customerId: k.customerId, changes: [{ field: "status", before: k.status, after: status }] });
  return done(`Sözleşme ${CONTRACT_STATUS[status].toLocaleLowerCase("tr")}`, page(id));
}

/** Sözleşmeden bakım işi açar: hizmet, teknisyen, adres ve ilk cihaz sözleşmeden gelir; iş bitince sonraki bakım tarihi ilerler. */
export async function createContractWorkOrder(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const id = str(fd, "id");
  return attempt(async () => {
    const wo = await db.$transaction(async (tx) => {
      const k = await tx.maintenanceContract.findUnique({ where: { id }, include: { customer: { select: { partnerId: true, deletedAt: true, addresses: { where: { deletedAt: null, isPrimary: true }, take: 1 } } }, devices: { select: { deviceId: true }, take: 1 } } });
      if (!k || k.customer.deletedAt) throw new UserError("Sözleşme bulunamadı");
      if (k.status !== "AKTIF") throw new UserError("Yalnız aktif sözleşmeden servis açılır");
      if (await tx.workOrder.count({ where: { maintenanceContractId: id, status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } } })) throw new UserError("Bu sözleşmenin açık bir bakım servisi zaten var");
      const serviceId = k.serviceId ?? (await tx.service.findFirst({ where: { active: true, maintenanceMonths: { not: null } }, orderBy: { name: "asc" }, select: { id: true } }))?.id ?? (await tx.service.findFirst({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true } }))?.id;
      if (!serviceId) throw new UserError("Sözleşmeye bakım hizmeti seçin");
      const addressId = k.addressId ?? k.customer.addresses[0]?.id ?? null;
      const address = addressId ? await tx.customerAddress.findUnique({ where: { id: addressId } }) : null;
      const scheduledAt = parseDate(str(fd, "scheduledAt")) ?? (k.nextDueAt && k.nextDueAt > new Date() ? k.nextDueAt : dayStart());
      const w = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId: k.customerId, partnerId: FEATURES.partner ? k.customer.partnerId : null, addressId, addressSnapshot: snapshotOf(address as never),
          customerDeviceId: k.devices[0]?.deviceId ?? null, serviceId, technicianId: k.technicianId, createdById: me.id,
          status: k.technicianId ? "ASSIGNED" : "CENTER", scheduledAt, appointmentAt: serviceTime(fd, scheduledAt) ?? null, requestType: "BAKIM", maintenanceContractId: k.id,
          description: `Bakım sözleşmesi ${k.contractNo}${k.title ? ` · ${k.title}` : ""}`,
        },
      });
      await woEvent(tx, w.id, me.id, EVENT.CREATED, `Sözleşme ${k.contractNo} bakımı · plan ${isoDate(scheduledAt)}`);
      return w;
    });
    await audit(me, "CREATE", "WorkOrder", { entityId: wo.id, label: `Servis #${wo.orderNo} · sözleşme bakımı`, customerId: wo.customerId });
    return done(`Bakım servisi #${wo.orderNo} açıldı`, `/is-emirleri/${wo.id}`);
  });
}

export async function deleteContract(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const id = str(fd, "id");
  const k = await db.maintenanceContract.findUnique({ where: { id }, include: { _count: { select: { workOrders: true } } } });
  if (!k) return fail("Sözleşme bulunamadı");
  if (k._count.workOrders) return fail("Sözleşmeden servis açılmış; silmek yerine iptal edin");
  await db.$transaction(async (tx) => {
    await tx.maintenanceReminder.updateMany({ where: { contractId: id, status: "OPEN" }, data: { status: "CANCELLED", closeReason: "Sözleşme silindi" } });
    await tx.maintenanceContract.delete({ where: { id } });
    await syncCari(tx, "MaintenanceContract", id);
  });
  await audit(me, "DELETE", "MaintenanceContract", { entityId: id, label: k.contractNo, customerId: k.customerId });
  return done("Sözleşme silindi", "/periyodik-bakim/sozlesmeler");
}
