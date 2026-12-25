"use server";
import { syncCari } from "@/lib/cari-core";
import { withFloor } from "@/lib/numbering";
import { geocodeLater } from "@/lib/geocode";
import { notifyAssigned, notifyCollector } from "@/lib/push";
// Servis işlemleri (02-is-emirleri.md, 03-teknisyen-saha.md, 23-arayuz-kodu-bulgulari.md: wo-detail, wo-items, wo-assign)
import { redirect } from "next/navigation";
import type { InvoiceFlag, PaymentMethod, PhotoType, Prisma, WoPriority, WorkOrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { assertQty } from "@/lib/units";
import { can, requirePerm, requireUser, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { addMonths, d, isoDate, n, normPhone, num, optNum, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove, centerCashboxId, nextOrderNo, partnerCashboxId, paymentTarget, recalcWorkOrder, techCashboxId, woEvent, woPaid } from "@/lib/ledger";
import { addSaleItems, scheduleMaintenance, undoMaintenance, canSee, EVENT, isOwnOpen, isStaff, mustStaff, OPEN, snapshotOf, syncAllItems, syncItemStock, checkItemSerials } from "@/lib/wo";
import { readAddress } from "@/components/address";
import { removeUpload, saveUpload } from "@/lib/upload";
import { finishWork } from "@/lib/finishWork";
import { issuedInvoiceFor } from "@/lib/invoice";
import { FEATURES } from "@/lib/features";
import { applyPartnerCollected } from "@/lib/partnerCollect";
import { costTypeOf, inWarranty, PRIORITY, REQUEST_TYPE } from "@/lib/service-core";
import { getSetting } from "@/lib/settings";
import { signatureFile } from "@/lib/signature";
import { actionAt } from "@/lib/actionTime";
import { moveTime, serviceTime } from "@/lib/service-time";

type Tx = Prisma.TransactionClient;
const PHOTO_TYPES = ["INSTALL", "MOUNT", "FILTER", "OTHER", "BEFORE", "AFTER"];

async function loadWo(id: string) {
  const wo = await db.workOrder.findUnique({ where: { id }, include: { service: true, customer: true } });
  if (!wo) throw new UserError("Servis bulunamadı");
  return wo;
}

async function guardSee(me: CurrentUser, id: string) {
  const wo = await loadWo(id);
  if (!canSee(me, wo)) throw new UserError("Bu servisi görme yetkiniz yok");
  return wo;
}

/** "Yeni adres gir" seçildiyse müşteriye adres ekler, adres id'sini döner */
async function resolveAddress(tx: Tx, fd: FormData, customerId: string, field: string, prefix: string): Promise<string | null> {
  const v = str(fd, field);
  if (v === "NEW") {
    const a = readAddress(fd, prefix);
    if (!a.city || !a.district) throw new UserError("Yeni adres için il ve ilçe zorunlu");
    const created = await tx.customerAddress.create({ data: { ...a, customerId, label: optStr(fd, prefix + "label") ?? (prefix ? "Yeni montaj adresi" : "Ek adres") } });
    setTimeout(() => geocodeLater([created.id]), 2000); // işlem kaydedildikten sonra
    return created.id;
  }
  if (!v) return null;
  const a = await tx.customerAddress.findFirst({ where: { id: v, customerId } });
  if (!a) throw new UserError("Adres bu müşteriye ait değil");
  return a.id;
}

// ───────────────────────── Oluşturma / düzenleme ─────────────────────────

export async function createWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.create");
  const customerId = str(fd, "customerId");
  const serviceId = str(fd, "serviceId");
  const scheduledAt = apptDay(fd) ?? parseDate(str(fd, "scheduledAt"));
  if (!customerId) return fail("Müşteri seçin");
  if (!serviceId) return fail("Hizmet seçin");
  if (!scheduledAt) return fail("Planlanan tarihi seçin");
  let assignedTo: string | null = null;
  const id = await attempt(async () => {
    return db.$transaction(async (tx) => {
      const customer = await tx.customer.findUniqueOrThrow({ where: { id: customerId } });
      const service = await tx.service.findUniqueOrThrow({ where: { id: serviceId } });
      const addressId = await resolveAddress(tx, fd, customerId, "addressId", "");
      const targetAddressId = service.needsTargetAddress ? await resolveAddress(tx, fd, customerId, "targetAddressId", "t_") : null;
      if (service.needsTargetAddress && !targetAddressId) throw new UserError("Nakil / devir için yeni montaj adresini seçin");
      const address = addressId ? await tx.customerAddress.findUnique({ where: { id: addressId } }) : null;
      const technicianId = optStr(fd, "technicianId");
      if (technicianId && !can(me, "workorders.assign")) throw new UserError("Personel atama yetkiniz yok");
      if (technicianId) await mustStaff(tx, technicianId, "technician");
      const sellerRaw = str(fd, "sellerId");
      const sellerId = sellerRaw === "NONE" ? null : sellerRaw ? await mustStaff(tx, sellerRaw, "sales") : (await isStaff(tx, me.id, "sales")) ? me.id : null;
      const deviceId = optStr(fd, "customerDeviceId");
      // Bağlı kayıtlar bu müşterinin olmalı (başka müşterinin satış kalemleri kopyalanmasın, başkasının bakımı kapanmasın)
      await mustBelong(tx, customerId, { deviceId, saleId: optStr(fd, "saleId"), rentalId: optStr(fd, "rentalId"), reminderId: optStr(fd, "reminderId") });
      const extra = await readServiceFields(tx, fd, customerId, deviceId, true, scheduledAt);
      // [MÜŞTERİ 2026-12-25] projeye bağlı servis: yalnız bu müşterinin devam eden projesi
      const projectId = optStr(fd, "projectId");
      if (projectId) {
        const pr = await tx.project.findUnique({ where: { id: projectId }, select: { customerId: true, status: true } });
        if (!pr || pr.customerId !== customerId) throw new UserError("Seçilen proje bu müşterinin değil");
        if (pr.status !== "DEVAM") throw new UserError("Proje devam etmiyor; servis bağlanamaz");
      }
      const projectMode = projectId ? (str(fd, "projectMode") === "UCRETLI" ? "UCRETLI" : "DAHIL") : null;
      const wo = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId, partnerId: FEATURES.partner ? customer.partnerId : null, addressId, addressSnapshot: snapshotOf(address as never),
          targetAddressId, customerDeviceId: deviceId, serviceId, technicianId, sellerId,
          createdById: me.id, status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt, description: optStr(fd, "description"),
          saleId: optStr(fd, "saleId"), rentalId: optStr(fd, "rentalId"), reminderId: optStr(fd, "reminderId"),
          projectId, projectMode,
          ...extra,
          createdAt: actionAt(),
        },
      });
      // Hizmetin varsayılan fiyatı ilk kalem olarak gelir (tahmin: Sonka'da kalemleri teknisyen ekliyor; fiyatlı hizmet kolaylık için eklenir)
      if (service.defaultPrice && n(service.defaultPrice) > 0 && fd.get("addServiceItem") === "on") {
        await tx.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: service.id, name: service.name, quantity: 1, unitPrice: service.defaultPrice, costType: costTypeOf("SERVICE", service.kind) } });
        await recalcWorkOrder(tx, wo.id);
      }
      if (wo.saleId) await addSaleItems(tx, wo.id, wo.saleId);
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, optStr(fd, "description"));
      if (technicianId) {
        const t = await tx.user.findUnique({ where: { id: technicianId }, select: { name: true } });
        await woEvent(tx, wo.id, me.id, EVENT.ASSIGNED, t?.name);
        assignedTo = technicianId;
      }
      const reminderId = optStr(fd, "reminderId");
      if (reminderId) await tx.maintenanceReminder.update({ where: { id: reminderId }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
      return wo.id;
    });
  });
  await audit(me, "CREATE", "WorkOrder", { entityId: id, customerId });
  notifyAssigned(assignedTo, [id], me.id);
  return done("Servis oluşturuldu", `/is-emirleri/${id}`);
}

/**
 * [MÜŞTERİ 10b.4-7, 10b.13, 10b.20] Talep türü, öncelik, saatli randevu, bakım sözleşmesi ve garanti alanları.
 * Randevu bitişi yalnız saat olarak girilir, randevu gününe eklenir. Garanti kutusu formda yoksa dokunulmaz;
 * yeni işte cihazın garantisi sürüyorsa kendiliğinden işaretlenir.
 */
/** Saatli randevu girildiyse planlanan gün randevunun günüdür (liste ve takvim aynı günü göstersin). */
const apptDay = (fd: FormData) => { const v = str(fd, "appointmentAt"); return /^\d{4}-\d{2}-\d{2}T/.test(v) ? parseDate(v.slice(0, 10)) : null; };

async function readServiceFields(tx: Tx, fd: FormData, customerId: string, deviceId: string | null, isNew: boolean, day: Date) {
  const requestType = str(fd, "requestType");
  const priority = str(fd, "priority");
  // [MÜŞTERİ 2026-12-25] saat planlanan tarihin yanında ve zorunlu (scheduledTime); eski formlar appointmentAt gönderir
  const timed = serviceTime(fd, day);
  const appointmentAt = timed !== undefined ? timed : parseDate(str(fd, "appointmentAt"));
  if (timed === undefined && str(fd, "appointmentAt") && !appointmentAt) throw new UserError("Randevu tarihi okunamadı");
  const endRaw = str(fd, "appointmentEnd");
  let appointmentEnd: Date | null = null;
  if (endRaw) {
    if (!appointmentAt) throw new UserError("Bitiş saati için önce saati girin");
    if (!/^\d{2}:\d{2}$/.test(endRaw)) throw new UserError("Randevu bitiş saati okunamadı");
    appointmentEnd = parseDate(`${isoDate(appointmentAt)}T${endRaw}`);
    if (appointmentEnd && appointmentEnd <= appointmentAt) throw new UserError("Bitiş saati başlangıç saatinden sonra olmalı");
  }
  const contractId = optStr(fd, "maintenanceContractId");
  if (contractId && !(await tx.maintenanceContract.count({ where: { id: contractId, customerId } }))) throw new UserError("Seçilen bakım sözleşmesi bu müşteriye ait değil");
  const data: { requestType: string; priority: WoPriority; appointmentAt: Date | null; appointmentEnd: Date | null; maintenanceContractId: string | null; underWarranty?: boolean } = {
    requestType: requestType in REQUEST_TYPE ? requestType : "TALEP",
    priority: (priority in PRIORITY ? priority : "NORMAL") as WoPriority,
    appointmentAt, appointmentEnd, maintenanceContractId: contractId,
  };
  if (FEATURES.cihazGaranti && fd.has("warrantyField")) {
    let w = fd.get("underWarranty") === "on";
    if (isNew && !w && deviceId) w = inWarranty((await tx.customerDevice.findUnique({ where: { id: deviceId }, select: { warrantyEnd: true } }))?.warrantyEnd);
    data.underWarranty = w;
  }
  return data;
}

/** Formdan gelen cihaz / satış / kiralama / bakım kaydı gerçekten bu müşterinin mi. */
async function mustBelong(tx: Prisma.TransactionClient, customerId: string, r: { deviceId?: string | null; saleId?: string | null; rentalId?: string | null; reminderId?: string | null }) {
  const bad = (await Promise.all([
    r.deviceId ? tx.customerDevice.count({ where: { id: r.deviceId, customerId } }) : 1,
    r.saleId ? tx.sale.count({ where: { id: r.saleId, customerId } }) : 1,
    r.rentalId ? tx.rentalContract.count({ where: { id: r.rentalId, customerId } }) : 1,
    r.reminderId ? tx.maintenanceReminder.count({ where: { id: r.reminderId, customerId } }) : 1,
  ])).some((n) => n === 0);
  if (bad) throw new UserError("Seçilen cihaz, satış, kiralama ya da bakım kaydı bu müşteriye ait değil");
}

export async function updateWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  let assignedTo: string | null = null;
  await attempt(async () => {
    const wo = await loadWo(id);
    const closed = wo.status === "DONE" || wo.status === "COMPLETED";
    const reason = str(fd, "reason").trim();
    if (reason.length < 3) throw new UserError("Düzenleme sebebini yazın");
    const scheduledAt = apptDay(fd) ?? parseDate(str(fd, "scheduledAt"));
    if (!scheduledAt) throw new UserError("Planlanan tarihi seçin");
    // [MÜŞTERİ 2026-12-25] Düzenle'de proje ve "Proje bedeline dahil / Ayrıca ücretli" değişebilir (Servis aç ile aynı kurallar)
    const proj = await readProjectChange(fd, wo);
    await db.$transaction(async (tx) => {
      const addressId = (await resolveAddress(tx, fd, wo.customerId, "addressId", "")) ?? wo.addressId;
      const address = addressId ? await tx.customerAddress.findUnique({ where: { id: addressId } }) : null;
      const sellerRaw = str(fd, "sellerId");
      const sellerId = sellerRaw === "NONE" || !sellerRaw ? null : sellerRaw === wo.sellerId ? sellerRaw : await mustStaff(tx, sellerRaw, "sales");
      const serviceId = str(fd, "serviceId") || wo.serviceId;
      const service = serviceId === wo.serviceId ? wo.service : await tx.service.findUnique({ where: { id: serviceId } });
      if (!service) throw new UserError("Hizmet bulunamadı");
      let targetAddressId: string | null = null;
      if (service.needsTargetAddress) {
        targetAddressId = fd.has("targetAddressId") ? await resolveAddress(tx, fd, wo.customerId, "targetAddressId", "t_") : wo.targetAddressId;
        if (!targetAddressId && !closed) throw new UserError("Nakil / devir için yeni montaj adresini seçin");
        if (targetAddressId && targetAddressId === addressId) throw new UserError("Yeni montaj adresi gidilecek adresle aynı olamaz");
      }
      await mustBelong(tx, wo.customerId, { deviceId: optStr(fd, "customerDeviceId") });
      const extra = fd.has("priority") ? await readServiceFields(tx, fd, wo.customerId, optStr(fd, "customerDeviceId"), false, scheduledAt) : {};
      const data: Prisma.WorkOrderUncheckedUpdateInput = {
        ...extra,
        addressId, addressSnapshot: snapshotOf(address as never), customerDeviceId: optStr(fd, "customerDeviceId"),
        serviceId, targetAddressId: closed ? wo.targetAddressId : targetAddressId, sellerId,
        scheduledAt, description: optStr(fd, "description"), notes: optStr(fd, "notes"),
      };
      const techRaw = str(fd, "technicianId");
      let techChanged = false;
      if (!closed && fd.has("technicianId") && can(me, "workorders.assign")) {
        const technicianId = techRaw || null;
        if (technicianId && technicianId !== wo.technicianId) await mustStaff(tx, technicianId, "technician");
        if (technicianId !== wo.technicianId) {
          techChanged = true;
          data.technicianId = technicianId;
          if (wo.status === "CENTER" || wo.status === "ASSIGNED") data.status = technicianId ? "ASSIGNED" : "CENTER";
        }
      }
      await tx.workOrder.update({ where: { id }, data });
      if (proj) await applyProjectChange(tx, wo, proj, me.id);
      if (techChanged) {
        await syncAllItems(tx, id, me.id);
        const t = techRaw ? await tx.user.findUnique({ where: { id: techRaw }, select: { name: true } }) : null;
        await woEvent(tx, id, me.id, t ? EVENT.ASSIGNED : EVENT.CENTER, t?.name ?? null);
        assignedTo = techRaw || null;
      }
      if (+(wo.scheduledAt ?? 0) !== +scheduledAt) await woEvent(tx, id, me.id, EVENT.RESCHEDULED, null);
      await woEvent(tx, id, me.id, EVENT.EDITED, reason.slice(0, 500));
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo}`, customerId: wo.customerId, changes: [
      ...(proj ? [{ field: "projectId", label: "Proje", before: proj.beforeLabel, after: proj.afterLabel }] : []),
      { field: "reason", label: "Sebep", before: null, after: reason.slice(0, 500) },
    ] });
  });
  notifyAssigned(assignedTo, [id], me.id);
  return done("Servis kaydedildi", `/is-emirleri/${id}`);
}

const MODE_LABEL: Record<string, string> = { DAHIL: "proje bedeline dahil", UCRETLI: "ayrıca ücretli" };
type ProjectChange = { projectId: string | null; mode: "DAHIL" | "UCRETLI" | null; beforeLabel: string; afterLabel: string };

/** Düzenle formundaki proje seçimini okur; değişmediyse null. Defteri bozacak durumda değişikliği açıkça reddeder. */
async function readProjectChange(fd: FormData, wo: { id: string; customerId: string; status: string; projectId: string | null; projectMode: string | null; invoiceStatus: string }): Promise<ProjectChange | null> {
  if (!fd.has("projectId")) return null;
  const projectId = str(fd, "projectId") || null;
  const mode = projectId ? (str(fd, "projectMode") === "UCRETLI" ? "UCRETLI" : "DAHIL") : null;
  if (projectId === wo.projectId && mode === (wo.projectId ? wo.projectMode : null)) return null;
  if (wo.status === "CANCELLED") throw new UserError("İptal edilmiş serviste proje değiştirilemez");
  if (wo.status === "COMPLETED") throw new UserError("Tamamlanmış serviste proje değiştirilemez; önce servisi yeniden açın");
  if (wo.invoiceStatus === "SENT" || wo.invoiceStatus === "ISSUED" || (await db.invoice.count({ where: { workOrderIds: { array_contains: wo.id }, cancelledAt: null } })))
    throw new UserError("Bu servisin faturası kesilmiş; projeyi değiştirmeden önce faturayı iptal edin");
  if (await db.payment.count({ where: { workOrderId: wo.id, reversedAt: null, method: { not: "OPEN" } } }))
    throw new UserError("Bu serviste tahsilat var; projeyi değiştirmeden önce tahsilatı geri alın");
  const name = async (pid: string | null) => {
    if (!pid) return null;
    const p = await db.project.findUnique({ where: { id: pid }, select: { code: true, name: true, customerId: true, status: true } });
    return p ? { ...p, label: `${p.code ? `${p.code} · ` : ""}${p.name}` } : null;
  };
  const [from, to] = await Promise.all([name(wo.projectId), name(projectId)]);
  if (projectId && projectId !== wo.projectId) {
    if (!to || to.customerId !== wo.customerId) throw new UserError("Proje bu müşterinin değil");
    if (to.status !== "DEVAM") throw new UserError("Yalnız devam eden projeye bağlanabilir");
  }
  const lbl = (p: { label: string } | null, m: string | null) => (p ? `${p.label} (${MODE_LABEL[m ?? "DAHIL"]})` : "Projeye bağlı değil");
  return { projectId, mode, beforeLabel: lbl(from, wo.projectMode), afterLabel: lbl(to, mode) };
}

/** Proje / ücret şekli değişince: fiyatlar geri gelir ya da 0 olur, malzeme yeni kurala göre depodan düşer, fatura bekleme işareti tutar. */
async function applyProjectChange(tx: Tx, wo: { id: string; status: string; projectMode: string | null; invoiceStatus: string }, ch: ProjectChange, userId: string) {
  await tx.workOrder.update({ where: { id: wo.id }, data: { projectId: ch.projectId, projectMode: ch.mode } });
  if (wo.projectMode === "DAHIL" && ch.mode !== "DAHIL") {
    // 0 TL yazılmış kalemlerin fiyatı stok kartından / hizmetten geri gelir; garantili ve satıştan gelen kalemler 0 kalır
    const items = await tx.workOrderItem.findMany({ where: { workOrderId: wo.id, warranty: false, fromSale: false }, select: { id: true, kind: true, catalogId: true } });
    for (const it of items) {
      if (!it.catalogId) continue;
      const price = it.kind === "PRODUCT"
        ? (await tx.product.findUnique({ where: { id: it.catalogId }, select: { salePrice: true } }))?.salePrice
        : (await tx.service.findUnique({ where: { id: it.catalogId }, select: { defaultPrice: true } }))?.defaultPrice;
      await tx.workOrderItem.update({ where: { id: it.id }, data: { unitPrice: n(price) } });
    }
  }
  const total = await recalcWorkOrder(tx, wo.id);
  await syncAllItems(tx, wo.id, userId);
  if (wo.status === "DONE") {
    if (total > 0.009 && wo.invoiceStatus === "NONE") await tx.workOrder.update({ where: { id: wo.id }, data: { invoiceStatus: "PENDING" } });
    if (total <= 0.009 && wo.invoiceStatus === "PENDING") await tx.workOrder.update({ where: { id: wo.id }, data: { invoiceStatus: "NONE" } });
  }
  await woEvent(tx, wo.id, userId, EVENT.EDITED, `Proje: ${ch.beforeLabel} → ${ch.afterLabel}`.slice(0, 500));
}

/** Açık servisi başka müşteriye taşır (yanlış müşteriye açılmış iş). Adres yeni müşterinin ana adresi olur. */
export async function changeWorkOrderCustomer(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  const customerId = str(fd, "customerId");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (!OPEN.includes(wo.status)) throw new UserError("Kapanmış ya da iptal edilmiş serviste müşteri değiştirilemez");
    if (customerId === wo.customerId) throw new UserError("Servis zaten bu müşteride");
    const reason = str(fd, "reason").trim();
    if (reason.length < 3) throw new UserError("Değiştirme sebebini yazın");
    if (wo.saleId || wo.rentalId || wo.reminderId) throw new UserError("Satıştan, kiralamadan ya da periyodik bakımdan açılan servisin müşterisi değiştirilemez; servisi iptal edip yenisini açın");
    const paid = await db.payment.count({ where: { workOrderId: id, reversedAt: null } });
    if (paid) throw new UserError("Bu serviste tahsilat var; müşteri değiştirmeden önce tahsilatı geri alın");
    const to = await db.customer.findFirst({ where: { id: customerId, deletedAt: null }, include: { addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" }, take: 1 } } });
    if (!to) throw new UserError("Müşteri bulunamadı");
    const address = to.addresses[0] ?? null;
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({
        where: { id },
        data: {
          customerId: to.id, partnerId: FEATURES.partner ? to.partnerId : null, addressId: address?.id ?? null, addressSnapshot: snapshotOf(address as never),
          targetAddressId: null, customerDeviceId: null, ...(to.partnerId !== wo.partnerId ? { companyShare: null } : {}),
        },
      });
      await woEvent(tx, id, me.id, EVENT.EDITED, `Müşteri değişti: ${wo.customer.name} → ${to.name}. ${reason}`.slice(0, 500));
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo}`, customerId: to.id, changes: [{ field: "customerId", label: "Müşteri", before: wo.customer.name, after: to.name }, { field: "reason", label: "Sebep", before: null, after: reason.slice(0, 500) }] });
  });
  return done("Servis yeni müşteriye taşındı", `/is-emirleri/${id}/duzenle`);
}

// ───────────────────────── Atama / plan / durum ─────────────────────────

async function assignOne(tx: Tx, me: CurrentUser, id: string, technicianId: string | null) {
  const wo = await tx.workOrder.findUnique({ where: { id } });
  if (!wo) throw new UserError("Servis bulunamadı");
  if (!OPEN.includes(wo.status)) throw new UserError(`#${wo.orderNo} açık bir servis değil; atama yalnız açık servislerde yapılır`);
  if (wo.technicianId === technicianId) return false;
  if (technicianId) await mustStaff(tx, technicianId, "technician");
  await tx.workOrder.update({ where: { id }, data: { technicianId, status: wo.status === "POSTPONED" ? "POSTPONED" : technicianId ? "ASSIGNED" : "CENTER" } });
  await syncAllItems(tx, id, me.id);
  const t = technicianId ? await tx.user.findUnique({ where: { id: technicianId }, select: { name: true } }) : null;
  await woEvent(tx, id, me.id, t ? EVENT.ASSIGNED : EVENT.CENTER, t?.name ?? null);
  return true;
}

/** Teknisyen ata (boş = merkez havuzu). Teknisyen kendi işini başka teknisyene devredebilir. */
export async function assignWorkOrder(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const technicianId = optStr(fd, "technicianId");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    const handOver = isOwnOpen(me, wo) && !!technicianId;
    if (!can(me, "workorders.assign") && !handOver) throw new UserError("Personel atama yetkiniz yok");
    if (await db.$transaction((tx) => assignOne(tx, me, id, technicianId))) {
      notifyAssigned(technicianId, [id], me.id);
      const t = technicianId ? await db.user.findUnique({ where: { id: technicianId }, select: { name: true } }) : null;
      await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · ${t ? "personel atandı" : "merkeze alındı"}`, customerId: wo.customerId, changes: [{ field: "technicianId", label: "Personel", before: wo.technicianId ? "Atanmış" : "Merkez", after: t?.name ?? "Merkez" }] });
    }
  });
  return done(technicianId ? "Personel atandı" : "Servis merkeze alındı");
}

export async function returnWorkOrderToCenter(fd: FormData) {
  const me = await requirePerm("workorders.assign");
  const id = str(fd, "id");
  const wo = await attempt(async () => {
    const changed = await db.$transaction((tx) => assignOne(tx, me, id, null));
    return changed ? db.workOrder.findUnique({ where: { id }, select: { orderNo: true, customerId: true } }) : null;
  });
  if (wo) await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · merkeze alındı`, customerId: wo.customerId, changes: [{ field: "technicianId", label: "Personel", before: "Atanmış", after: "Merkez" }] });
  return done("Servis merkez havuzuna alındı");
}

export async function bulkAssignWorkOrders(fd: FormData) {
  const me = await requirePerm("workorders.assign");
  const ids = fd.getAll("ids").map(String).filter(Boolean);
  if (!ids.length) return fail("Önce servis seçin");
  const mode = str(fd, "mode");
  const technicianId = mode === "center" ? null : optStr(fd, "technicianId");
  if (mode !== "center" && !technicianId) return fail("Personel seçin");
  const moved: string[] = [];
  const changed = await attempt(() => db.$transaction(async (tx) => {
    let c = 0;
    for (const id of ids) if (await assignOne(tx, me, id, technicianId)) { c++; moved.push(id); }
    return c;
  }));
  notifyAssigned(technicianId, moved, me.id);
  await audit(me, "UPDATE", "WorkOrder", { label: technicianId ? "Toplu atama" : "Toplu merkeze alma", count: changed });
  return done(`${changed} servis ${technicianId ? "atandı" : "merkeze alındı"}`);
}

/** Tek tıkla Acil yap / Acil değil (müşteri isteği, 2026-12-17). Değişiklik işlem geçmişine yazılır. */
export async function setWorkOrderPriority(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  const to: WoPriority = str(fd, "priority") === "ACIL" ? "ACIL" : "NORMAL";
  const wo = await attempt(async () => {
    const w = await guardSee(me, id);
    if (w.priority === to || (to === "NORMAL" && w.priority !== "ACIL")) return null;
    await db.workOrder.update({ where: { id }, data: { priority: to } });
    return w;
  });
  if (wo) await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · ${to === "ACIL" ? "acil yapıldı" : "acil kaldırıldı"}`, customerId: wo.customerId, changes: [{ field: "priority", label: "Öncelik", before: PRIORITY[wo.priority] ?? wo.priority, after: PRIORITY[to] }] });
  return done(to === "ACIL" ? "Servis acil yapıldı" : "Acil kaldırıldı");
}

/** [MÜŞTERİ 2026-12-25] Tarih değişince saat korunur (ya da yeni saat); bitiş saati aynı süreyle kayar. */
function movedTimes(w: { appointmentAt: Date | null; appointmentEnd: Date | null }, day: Date, time: Date | null | undefined) {
  const at = time ?? moveTime(w.appointmentAt, day);
  if (!at) return {};
  const end = w.appointmentAt && w.appointmentEnd ? new Date(+w.appointmentEnd + (+at - +w.appointmentAt)) : null;
  return { appointmentAt: at, appointmentEnd: end };
}

/** Listede plan tarihi değişince otomatik kaydeder */
export async function rescheduleWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.edit", "workorders.assign");
  const id = str(fd, "id");
  const scheduledAt = parseDate(str(fd, "scheduledAt"));
  if (!scheduledAt) return fail("Tarih seçin");
  const wo = await attempt(() => db.$transaction(async (tx) => {
    const before = await tx.workOrder.findUniqueOrThrow({ where: { id }, select: { orderNo: true, customerId: true, scheduledAt: true, appointmentAt: true, appointmentEnd: true } });
    await tx.workOrder.update({ where: { id }, data: { scheduledAt, ...movedTimes(before, scheduledAt, undefined) } });
    await woEvent(tx, id, me.id, EVENT.RESCHEDULED, null);
    return before;
  }));
  await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · plan tarihi`, customerId: wo.customerId, changes: [{ field: "scheduledAt", label: "Plan tarihi", before: wo.scheduledAt, after: scheduledAt }] });
  return done("Plan tarihi kaydedildi");
}

/** Ertele (sebep + yeni tarih) / İptal (sebep) */
export async function setWorkOrderStatus(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const status = str(fd, "status") as WorkOrderStatus;
  const statusNote = optStr(fd, "statusNote");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!OPEN.includes(wo.status)) throw new UserError("Yalnız açık servisler ertelenir veya iptal edilir");
    if (!statusNote) throw new UserError(status === "CANCELLED" ? "İptal sebebini yazın" : "Erteleme nedenini yazın");
    if (status === "POSTPONED") {
      if (!can(me, "workorders.assign") && !isOwnOpen(me, wo)) throw new UserError("Bu servisi erteleme yetkiniz yok");
      const scheduledAt = parseDate(str(fd, "scheduledAt"));
      if (!scheduledAt) throw new UserError("Yeni planlanan tarihi seçin");
      const time = serviceTime(fd, scheduledAt);
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: "POSTPONED", statusNote, scheduledAt, ...movedTimes(wo, scheduledAt, time) } });
        await woEvent(tx, id, me.id, EVENT.POSTPONED, statusNote);
      });
    } else if (status === "CANCELLED") {
      if (!can(me, "workorders.assign")) throw new UserError("İptal yetkiniz yok");
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: "CANCELLED", statusNote, cancelReason: statusNote } });
        // Bakımdan dönüşen iş iptal edilirse hatırlatma yeniden açılır (müşteri bakım listesine döner)
        await tx.maintenanceReminder.updateMany({ where: { convertedWorkOrderId: id }, data: { status: "OPEN", convertedWorkOrderId: null } });
        await syncAllItems(tx, id, me.id); // depodan düşen ürünler geri döner (tahmin)
        await woEvent(tx, id, me.id, EVENT.CANCELLED, statusNote);
      });
    } else if (status === "ASSIGNED" || status === "CENTER") {
      // Ertelenmiş işi tekrar aktif yap (ertelemeyle aynı yetki: atama yetkisi ya da kendi açık işi)
      if (!can(me, "workorders.assign") && !isOwnOpen(me, wo)) throw new UserError("Bu servisi tekrar aktif yapma yetkiniz yok");
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: wo.technicianId ? "ASSIGNED" : "CENTER", statusNote: null } });
        await woEvent(tx, id, me.id, wo.technicianId ? EVENT.ASSIGNED : EVENT.CENTER, "Erteleme kaldırıldı");
      });
    } else throw new UserError("Geçersiz durum");
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · ${status}`, customerId: wo.customerId });
  });
  return done(status === "CANCELLED" ? "Servis iptal edildi" : status === "POSTPONED" ? "Servis ertelendi" : "Servis tekrar aktif");
}

// ───────────────────────── Kalemler ─────────────────────────

async function guardItems(me: CurrentUser, wo: Awaited<ReturnType<typeof loadWo>>) {
  if (!canSee(me, wo)) throw new UserError("Bu servisi görme yetkiniz yok");
  if (wo.status === "CANCELLED") throw new UserError("İptal edilmiş serviste kalem değişmez");
  if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Kapanmış serviste kalem değiştirmek için servisi yeniden açın");
  if (!can(me, "workorders.items") && !isOwnOpen(me, wo)) throw new UserError("Kalem değiştirme yetkiniz yok");
}

export async function addWorkOrderItem(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "workOrderId");
  await attempt(async () => {
    const wo = await loadWo(id);
    await guardItems(me, wo);
    const ref = str(fd, "ref"); // "PRODUCT:<id>" | "SERVICE:<id>" (tek seçim kutusu)
    const kind = (ref ? ref.split(":")[0] : str(fd, "kind")) === "PRODUCT" ? "PRODUCT" : "SERVICE";
    const catalogId = ref ? ref.split(":")[1] ?? "" : str(fd, "catalogId");
    const quantity = num(fd, "quantity") || 1;
    if (quantity <= 0) throw new UserError("Miktar sıfırdan büyük olmalı");
    const cat = kind === "PRODUCT"
      ? await db.product.findUnique({ where: { id: catalogId }, select: { name: true, salePrice: true, purchasePrice: true } })
      : await db.service.findUnique({ where: { id: catalogId }, select: { name: true, defaultPrice: true, kind: true } });
    if (!cat) throw new UserError("Ürün / hizmet seçin");
    if (kind === "PRODUCT") await assertQty(db, catalogId, quantity, cat.name);
    // [MÜŞTERİ 2026-12-25] Fiyatı yalnız "Servis kalemleri ve fiyatları" yetkisi olan girer; personelde fiyat stok kartından / hizmetten gelir
    const listed = n("salePrice" in cat ? cat.salePrice : cat.defaultPrice);
    const price = can(me, "workorders.items") ? optNum(fd, "unitPrice") ?? listed : listed;
    // [MÜŞTERİ 7c.8] seri / lot izlenen parça: numara işin deposunda olmalı
    const serials = kind === "PRODUCT" ? (optStr(fd, "serials") ?? "").slice(0, 2000) : "";
    if (kind === "PRODUCT") { const e = await checkItemSerials(db, { productId: catalogId, technicianId: wo.technicianId, serials, quantity }); if (e) throw new UserError(`${cat.name}: ${e}`); }
    const itemId = await db.$transaction(async (tx) => {
      const item = await tx.workOrderItem.create({ data: { workOrderId: id, kind, catalogId, name: cat.name, quantity, unitPrice: price, unitCost: "purchasePrice" in cat ? cat.purchasePrice : null, costType: costTypeOf(kind, "kind" in cat ? cat.kind : null), serials: serials || null } });
      await syncItemStock(tx, item.id, me.id);
      await recalcWorkOrder(tx, id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${cat.name} eklendi · ${quantity} × ${tl(price)}`);
      return item.id;
    });
    await audit(me, "CREATE", "WorkOrderItem", { entityId: itemId, label: `#${wo.orderNo} · ${cat.name} · ${quantity} × ${tl(price)}`, customerId: wo.customerId });
  });
  return done("Kalem eklendi");
}

export async function updateWorkOrderItem(fd: FormData) {
  const me = await requireUser();
  const itemId = str(fd, "id");
  await attempt(async () => {
    const item = await db.workOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.fromSale) throw new UserError("Satıştan gelen ürün servis içinde değiştirilemez");
    const wo = await loadWo(item.workOrderId);
    await guardItems(me, wo);
    const quantity = num(fd, "quantity");
    // Garantili kalemde müşteri fiyatı 0 kalır; girilen fiyat garanti kalkınca geçerli olacak liste fiyatıdır
    // [MÜŞTERİ 2026-12-25] Fiyat yetkisi olmayan yalnız miktarı değiştirir; gönderilen fiyat yok sayılır
    const priceOk = can(me, "workorders.items");
    const entered = priceOk ? optNum(fd, "unitPrice") : null;
    const unitPrice = item.warranty ? 0 : priceOk && fd.has("unitPrice") ? num(fd, "unitPrice") : n(item.unitPrice);
    if (quantity <= 0) throw new UserError("Miktar sıfırdan büyük olmalı");
    if (unitPrice < 0 || (entered ?? 0) < 0) throw new UserError("Fiyat negatif olamaz");
    if (item.kind === "PRODUCT") await assertQty(db, item.catalogId, quantity, item.name);
    const serials = item.kind === "PRODUCT" && fd.has("serials") ? (optStr(fd, "serials") ?? "").slice(0, 2000) : item.serials ?? "";
    if (item.kind === "PRODUCT" && item.catalogId) { const e = await checkItemSerials(db, { productId: item.catalogId, technicianId: wo.technicianId, serials, quantity, itemId }); if (e) throw new UserError(`${item.name}: ${e}`); }
    await db.$transaction(async (tx) => {
      await tx.workOrderItem.update({ where: { id: itemId }, data: { ...(item.warranty ? { quantity, ...(entered != null ? { listPrice: entered } : {}) } : { quantity, unitPrice }), serials: serials || null } });
      await syncItemStock(tx, itemId, me.id);
      await recalcWorkOrder(tx, wo.id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, wo.id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${item.name}: ${n(item.quantity)} × ${tl(item.unitPrice)} → ${quantity} × ${tl(unitPrice)}`);
    });
    await audit(me, "UPDATE", "WorkOrderItem", { entityId: itemId, label: `#${wo.orderNo} · ${item.name}`, customerId: wo.customerId, changes: [{ field: "quantity", label: "Miktar", before: n(item.quantity), after: quantity }, { field: "unitPrice", label: "Birim fiyat", before: n(item.unitPrice), after: unitPrice }].filter((c) => c.before !== c.after) });
  });
  return done("Kalem kaydedildi");
}

export async function removeWorkOrderItem(fd: FormData) {
  const me = await requireUser();
  const itemId = str(fd, "id");
  await attempt(async () => {
    const item = await db.workOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.fromSale) throw new UserError("Satıştan gelen ürün servis içinde kaldırılamaz");
    const wo = await loadWo(item.workOrderId);
    await guardItems(me, wo);
    await db.$transaction(async (tx) => {
      await syncItemStock(tx, itemId, me.id, { remove: true });
      await tx.workOrderItem.delete({ where: { id: itemId } });
      await recalcWorkOrder(tx, wo.id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, wo.id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${item.name} kaldırıldı`);
    });
    await audit(me, "DELETE", "WorkOrderItem", { entityId: itemId, label: `#${wo.orderNo} · ${item.name} · ${n(item.quantity)} × ${tl(item.unitPrice)}`, customerId: wo.customerId });
  });
  return done("Kalem kaldırıldı");
}

// ───────────────────────── Fotoğraf ─────────────────────────

export async function uploadWorkOrderPhoto(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "workOrderId");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (wo.status === "CANCELLED" || wo.status === "COMPLETED") throw new UserError("Bu servise fotoğraf eklenemez");
    if (!can(me, "workorders.edit") && !isOwnOpen(me, wo)) throw new UserError("Fotoğraf ekleme yetkiniz yok");
    const count = await db.workOrderPhoto.count({ where: { workOrderId: id } });
    const files = fd.getAll("photo").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (!files.length) throw new UserError("Fotoğraf seçin");
    const max = await maxPhotos();
    if (count + files.length > max) throw new UserError(`En fazla ${max} fotoğraf eklenebilir`);
    const type = (PHOTO_TYPES.includes(str(fd, "type")) ? str(fd, "type") : "OTHER") as PhotoType;
    for (const f of files) {
      const url = await saveUpload(f, "is-emri").catch((e: Error) => { throw new UserError(e.message); });
      await db.workOrderPhoto.create({ data: { workOrderId: id, type, url, uploadedById: me.id } });
    }
    await db.$transaction((tx) => woEvent(tx, id, me.id, EVENT.PHOTO, `${files.length} fotoğraf eklendi`));
    await audit(me, "CREATE", "WorkOrderPhoto", { entityId: id, label: `#${wo.orderNo} · ${files.length} fotoğraf`, customerId: wo.customerId, count: files.length });
  });
  return done("Fotoğraf eklendi");
}

export async function deleteWorkOrderPhoto(fd: FormData) {
  const me = await requireUser();
  const photo = await db.workOrderPhoto.findUnique({ where: { id: str(fd, "id") }, include: { workOrder: true } });
  if (!photo) return fail("Fotoğraf bulunamadı");
  const own = isOwnOpen(me, photo.workOrder) && photo.uploadedById === me.id;
  if (!own && !can(me, "workorders.deletePhoto")) return fail("Fotoğraf silme yetkiniz yok");
  if (photo.workOrder.status === "COMPLETED" && !me.isSuper) return fail("Kapanmış servisin fotoğrafı silinemez");
  await db.workOrderPhoto.delete({ where: { id: photo.id } });
  await removeUpload(photo.url);
  await audit(me, "DELETE", "WorkOrderPhoto", { entityId: photo.id, label: `#${photo.workOrder.orderNo} fotoğraf`, customerId: photo.workOrder.customerId });
  return done("Fotoğraf silindi");
}

// ───────────────────────── İşi bitir (teknisyen) ─────────────────────────

export async function markWorkDone(fd: FormData) {
  const me = await requireUser();
  // [MÜŞTERİ 2026-12-25] Bitirme herkes için aynı basit form; tahsilat ve hakediş (Tamamla) servis bittikten sonra ofiste girilir
  await attempt(() => finishWork(me, fd));
  // Teknisyen biten işi artık göremez (yalnız açık işler): ana sayfaya (atanan işler) döner
  return done("Servis bitirildi", can(me, "workorders.viewAll") || me.partnerId ? undefined : "/");
}

/** "Buradayım, konumu kaydet" — telefon konumu müşteri adresine yazılır */
export async function saveWorkOrderLocation(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const lat = optNum(fd, "gpsLat"), lng = optNum(fd, "gpsLng");
  if (!lat || !lng) return fail("Konum alınamadı; telefonda konum iznini açın");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!isOwnOpen(me, wo) && !can(me, "customers.edit")) throw new UserError("Bu servisin konumunu kaydetme yetkiniz yok");
    if (!wo.addressId) throw new UserError("Serviste adres yok");
    await db.$transaction(async (tx) => {
      await tx.customerAddress.update({ where: { id: wo.addressId! }, data: { lat, lng, geoPrecision: "EXACT", geoSource: "TECHNICIAN" } });
      await woEvent(tx, id, me.id, EVENT.LOCATION, null);
    });
    await audit(me, "UPDATE", "CustomerAddress", { entityId: wo.addressId, label: `#${wo.orderNo} · personel konumu`, customerId: wo.customerId });
  });
  return done("Konum kaydedildi");
}

// ───────────────────────── Tamamla (hakediş) ─────────────────────────

type FeeRow = { serviceId: string | null; label: string; amount: number };
function readFees(fd: FormData): FeeRow[] {
  const svc = fd.getAll("feeServiceId").map(String);
  const names = fd.getAll("feeName").map(String);
  const amts = fd.getAll("feeAmount").map((v) => Number(String(v).replace(",", ".")) || 0);
  const rows: FeeRow[] = [];
  for (let i = 0; i < Math.max(svc.length, names.length, amts.length); i++) {
    const amount = amts[i] ?? 0;
    const serviceId = svc[i] && svc[i] !== "CUSTOM" ? svc[i] : null;
    const label = (names[i] ?? "").trim();
    if (amount > 0 && (serviceId || label)) rows.push({ serviceId, label, amount });
  }
  return rows;
}

async function writeEarnings(tx: Tx, wo: { id: string; orderNo: number; technicianId: string | null; partnerId: string | null; sellerId: string | null }, fd: FormData) {
  const rows = readFees(fd);
  const services = await tx.service.findMany({ where: { id: { in: rows.map((r) => r.serviceId).filter(Boolean) as string[] } } });
  const lines = rows.map((r) => ({ serviceId: r.serviceId, label: r.serviceId ? `Hizmet · ${services.find((s) => s.id === r.serviceId)?.name ?? ""}` : r.label, amount: r.amount }));
  const techTotal = lines.reduce((s, l) => s + l.amount, 0);
  const companyShare = optNum(fd, "companyShare");
  const sellerId = optStr(fd, "sellerId");
  const sellerFee = optNum(fd, "sellerFee") ?? 0;
  if (FEATURES.partner && wo.partnerId && (companyShare == null || companyShare < 0)) throw new UserError("Partner servisinde partnerden alınacak payı girin");
  if (techTotal > 0 && !wo.technicianId) throw new UserError("Personel hakedişi için serviste personel olmalı");
  if (sellerFee > 0 && !sellerId) throw new UserError("Prim için satıcı seçin");
  if (sellerId && sellerId !== wo.sellerId) await mustStaff(tx, sellerId, "sales");
  if (techTotal > 0) {
    await tx.earning.create({ data: { type: "IS_EMRI", userId: wo.technicianId, workOrderId: wo.id, amount: techTotal, note: lines.map((l) => l.label).join(", "), lines: { create: lines } } });
  }
  if (sellerFee > 0) await tx.earning.create({ data: { type: "SATICI_PRIMI", userId: sellerId, workOrderId: wo.id, amount: sellerFee, note: `Satıcı primi #${wo.orderNo}` } });
  if (FEATURES.partner && wo.partnerId && companyShare) await tx.earning.create({ data: { type: "FIRMA_PAYI", partnerId: wo.partnerId, workOrderId: wo.id, amount: companyShare, note: `Firma payı #${wo.orderNo}` } });
  await tx.workOrder.update({
    where: { id: wo.id },
    data: { feeServiceId: lines[0]?.serviceId ?? null, feeAmount: techTotal || null, feeName: lines[0]?.label ?? null, companyShare, sellerId: sellerId ?? undefined, sellerFee: sellerFee || null },
  });
  const sellerName = sellerId ? (await tx.user.findUnique({ where: { id: sellerId }, select: { name: true } }))?.name : null;
  const techName = techTotal > 0 && wo.technicianId ? (await tx.user.findUnique({ where: { id: wo.technicianId }, select: { name: true } }))?.name : null;
  return [techTotal > 0 ? `${techName ? `${techName} · ` : ""}personel hakedişi ${tl(techTotal)} (${lines.map((l) => l.label.replace("Hizmet · ", "")).join(", ")})` : null, sellerFee > 0 ? `Satıcı primi ${tl(sellerFee)} (${sellerName})` : null, wo.partnerId && companyShare ? `Firma payı ${tl(companyShare)}` : null].filter(Boolean).join(" · ");
}

export async function completeWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.complete");
  const id = str(fd, "id");
  const summary = await attempt(() => completeOne(me, id, fd));
  return done(`Servis tamamlandı · ${summary || "hakediş yazılmadı"}`);
}

/** Yapıldı → Tamamlandı: hakediş yazılır (Tamamla kartı ve "İşi bitir + tamamla" aynı kuralı kullanır) */
async function completeOne(me: CurrentUser, id: string, fd: FormData): Promise<string> {
  const wo = await loadWo(id);
  if (wo.status !== "DONE") throw new UserError("Yalnız yapılmış (personelin bitirdiği) servis tamamlanır");
  let summary = "";
  await db.$transaction(async (tx) => {
    summary = await writeEarnings(tx, wo, fd);
    await tx.workOrder.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date(), closeNote: optStr(fd, "closeNote") ?? wo.closeNote } });
    // Periyodik bakım hatırlatması iş bitince açılır; eski işler için burada da denenir (aynı iş için tek kayıt)
    await scheduleMaintenance(tx, id);
    await woEvent(tx, id, me.id, EVENT.COMPLETED, summary || null);
  });
  await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} tamamlandı`, customerId: wo.customerId });
  return summary;
}

/** Hakediş düzelt: ödenmemiş hakedişleri yeniden yazar */
export async function updateWorkOrderFees(fd: FormData) {
  const me = await requirePerm("workorders.fixEarnings");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (wo.status !== "COMPLETED") throw new UserError("Hakediş yalnız tamamlanmış serviste düzeltilir");
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Ödenmiş hakediş düzeltilemez; önce ödemeyi geri alın");
    await db.$transaction(async (tx) => {
      await tx.earning.deleteMany({ where: { workOrderId: id } });
      const summary = await writeEarnings(tx, wo, fd);
      await woEvent(tx, id, me.id, EVENT.EARNING_FIXED, summary || null);
    });
    await audit(me, "UPDATE", "Earning", { entityId: id, label: `#${wo.orderNo} hakediş düzeltildi`, customerId: wo.customerId });
  });
  return done("Hakediş düzeltildi");
}

/** Hakediş sil: hakediş kalkar, iş Yapıldı'ya döner */
export async function removeWorkOrderFees(fd: FormData) {
  const me = await requirePerm("workorders.fixEarnings");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Ödenmiş hakediş silinemez");
    await db.$transaction(async (tx) => {
      await tx.earning.deleteMany({ where: { workOrderId: id } });
      await tx.workOrder.update({ where: { id }, data: { status: "DONE", completedAt: null, feeAmount: null, feeName: null, feeServiceId: null, companyShare: null, sellerFee: null } });
      await woEvent(tx, id, me.id, EVENT.EARNING_REMOVED, "Servis Bitti durumuna döndü");
    });
    await audit(me, "DELETE", "Earning", { entityId: id, label: `#${wo.orderNo} hakediş silindi`, customerId: wo.customerId });
  });
  return done("Hakediş silindi; servis Bitti durumunda");
}

// ───────────────────────── Tahsilat ─────────────────────────

export async function collectReceivable(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const amount = num(fd, "amount");
  const method = str(fd, "paymentMethod") as PaymentMethod;
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!can(me, "workorders.collect", "finance.receivables") && !(wo.collectorId === me.id && can(me, "workorders.own"))) throw new UserError("Tahsilat yetkiniz yok");
    if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Tahsilat yapılmış serviste alınır; açık serviste nakit 'Servisi bitir' ile girilir");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    if (!["CASH", "CARD", "TRANSFER", "OTHER"].includes(method)) throw new UserError("Ödeme şeklini seçin");
    if (method === "OTHER" && !optStr(fd, "note")) throw new UserError("Diğer ödemede ne ile ödendiğini açıklamaya yazın (ör. çek, mahsup)");
    const rem = n(wo.totalAmount) - (await woPaid(db, id));
    if (amount - rem > 0.009) throw new UserError(`Kalan alacak ${tl(rem)}; daha fazlası alınamaz`);
    const isTech = can(me, "staff.technician") && !can(me, "finance.allCash");
    await db.$transaction(async (tx) => {
      const { collectedByPartner, ...target } = await paymentTarget(tx, method, { userId: me.id, isTechnician: isTech, posDeviceId: optStr(fd, "posDeviceId"), bankId: optStr(fd, "bankId"), partnerId: wo.partnerId });
      const note = optStr(fd, "note") ?? `${wo.orderNo} tahsilat`;
      await tx.payment.create({ data: { workOrderId: id, amount, method, cashboxId: target.cashboxId, bankAccountId: target.bankAccountId, posDeviceId: collectedByPartner ? null : target.posDeviceId ?? null, installments: 1 /* [MÜŞTERİ 2026-12-25] serviste taksit yok (Wolvox SERVIS gibi) */, collectedByPartner: !!collectedByPartner, note, createdById: me.id, createdAt: actionAt() } });
      await cashMove(tx, { ...target, amount, method, kind: "TAHSILAT", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} · ${note}${collectedByPartner ? " · partner kasasına" : ""}`, userId: me.id });
      await woEvent(tx, id, me.id, EVENT.PAYMENT, `${tl(amount)} · ${{ CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT", OTHER: "Diğer" }[method as "CASH"]}`, { amount });
      if (wo.collectorId && amount >= rem - 0.009) await tx.workOrder.update({ where: { id }, data: { collectorId: null } });
    });
    await audit(me, "CREATE", "Payment", { entityId: id, label: `#${wo.orderNo} tahsilat ${tl(amount)}`, customerId: wo.customerId });
  });
  return done("Tahsilat kaydedildi");
}

/**
 * Partner işinde kalanı partner tahsil etti: kalan tutar partner kasasına "partner tahsil etti" ödemesi olarak yazılır
 * (alacak kapanır, partner cari özetinde "Partnerin tahsil ettiği"ne girer). Geri al: bu ödemeler ters kayıtla geri alınır.
 */
export async function markPartnerCollected(fd: FormData) {
  const me = await requirePerm("workorders.collect", "partners.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (!wo.partnerId) throw new UserError("Bu bir partner servisi değil");
    const partnerId = wo.partnerId;
    if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yalnız yapılmış serviste işaretlenir");
    await db.$transaction(async (tx) => {
      if (wo.partnerCollectedAt) {
        const pays = await tx.payment.findMany({ where: { workOrderId: id, reversedAt: null, collectedByPartner: true, note: { startsWith: "Partner tahsil etti" } } });
        for (const p of pays) {
          await tx.payment.update({ where: { id: p.id }, data: { reversedAt: new Date() } });
          await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -n(p.amount), method: p.method, kind: "IADE", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} · partner tahsilatı geri alındı`, userId: me.id });
        }
        await tx.workOrder.update({ where: { id }, data: { partnerCollectedAt: null } });
        await woEvent(tx, id, me.id, EVENT.PARTNER_COLLECTED, "Geri alındı");
        return;
      }
      const pm = str(fd, "paymentMethod") || (wo.remainderMethod === "CARD" || wo.remainderMethod === "TRANSFER" ? wo.remainderMethod : "TRANSFER");
      if (!["CASH", "CARD", "TRANSFER"].includes(pm)) throw new UserError("Ödeme şeklini seçin");
      await applyPartnerCollected(tx, { ...wo, partnerId }, pm as PaymentMethod, me.id);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} partner tahsilatı ${wo.partnerCollectedAt ? "geri alındı" : "işaretlendi"}`, customerId: wo.customerId });
  });
  return done("Kaydedildi");
}

export async function setPaymentPromise(fd: FormData) {
  const me = await requirePerm("workorders.collect", "finance.receivables");
  const id = str(fd, "id");
  const date = parseDate(str(fd, "date"));
  const before = await db.$transaction(async (tx) => {
    const wo = await tx.workOrder.findUniqueOrThrow({ where: { id }, select: { orderNo: true, customerId: true, paymentPromiseDate: true } });
    await tx.workOrder.update({ where: { id }, data: { paymentPromiseDate: date } });
    await woEvent(tx, id, me.id, EVENT.EDITED, date ? `Ödeme sözü: ${d(date)}` : "Ödeme sözü kaldırıldı");
    return wo;
  });
  await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${before.orderNo} · ödeme sözü`, customerId: before.customerId, changes: [{ field: "paymentPromiseDate", label: "Ödeme sözü", before: before.paymentPromiseDate, after: date }] });
  return done("Ödeme sözü kaydedildi");
}

/** Fatura kutusu: Faturalanacak / harici kesildi (numara) / faturalanmayacak */
/** Alacaklar: seçilen kapalı işlerin kalanını tahsil etmeye teknisyen gönder (boş = geri al). Teknisyen bu işleri ana sayfasında görür. */
export async function assignCollector(fd: FormData) {
  const me = await requirePerm("finance.receivables");
  const ids = [...new Set(fd.getAll("ids").flatMap((v) => String(v).split(",")).map((x) => x.trim()).filter(Boolean))];
  if (!ids.length) return fail("Önce servis seçin");
  const technicianId = optStr(fd, "collectorId");
  const n_ = await attempt(async () => {
    const tech = technicianId ? await db.user.findFirst({ where: { id: technicianId, isActive: true }, select: { id: true, name: true } }) : null;
    if (technicianId && !tech) throw new UserError("Personel bulunamadı");
    const wos = await db.workOrder.findMany({ where: { id: { in: ids } }, select: { id: true, orderNo: true, status: true, partnerId: true, totalAmount: true, collectorId: true } });
    let c = 0;
    await db.$transaction(async (tx) => {
      for (const w of wos) {
        if (!["DONE", "COMPLETED"].includes(w.status)) throw new UserError(`#${w.orderNo} kapalı bir servis değil; açık serviste personel Servisler'den atanır`);
        if (FEATURES.partner && w.partnerId && technicianId) throw new UserError(`#${w.orderNo} partner servisi; kalanı partner tahsil eder`);
        const rem = n(w.totalAmount) - (await woPaid(tx, w.id));
        if (technicianId && rem <= 0.009) throw new UserError(`#${w.orderNo} servisinde kalan alacak yok`);
        if (w.collectorId === (tech?.id ?? null)) continue;
        await tx.workOrder.update({ where: { id: w.id }, data: { collectorId: tech?.id ?? null } });
        await woEvent(tx, w.id, me.id, EVENT.COLLECTOR, tech ? `${tech.name} · kalan ${tl(rem)}` : "Geri alındı");
        c++;
      }
    });
    return c;
  });
  if (technicianId && n_) notifyCollector(technicianId, ids, me.id);
  await audit(me, "UPDATE", "WorkOrder", { label: technicianId ? "Tahsilata personel gönderildi" : "Tahsilat ataması geri alındı", count: n_ });
  return done(technicianId ? `${n_} serviste parayı alacak kişi kaydedildi` : `${n_} serviste parayı merkez (ofis) alacak`);
}

/** Alacaklar: seçilen işleri toplu "Faturalanacak" işaretle (kesilmiş / elle faturalanmış olana dokunulmaz). */
export async function bulkInvoicePending(fd: FormData) {
  const me = await requirePerm("invoice.mark", "invoice.manual", "invoice.issue");
  const ids = [...new Set(fd.getAll("ids").flatMap((v) => String(v).split(",")).map((x) => x.trim()).filter(Boolean))];
  if (!ids.length) return fail("Önce servis seçin");
  const c = await attempt(() => db.$transaction(async (tx) => {
    const wos = await tx.workOrder.findMany({ where: { id: { in: ids }, invoiceStatus: "NONE" }, select: { id: true } });
    for (const w of wos) {
      await tx.workOrder.update({ where: { id: w.id }, data: { invoiceStatus: "PENDING" } });
      await woEvent(tx, w.id, me.id, EVENT.INVOICE, "Faturalanacak");
    }
    return wos.length;
  }));
  await audit(me, "UPDATE", "WorkOrder", { label: "Toplu faturalanacak işareti", count: c });
  return done(c ? `${c} servis faturalanacak olarak işaretlendi` : "Seçilenlerin hepsi zaten işaretli ya da faturalı");
}

export async function setInvoiceRequired(fd: FormData) {
  const me = await requirePerm("invoice.mark", "invoice.manual", "invoice.issue");
  const id = str(fd, "id");
  const flag = str(fd, "flag") as InvoiceFlag;
  if (!["NONE", "PENDING", "SENT", "ISSUED"].includes(flag)) return fail("Geçersiz fatura durumu");
  const externalInvoiceNo = flag === "ISSUED" ? optStr(fd, "externalInvoiceNo") : null;
  if (flag === "ISSUED" && !externalInvoiceNo) return fail("Fatura numarasını yazın");
  // "Faturalanacak işaretle" invoice.mark ile; elle "Faturalandı" / Ödeal cihazı fatura kesme yetkisi ister
  if ((flag === "ISSUED" || flag === "SENT") && !can(me, "invoice.manual", "invoice.issue")) return fail("Elle fatura girme yetkiniz yok");
  const einv = await issuedInvoiceFor({ workOrderId: id });
  if (einv) return fail(`Bu servisin kesilmiş faturası var (${einv.invoiceNo ?? "e-Fatura"}); fatura durumunu değiştirmek için önce faturayı iptal edin`);
  const prev = await db.$transaction(async (tx) => {
    const wo = await tx.workOrder.findUniqueOrThrow({ where: { id }, select: { orderNo: true, customerId: true, invoiceStatus: true } });
    await tx.workOrder.update({ where: { id }, data: { invoiceStatus: flag, externalInvoiceNo } });
    await woEvent(tx, id, me.id, EVENT.INVOICE, { NONE: "Faturalanmayacak", PENDING: "Faturalanacak", SENT: "Ödeal cihazına gönderildi", ISSUED: `Faturalandı · ${externalInvoiceNo}` }[flag]);
    return wo;
  });
  await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${prev.orderNo} · fatura durumu`, customerId: prev.customerId, changes: [{ field: "invoiceStatus", label: "Fatura", before: prev.invoiceStatus, after: flag }] });
  return done("Fatura durumu kaydedildi");
}

// ───────────────────────── Düzeltme (yeniden aç) / silme ─────────────────────────

export async function reopenWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.complete");
  const id = str(fd, "id");
  const reason = optStr(fd, "reason");
  if (!reason) return fail("Yeniden açma sebebini yazın");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yalnız kapanmış servis yeniden açılır");
    if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Kapanmış servisi yalnız süper admin yeniden açabilir");
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Hakedişi ödenmiş servis yeniden açılamaz");
    await db.$transaction(async (tx) => {
      const pays = await tx.payment.findMany({ where: { workOrderId: id, reversedAt: null, method: { not: "OPEN" } } });
      for (const p of pays) {
        await tx.payment.update({ where: { id: p.id }, data: { reversedAt: new Date() } });
        if (p.cashboxId || p.bankAccountId) await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -n(p.amount), method: p.method, kind: "IADE", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} yeniden açıldı · tahsilat geri alındı`, userId: me.id });
      }
      const removed = await tx.earning.deleteMany({ where: { workOrderId: id, status: "PENDING" } });
      await undoMaintenance(tx, id, `Servis #${wo.orderNo} yeniden açıldı`);
      await tx.workOrder.update({ where: { id }, data: { status: wo.technicianId ? "ASSIGNED" : "CENTER", doneAt: null, completedAt: null, remainderMethod: null, partnerCollectedAt: null, feeAmount: null, feeName: null, feeServiceId: null, companyShare: null, sellerFee: null } });
      await woEvent(tx, id, me.id, EVENT.REOPENED, `${reason} · ${pays.length} tahsilat geri alındı · ${removed.count} hakediş kaldırıldı`);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} yeniden açıldı`, customerId: wo.customerId });
  });
  return done("Servis yeniden açıldı");
}

export async function deleteWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.delete");
  const id = str(fd, "id");
  const reason = optStr(fd, "reason");
  if (!reason) return fail("Silme sebebini yazın");
  const wo = await attempt(async () => {
    const wo = await loadWo(id);
    if (["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yapılmış servis doğrudan silinemez; önce yeniden açıp tahsilatı geri alın");
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Hakedişi ödenmiş servis silinemez");
    if (await db.payment.count({ where: { workOrderId: id, reversedAt: null, method: { not: "OPEN" } } })) throw new UserError("Tahsilatı olan servis silinemez");
    if (await db.workOrderExternal.count({ where: { workOrderId: id } })) throw new UserError("Dış servis kaydı olan servis silinemez; önce dış servis kaydını silin (firmanın carisi değişir)");
    const photos = await db.workOrderPhoto.findMany({ where: { workOrderId: id } });
    await db.$transaction(async (tx) => {
      const items = await tx.workOrderItem.findMany({ where: { workOrderId: id, kind: "PRODUCT" } });
      for (const i of items) await syncItemStock(tx, i.id, me.id, { remove: true });
      await tx.earning.deleteMany({ where: { workOrderId: id } });
      await tx.payment.deleteMany({ where: { workOrderId: id } });
      await undoMaintenance(tx, id, `Servis #${wo.orderNo} silindi`);
      await tx.maintenanceReminder.updateMany({ where: { convertedWorkOrderId: id }, data: { status: "OPEN", convertedWorkOrderId: null } });
      await tx.workOrder.delete({ where: { id } });
      await syncCari(tx, "WorkOrder", id);
    });
    for (const p of photos) await removeUpload(p.url);
    return wo;
  });
  await audit(me, "DELETE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · ${reason}`, customerId: wo.customerId });
  redirect("/is-emirleri/tum?ok=" + encodeURIComponent(`#${wo.orderNo} silindi`));
}

/** Eski / yeni görünüm tercihi */
export async function setWorkOrderLayout(fd: FormData) {
  const me = await requireUser();
  const layout = str(fd, "layout") === "klasik" ? "klasik" : "yeni";
  const u = await db.user.findUniqueOrThrow({ where: { id: me.id }, select: { uiPreference: true } });
  const pref = (u.uiPreference && typeof u.uiPreference === "object" ? u.uiPreference : {}) as Record<string, unknown>;
  await db.user.update({ where: { id: me.id }, data: { uiPreference: { ...pref, woLayout: layout } } });
  return done();
}

/** Toplu servis: müşteri telefondan tanınır, yoksa açılır */
type BulkRow = { ad: string; tel: string; il: string; ilce: string; adres: string; hizmet: string; tarih: string; aciklama: string; firma?: string };
const trKey = (s: string) => s.trim().toLocaleLowerCase("tr");
const parseTrDate = (s: string) => {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s.trim());
  return m ? parseDate(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`) : parseDate(s.trim());
};

/** Toplu servis satırlarını çözer: hizmet, tarih, var olan müşteri, firma (partner) eşleşmesi. Önizleme ve kayıt aynı kuralı kullanır. */
async function resolveBulkRows(rows: BulkRow[], firmMap: Record<string, string>) {
  const [services, partners] = await Promise.all([db.service.findMany({ where: { active: true } }), FEATURES.partner ? db.partner.findMany({ select: { id: true, name: true } }) : Promise.resolve([] as { id: string; name: string }[])]);
  const phones = [...new Set(rows.map((r) => normPhone(r.tel)).filter((x): x is string => !!x))];
  const custs = phones.length ? await db.customer.findMany({ where: { deletedAt: null, OR: [{ phone: { in: phones } }, { phone2: { in: phones } }] }, select: { id: true, name: true, phone: true, phone2: true, partnerId: true } }) : [];
  const byPhone = new Map<string, (typeof custs)[number]>();
  for (const c of custs) { for (const p of [c.phone, c.phone2]) if (p && !byPhone.has(p)) byPhone.set(p, c); }
  const unmatchedFirms = new Set<string>();
  const out = rows.map((r, i) => {
    const errors: string[] = [];
    const service = services.find((x) => trKey(x.name) === trKey(r.hizmet || ""));
    if (!service) errors.push(r.hizmet?.trim() ? `"${r.hizmet}" hizmeti tanımlı değil` : "Hizmet boş");
    const scheduledAt = r.tarih?.trim() ? parseTrDate(r.tarih) : new Date();
    if (!scheduledAt) errors.push(`Tarih okunamadı: "${r.tarih}"`);
    const phone = normPhone(r.tel);
    const existing = phone ? byPhone.get(phone) ?? null : null;
    if (!existing && !r.ad?.trim()) errors.push("Ad soyad boş");
    if (!existing && (!r.il?.trim() || !r.ilce?.trim())) errors.push("Yeni müşteride il ve ilçe gerekli");
    // Firma: boş ya da kendi firmamız → partnersiz; partner adıyla eşleşmezse eşleştirme ister
    const firm = (r.firma ?? "").trim();
    let partnerId: string | null = null, firmMatched = true;
    // Partner modülü kapalıyken firma sütunu yok sayılır: herkes kendi müşterimiz
    if (FEATURES.partner && firm && !existing) {
      const mapped = firmMap[trKey(firm)];
      const p = partners.find((x) => trKey(x.name) === trKey(firm));
      if (mapped) partnerId = mapped === "SELF" ? null : mapped;
      else if (p) partnerId = p.id;
      else { firmMatched = false; unmatchedFirms.add(firm); errors.push(`"${firm}" firması eşleşmedi`); }
    }
    return { i, r, service, scheduledAt, phone, existing, partnerId, firm, firmMatched, errors };
  });
  return { rows: out, unmatchedFirms: [...unmatchedFirms], partners };
}

/** Önizleme: kaydetmeden önce her satırın durumu. */
export async function previewBulkWorkOrders(rows: BulkRow[], firmMap: Record<string, string>) {
  await requirePerm("workorders.create");
  if (!Array.isArray(rows) || rows.length > 2000) return { error: "Bir seferde en çok 2000 satır" };
  const res = await resolveBulkRows(rows, firmMap ?? {});
  return {
    rows: res.rows.map((x) => ({ i: x.i, customer: x.existing ? x.existing.name : null, service: x.service?.name ?? null, date: x.scheduledAt ? isoDate(x.scheduledAt) : null, firm: x.firm, firmMatched: x.firmMatched, errors: x.errors })),
    unmatchedFirms: res.unmatchedFirms,
    partners: res.partners,
  };
}

export async function createBulkWorkOrders(fd: FormData) {
  const me = await requirePerm("workorders.create");
  let rows: BulkRow[] = [];
  let firmMap: Record<string, string> = {};
  try { rows = JSON.parse(str(fd, "rows")); firmMap = JSON.parse(str(fd, "firmMap") || "{}"); } catch { return fail("Dosya okunamadı"); }
  if (!Array.isArray(rows) || !rows.length) return fail("Eklenecek satır yok");
  if (rows.length > 2000) return fail("Bir seferde en çok 2000 satır");
  const technicianId = optStr(fd, "technicianId");
  if (technicianId && !can(me, "workorders.assign")) return fail("Personel atama yetkiniz yok");
  const sellerRaw = str(fd, "sellerId");
  if (technicianId && !(await isStaff(db, technicianId, "technician"))) return fail("Seçilen kişi personel değil veya pasif");
  if (sellerRaw && sellerRaw !== "NONE" && !(await isStaff(db, sellerRaw, "sales"))) return fail("Seçilen kişi satış temsilcisi değil veya pasif");
  const sellerId = sellerRaw === "NONE" ? null : sellerRaw || ((await isStaff(db, me.id, "sales")) ? me.id : null);
  const res = await resolveBulkRows(rows, firmMap);
  const bad = res.rows.filter((x) => x.errors.length);
  if (bad.length) return fail(`${bad.length} satırda sorun var (ilk: ${bad[0].i + 1}. satır, ${bad[0].errors[0]}). Önizlemede kırmızı satırları düzeltin.`);
  let created = 0, newCustomers = 0;
  const ids: string[] = [];
  const newByPhone = new Map<string, string>(); // aynı dosyada aynı telefon iki kez geçerse tek müşteri
  for (const x of res.rows) {
    await db.$transaction(async (tx) => {
      let customerId = x.existing?.id ?? (x.phone ? newByPhone.get(x.phone) : undefined) ?? null;
      let partnerId = FEATURES.partner ? (x.existing ? x.existing.partnerId : x.partnerId) : null;
      if (!customerId) {
        const last = await tx.customer.aggregate({ _max: { customerNo: true } });
        const c = await tx.customer.create({
          data: { customerNo: await withFloor(tx, "customerNo", (last._max.customerNo ?? 0) + 1), name: x.r.ad.trim(), phone: x.phone, partnerId: x.partnerId, addresses: { create: { isPrimary: true, city: x.r.il.trim(), district: x.r.ilce.trim(), addressNote: x.r.adres?.trim() || null } } },
        });
        customerId = c.id; partnerId = FEATURES.partner ? c.partnerId : null;
        if (x.phone) newByPhone.set(x.phone, c.id);
        newCustomers++;
      }
      const address = await tx.customerAddress.findFirst({ where: { customerId, isPrimary: true, deletedAt: null } });
      const wo = await tx.workOrder.create({
        data: { orderNo: await nextOrderNo(tx), customerId, partnerId, addressId: address?.id, addressSnapshot: snapshotOf(address as never), serviceId: x.service!.id, technicianId, sellerId, createdById: me.id, status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt: x.scheduledAt!, description: x.r.aciklama?.trim() || null },
      });
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, "Toplu ekleme");
      if (technicianId) await woEvent(tx, wo.id, me.id, EVENT.ASSIGNED, null);
      ids.push(wo.id);
    });
    created++;
  }
  await audit(me, "BULK_CREATE", "WorkOrder", { label: "Toplu servis", count: created });
  notifyAssigned(technicianId, ids, me.id);
  return done(`${created} servis oluşturuldu (${newCustomers} yeni müşteri)`, "/is-emirleri/tum");
}

// ───────────────────────── [MÜŞTERİ 10b] servis alanları ─────────────────────────

/** İş başına en çok fotoğraf: Ayarlar'dan (woMaxPhotos), varsayılan 4. */
async function maxPhotos() {
  const v = Number(await getSetting<number>("woMaxPhotos", 4));
  return Number.isFinite(v) && v >= 1 && v <= 20 ? Math.floor(v) : 4;
}

/** [10b.8] "İşe başladım": başlama anı (Wolvox SERVIS_FIS_ISLEMLERI.BSL_TARIHI). Teknisyen kendi açık işinde ya da düzenleme yetkisiyle. */
export async function startWork(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!OPEN.includes(wo.status)) throw new UserError("Bu servis açık değil");
    if (!isOwnOpen(me, wo) && !can(me, "workorders.edit")) throw new UserError("Bu servisi başlatma yetkiniz yok");
    const undo = fd.get("undo") === "1";
    if (!undo && wo.startedAt) throw new UserError("Servis zaten başlatılmış");
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data: { startedAt: undo ? null : new Date() } });
      await woEvent(tx, id, me.id, undo ? EVENT.EDITED : EVENT.STARTED, undo ? "Başlama kaydı geri alındı" : null);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} ${undo ? "başlama geri alındı" : "işe başlandı"}`, customerId: wo.customerId });
  });
  return done(fd.get("undo") === "1" ? "Başlama kaydı geri alındı" : "İşe başlandı");
}

/** [10b.9] Arıza tespiti (müşterinin bildirdiği arızadan ayrı) */
export async function saveDiagnosis(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (wo.status === "CANCELLED" || (wo.status === "COMPLETED" && !me.isSuper)) throw new UserError("Bu serviste tespit değiştirilemez");
    if (!isOwnOpen(me, wo) && !can(me, "workorders.edit")) throw new UserError("Tespit yazma yetkiniz yok");
    const diagnosis = optStr(fd, "diagnosis")?.slice(0, 4000) ?? null;
    if (diagnosis === wo.diagnosis) return;
    await db.workOrder.update({ where: { id }, data: { diagnosis } });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} arıza tespiti`, customerId: wo.customerId, changes: [{ field: "diagnosis", label: "Arıza tespiti", before: wo.diagnosis, after: diagnosis }] });
  });
  return done("Tespit kaydedildi");
}

/**
 * [10b.17] Müşteriden dijital imza: imza alanında çizilen resim (PNG) sunucuya kaydedilir, adıyla ve anıyla birlikte
 * servis formunda görünür. Yeniden imza eskisinin yerine geçer.
 */
export async function saveSignature(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (wo.status === "CANCELLED" || (wo.status === "COMPLETED" && !me.isSuper)) throw new UserError("Bu servise imza alınamaz");
    if (!isOwnOpen(me, wo) && !can(me, "workorders.edit") && !(wo.technicianId === me.id && wo.status === "DONE")) throw new UserError("İmza alma yetkiniz yok");
    const name = str(fd, "signedName").trim().slice(0, 120);
    if (name.length < 2) throw new UserError("İmzalayanın adını yazın");
    const url = await signatureFile(str(fd, "signature"));
    const old = wo.signatureUrl;
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data: { signatureUrl: url, signedName: name, signedAt: new Date() } });
      await woEvent(tx, id, me.id, EVENT.SIGNED, name);
    });
    // önceki imza dosyası kanıt olarak saklanır
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} müşteri imzası (${name})${old ? ` · önceki imza saklandı: ${old}` : ""}`, customerId: wo.customerId });
  });
  return done("İmza kaydedildi");
}

export async function clearSignature(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!wo.signatureUrl) return;
    if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Kapanmış servisin imzası silinemez");
    if (wo.status === "DONE" && !can(me, "workorders.complete")) throw new UserError("Yapılmış servisin imzasını yalnız tamamlama yetkisi olan siler");
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data: { signatureUrl: null, signedName: null, signedAt: null } });
      await woEvent(tx, id, me.id, EVENT.EDITED, "Müşteri imzası silindi");
    });
    // imza dosyası kanıt olarak saklanır (yalnız işten bağı kalkar)
    await audit(me, "DELETE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} müşteri imzası silindi (${wo.signedName ?? ""}, dosya saklandı: ${wo.signatureUrl})`, customerId: wo.customerId });
  });
  return done("İmza silindi");
}

/**
 * [10b.13] Kalemi garanti kapsamına al / çıkar. Garantili kalem müşteriye 0 TL yazılır (fiyatı listPrice'ta saklanır),
 * ürünün alış maliyeti kâr raporunda gider olarak kalır.
 */
export async function setItemWarranty(fd: FormData) {
  const me = await requireUser();
  const itemId = str(fd, "id");
  const on = fd.get("on") === "1";
  await attempt(async () => {
    const item = await db.workOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.fromSale) throw new UserError("Satıştan gelen ürün servis içinde değiştirilemez");
    if (item.warranty === on) return;
    const wo = await loadWo(item.workOrderId);
    await guardItems(me, wo);
    if (!can(me, "workorders.items")) throw new UserError("Fiyat değiştirme yetkiniz yok");
    await db.$transaction(async (tx) => {
      await tx.workOrderItem.update({ where: { id: itemId }, data: on ? { warranty: true, listPrice: item.unitPrice, unitPrice: 0 } : { warranty: false, unitPrice: item.listPrice ?? item.unitPrice, listPrice: null } });
      await recalcWorkOrder(tx, wo.id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, wo.id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${item.name} ${on ? "garanti kapsamına alındı (0 TL)" : `garantiden çıkarıldı (${tl(item.listPrice ?? item.unitPrice)})`}`);
    });
    await audit(me, "UPDATE", "WorkOrderItem", { entityId: itemId, label: `#${wo.orderNo} · ${item.name} · ${on ? "garanti" : "garanti dışı"}`, customerId: wo.customerId });
  });
  return done(on ? "Kalem garanti kapsamına alındı" : "Kalem garantiden çıkarıldı");
}

/** [MÜŞTERİ 10b.18] Servis formu WhatsApp'ta hazır mesaj + süreli PDF bağlantısıyla açıldı: kaydedilir. */
export async function logWorkOrderWhatsApp(id: string, to: string | null) {
  const me = await requireUser();
  const wo = await db.workOrder.findUnique({ where: { id } });
  if (!wo || !canSee(me, wo, { printForm: true })) return;
  const num = to ? to.replace(/\D/g, "").slice(0, 15) : null;
  await db.docSendLog.create({ data: { refType: "WorkOrder", refId: wo.id, channel: "WHATSAPP", to: num, status: "GONDERILDI", note: "WhatsApp'ta servis formu bağlantısıyla açıldı", userId: me.id } });
  await db.$transaction((tx) => woEvent(tx, wo.id, me.id, EVENT.SHARED, "Servis formu WhatsApp'la paylaşıldı"));
  await audit(me, "UPDATE", "WorkOrder", { entityId: wo.id, label: `Servis ${wo.orderNo} · servis formu WhatsApp'la paylaşıldı`, customerId: wo.customerId });
}
