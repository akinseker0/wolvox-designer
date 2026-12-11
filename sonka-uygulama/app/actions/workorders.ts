"use server";
// İş emri işlemleri (02-is-emirleri.md, 03-teknisyen-saha.md, 23-arayuz-kodu-bulgulari.md: wo-detail, wo-items, wo-assign)
import { redirect } from "next/navigation";
import type { InvoiceFlag, PaymentMethod, PhotoType, Prisma, WorkOrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requirePerm, requireUser, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { addMonths, n, normPhone, num, optNum, optStr, parseDate, str, tl } from "@/lib/format";
import { cashMove, centerCashboxId, nextOrderNo, paymentTarget, recalcWorkOrder, techCashboxId, woEvent, woPaid } from "@/lib/ledger";
import { canSee, EVENT, isOwnOpen, OPEN, syncAllItems, syncItemStock } from "@/lib/wo";
import { readAddress } from "@/components/address";
import { removeUpload, saveUpload } from "@/lib/upload";

type Tx = Prisma.TransactionClient;
const MAX_PHOTOS = 4;

async function loadWo(id: string) {
  const wo = await db.workOrder.findUnique({ where: { id }, include: { service: true, customer: true } });
  if (!wo) throw new UserError("İş emri bulunamadı");
  return wo;
}

async function guardSee(me: CurrentUser, id: string) {
  const wo = await loadWo(id);
  if (!canSee(me, wo)) throw new UserError("Bu iş emrini görme yetkiniz yok");
  return wo;
}

function snapshotOf(a: Record<string, unknown> | null) {
  if (!a) return undefined;
  const { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } = a;
  return { city, district, neighborhood, avenue, street, apartmentName, buildingNo, floor, apartmentNo, addressNote, lat, lng, label } as Prisma.InputJsonValue;
}

/** "Yeni adres gir" seçildiyse müşteriye adres ekler, adres id'sini döner */
async function resolveAddress(tx: Tx, fd: FormData, customerId: string, field: string, prefix: string): Promise<string | null> {
  const v = str(fd, field);
  if (v === "NEW") {
    const a = readAddress(fd, prefix);
    if (!a.city || !a.district) throw new UserError("Yeni adres için il ve ilçe zorunlu");
    const created = await tx.customerAddress.create({ data: { ...a, customerId, label: optStr(fd, prefix + "label") ?? (prefix ? "Yeni montaj adresi" : "Ek adres") } });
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
  const scheduledAt = parseDate(str(fd, "scheduledAt"));
  if (!customerId) return fail("Müşteri seçin");
  if (!serviceId) return fail("Hizmet seçin");
  if (!scheduledAt) return fail("Planlanan tarihi seçin");
  const id = await attempt(async () => {
    return db.$transaction(async (tx) => {
      const customer = await tx.customer.findUniqueOrThrow({ where: { id: customerId } });
      const service = await tx.service.findUniqueOrThrow({ where: { id: serviceId } });
      const addressId = await resolveAddress(tx, fd, customerId, "addressId", "");
      const targetAddressId = service.needsTargetAddress ? await resolveAddress(tx, fd, customerId, "targetAddressId", "t_") : null;
      if (service.needsTargetAddress && !targetAddressId) throw new UserError("Nakil / devir için yeni montaj adresini seçin");
      const address = addressId ? await tx.customerAddress.findUnique({ where: { id: addressId } }) : null;
      const technicianId = optStr(fd, "technicianId");
      if (technicianId && !can(me, "workorders.assign")) throw new UserError("Teknisyen atama yetkiniz yok");
      const sellerRaw = str(fd, "sellerId");
      const deviceId = optStr(fd, "customerDeviceId");
      const wo = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId, partnerId: customer.partnerId, addressId, addressSnapshot: snapshotOf(address as never),
          targetAddressId, customerDeviceId: deviceId, serviceId, technicianId, sellerId: sellerRaw === "NONE" ? null : sellerRaw || me.id,
          createdById: me.id, status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt, description: optStr(fd, "description"),
          saleId: optStr(fd, "saleId"), rentalId: optStr(fd, "rentalId"), reminderId: optStr(fd, "reminderId"),
        },
      });
      // Hizmetin varsayılan fiyatı ilk kalem olarak gelir (tahmin: Sonka'da kalemleri teknisyen ekliyor; fiyatlı hizmet kolaylık için eklenir)
      if (service.defaultPrice && n(service.defaultPrice) > 0 && fd.get("addServiceItem") === "on") {
        await tx.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: service.id, name: service.name, quantity: 1, unitPrice: service.defaultPrice } });
        await recalcWorkOrder(tx, wo.id);
      }
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, optStr(fd, "description"));
      if (technicianId) {
        const t = await tx.user.findUnique({ where: { id: technicianId }, select: { name: true } });
        await woEvent(tx, wo.id, me.id, EVENT.ASSIGNED, t?.name);
      }
      const reminderId = optStr(fd, "reminderId");
      if (reminderId) await tx.maintenanceReminder.update({ where: { id: reminderId }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
      return wo.id;
    });
  });
  await audit(me, "CREATE", "WorkOrder", { entityId: id, customerId });
  return done("İş emri oluşturuldu", `/is-emirleri/${id}`);
}

export async function updateWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    const closed = wo.status === "DONE" || wo.status === "COMPLETED";
    const scheduledAt = parseDate(str(fd, "scheduledAt"));
    if (!scheduledAt) throw new UserError("Planlanan tarihi seçin");
    await db.$transaction(async (tx) => {
      const addressId = (await resolveAddress(tx, fd, wo.customerId, "addressId", "")) ?? wo.addressId;
      const address = addressId ? await tx.customerAddress.findUnique({ where: { id: addressId } }) : null;
      const sellerRaw = str(fd, "sellerId");
      const data: Prisma.WorkOrderUncheckedUpdateInput = {
        addressId, addressSnapshot: snapshotOf(address as never), customerDeviceId: optStr(fd, "customerDeviceId"),
        serviceId: str(fd, "serviceId") || wo.serviceId, sellerId: sellerRaw === "NONE" || !sellerRaw ? null : sellerRaw,
        scheduledAt, description: optStr(fd, "description"), notes: optStr(fd, "notes"),
      };
      const techRaw = str(fd, "technicianId");
      let techChanged = false;
      if (!closed && fd.has("technicianId") && can(me, "workorders.assign")) {
        const technicianId = techRaw || null;
        if (technicianId !== wo.technicianId) {
          techChanged = true;
          data.technicianId = technicianId;
          if (wo.status === "CENTER" || wo.status === "ASSIGNED") data.status = technicianId ? "ASSIGNED" : "CENTER";
        }
      }
      await tx.workOrder.update({ where: { id }, data });
      if (techChanged) {
        await syncAllItems(tx, id, me.id);
        const t = techRaw ? await tx.user.findUnique({ where: { id: techRaw }, select: { name: true } }) : null;
        await woEvent(tx, id, me.id, t ? EVENT.ASSIGNED : EVENT.CENTER, t?.name ?? null);
      }
      if (+(wo.scheduledAt ?? 0) !== +scheduledAt) await woEvent(tx, id, me.id, EVENT.RESCHEDULED, null);
      await woEvent(tx, id, me.id, EVENT.EDITED, null);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo}`, customerId: wo.customerId });
  });
  return done("İş emri kaydedildi", `/is-emirleri/${id}`);
}

// ───────────────────────── Atama / plan / durum ─────────────────────────

async function assignOne(tx: Tx, me: CurrentUser, id: string, technicianId: string | null) {
  const wo = await tx.workOrder.findUnique({ where: { id } });
  if (!wo) throw new UserError("İş emri bulunamadı");
  if (!OPEN.includes(wo.status)) throw new UserError(`#${wo.orderNo} açık bir iş değil; atama yalnız açık işlerde yapılır`);
  if (wo.technicianId === technicianId) return false;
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
    if (!can(me, "workorders.assign") && !handOver) throw new UserError("Teknisyen atama yetkiniz yok");
    await db.$transaction((tx) => assignOne(tx, me, id, technicianId));
  });
  return done(technicianId ? "Teknisyen atandı" : "İş merkeze alındı");
}

export async function returnWorkOrderToCenter(fd: FormData) {
  const me = await requirePerm("workorders.assign");
  const id = str(fd, "id");
  await attempt(() => db.$transaction((tx) => assignOne(tx, me, id, null)));
  return done("İş merkez havuzuna alındı");
}

export async function bulkAssignWorkOrders(fd: FormData) {
  const me = await requirePerm("workorders.assign");
  const ids = fd.getAll("ids").map(String).filter(Boolean);
  if (!ids.length) return fail("Önce iş seçin");
  const mode = str(fd, "mode");
  const technicianId = mode === "center" ? null : optStr(fd, "technicianId");
  if (mode !== "center" && !technicianId) return fail("Teknisyen seçin");
  const changed = await attempt(() => db.$transaction(async (tx) => {
    let c = 0;
    for (const id of ids) if (await assignOne(tx, me, id, technicianId)) c++;
    return c;
  }));
  await audit(me, "UPDATE", "WorkOrder", { label: technicianId ? "Toplu atama" : "Toplu merkeze alma", count: changed });
  return done(`${changed} iş ${technicianId ? "atandı" : "merkeze alındı"}`);
}

/** Listede plan tarihi değişince otomatik kaydeder */
export async function rescheduleWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.edit", "workorders.assign");
  const id = str(fd, "id");
  const scheduledAt = parseDate(str(fd, "scheduledAt"));
  if (!scheduledAt) return fail("Tarih seçin");
  await attempt(() => db.$transaction(async (tx) => {
    await tx.workOrder.update({ where: { id }, data: { scheduledAt } });
    await woEvent(tx, id, me.id, EVENT.RESCHEDULED, null);
  }));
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
    if (!OPEN.includes(wo.status)) throw new UserError("Yalnız açık işler ertelenir veya iptal edilir");
    if (!statusNote) throw new UserError(status === "CANCELLED" ? "İptal sebebini yazın" : "Erteleme nedenini yazın");
    if (status === "POSTPONED") {
      if (!can(me, "workorders.assign") && !isOwnOpen(me, wo)) throw new UserError("Bu işi erteleme yetkiniz yok");
      const scheduledAt = parseDate(str(fd, "scheduledAt"));
      if (!scheduledAt) throw new UserError("Yeni planlanan tarihi seçin");
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: "POSTPONED", statusNote, scheduledAt } });
        await woEvent(tx, id, me.id, EVENT.POSTPONED, statusNote);
      });
    } else if (status === "CANCELLED") {
      if (!can(me, "workorders.assign")) throw new UserError("İptal yetkiniz yok");
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: "CANCELLED", statusNote, cancelReason: statusNote } });
        await syncAllItems(tx, id, me.id); // araçtan düşen ürünler geri döner (tahmin)
        await woEvent(tx, id, me.id, EVENT.CANCELLED, statusNote);
      });
    } else if (status === "ASSIGNED" || status === "CENTER") {
      // Ertelenmiş işi tekrar aktif yap
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { status: wo.technicianId ? "ASSIGNED" : "CENTER", statusNote: null } });
        await woEvent(tx, id, me.id, wo.technicianId ? EVENT.ASSIGNED : EVENT.CENTER, "Erteleme kaldırıldı");
      });
    } else throw new UserError("Geçersiz durum");
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} · ${status}`, customerId: wo.customerId });
  });
  return done(status === "CANCELLED" ? "İş iptal edildi" : status === "POSTPONED" ? "İş ertelendi" : "İş tekrar aktif");
}

// ───────────────────────── Kalemler ─────────────────────────

async function guardItems(me: CurrentUser, wo: Awaited<ReturnType<typeof loadWo>>) {
  if (!canSee(me, wo)) throw new UserError("Bu iş emrini görme yetkiniz yok");
  if (wo.status === "CANCELLED") throw new UserError("İptal edilmiş işte kalem değişmez");
  if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Tamamlanan işte kalem değiştirmek için işi yeniden açın");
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
      ? await db.product.findUnique({ where: { id: catalogId }, select: { name: true, salePrice: true } })
      : await db.service.findUnique({ where: { id: catalogId }, select: { name: true, defaultPrice: true } });
    if (!cat) throw new UserError("Ürün / hizmet seçin");
    if (kind === "PRODUCT" && !wo.technicianId) throw new UserError("Ürün eklemek için önce teknisyen atayın (ürün teknisyenin aracından düşer)");
    const price = optNum(fd, "unitPrice") ?? n("salePrice" in cat ? cat.salePrice : cat.defaultPrice);
    await db.$transaction(async (tx) => {
      const item = await tx.workOrderItem.create({ data: { workOrderId: id, kind, catalogId, name: cat.name, quantity, unitPrice: price } });
      await syncItemStock(tx, item.id, me.id);
      await recalcWorkOrder(tx, id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${cat.name} eklendi · ${quantity} × ${tl(price)}`);
    });
  });
  return done("Kalem eklendi");
}

export async function updateWorkOrderItem(fd: FormData) {
  const me = await requireUser();
  const itemId = str(fd, "id");
  await attempt(async () => {
    const item = await db.workOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.fromSale) throw new UserError("Satıştan gelen ürün iş içinde değiştirilemez");
    const wo = await loadWo(item.workOrderId);
    await guardItems(me, wo);
    const quantity = num(fd, "quantity");
    const unitPrice = num(fd, "unitPrice");
    if (quantity <= 0) throw new UserError("Miktar sıfırdan büyük olmalı");
    if (unitPrice < 0) throw new UserError("Fiyat negatif olamaz");
    await db.$transaction(async (tx) => {
      await tx.workOrderItem.update({ where: { id: itemId }, data: { quantity, unitPrice } });
      await syncItemStock(tx, itemId, me.id);
      await recalcWorkOrder(tx, wo.id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, wo.id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${item.name}: ${n(item.quantity)} × ${tl(item.unitPrice)} → ${quantity} × ${tl(unitPrice)}`);
    });
  });
  return done("Kalem kaydedildi");
}

export async function removeWorkOrderItem(fd: FormData) {
  const me = await requireUser();
  const itemId = str(fd, "id");
  await attempt(async () => {
    const item = await db.workOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new UserError("Kalem bulunamadı");
    if (item.fromSale) throw new UserError("Satıştan gelen ürün iş içinde kaldırılamaz");
    const wo = await loadWo(item.workOrderId);
    await guardItems(me, wo);
    await db.$transaction(async (tx) => {
      await syncItemStock(tx, itemId, me.id, { remove: true });
      await tx.workOrderItem.delete({ where: { id: itemId } });
      await recalcWorkOrder(tx, wo.id);
      const closed = wo.status === "DONE" || wo.status === "COMPLETED";
      await woEvent(tx, wo.id, me.id, closed ? EVENT.CORRECTION : EVENT.ITEM, `${item.name} kaldırıldı`);
    });
  });
  return done("Kalem kaldırıldı");
}

// ───────────────────────── Fotoğraf ─────────────────────────

export async function uploadWorkOrderPhoto(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "workOrderId");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (wo.status === "CANCELLED" || wo.status === "COMPLETED") throw new UserError("Bu işe fotoğraf eklenemez");
    if (!can(me, "workorders.edit") && !isOwnOpen(me, wo)) throw new UserError("Fotoğraf ekleme yetkiniz yok");
    const count = await db.workOrderPhoto.count({ where: { workOrderId: id } });
    const files = fd.getAll("photo").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (!files.length) throw new UserError("Fotoğraf seçin");
    if (count + files.length > MAX_PHOTOS) throw new UserError(`En fazla ${MAX_PHOTOS} fotoğraf eklenebilir`);
    const type = (["INSTALL", "MOUNT", "FILTER", "OTHER"].includes(str(fd, "type")) ? str(fd, "type") : "OTHER") as PhotoType;
    for (const f of files) {
      const url = await saveUpload(f, "is-emri").catch((e: Error) => { throw new UserError(e.message); });
      await db.workOrderPhoto.create({ data: { workOrderId: id, type, url, uploadedById: me.id } });
    }
    await db.$transaction((tx) => woEvent(tx, id, me.id, EVENT.PHOTO, `${files.length} fotoğraf eklendi`));
  });
  return done("Fotoğraf eklendi");
}

export async function deleteWorkOrderPhoto(fd: FormData) {
  const me = await requireUser();
  const photo = await db.workOrderPhoto.findUnique({ where: { id: str(fd, "id") }, include: { workOrder: true } });
  if (!photo) return fail("Fotoğraf bulunamadı");
  const own = isOwnOpen(me, photo.workOrder) && photo.uploadedById === me.id;
  if (!own && !can(me, "workorders.deletePhoto")) return fail("Fotoğraf silme yetkiniz yok");
  if (photo.workOrder.status === "COMPLETED" && !me.isSuper) return fail("Tamamlanan işin fotoğrafı silinemez");
  await db.workOrderPhoto.delete({ where: { id: photo.id } });
  await removeUpload(photo.url);
  await audit(me, "DELETE", "WorkOrderPhoto", { entityId: photo.id, label: `#${photo.workOrder.orderNo} fotoğraf`, customerId: photo.workOrder.customerId });
  return done("Fotoğraf silindi");
}

// ───────────────────────── İşi bitir (teknisyen) ─────────────────────────

export async function markWorkDone(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!OPEN.includes(wo.status)) throw new UserError("Bu iş zaten kapatılmış");
    if (!isOwnOpen(me, wo) && !can(me, "workorders.complete", "workorders.edit")) throw new UserError("Bu işi bitirme yetkiniz yok");
    const photos = await db.workOrderPhoto.count({ where: { workOrderId: id } });
    if (photos < 1) throw new UserError("İşi bitirmek için en az 1 fotoğraf ekleyin");
    const total = n(wo.totalAmount);
    const paid = await woPaid(db, id);
    const due = Math.max(0, Math.round((total - paid) * 100) / 100);
    const cash = num(fd, "collectedAmount");
    if (cash < 0) throw new UserError("Tutar negatif olamaz");
    if (cash - due > 0.009) throw new UserError(`Alınan nakit, alınacak tutardan (${tl(due)}) fazla olamaz`);
    const rest = Math.round((due - cash) * 100) / 100;
    const rm = str(fd, "remainderMethod");
    const partnerJob = !!wo.partnerId;
    let remainderMethod: PaymentMethod | null = null;
    if (rest > 0.009) {
      if (partnerJob) remainderMethod = "OPEN";
      else if (rm === "TRANSFER" || rm === "CARD" || rm === "OPEN") remainderMethod = rm;
      else throw new UserError(`Kalan ${tl(rest)} için ödeme şeklini seçin`);
    }
    const gpsLat = optNum(fd, "gpsLat"), gpsLng = optNum(fd, "gpsLng"), gpsAccuracy = optNum(fd, "gpsAccuracy");
    await db.$transaction(async (tx) => {
      if (cash > 0) {
        const cashboxId = wo.technicianId ? await techCashboxId(tx, wo.technicianId) : await centerCashboxId(tx);
        const p = await tx.payment.create({ data: { workOrderId: id, amount: cash, method: "CASH", cashboxId, createdById: me.id, note: `${wo.orderNo} tahsilat (nakit)` } });
        await cashMove(tx, { cashboxId, amount: cash, method: "CASH", kind: "TAHSILAT", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} tahsilat (nakit)`, userId: me.id });
        void p;
      }
      await tx.workOrder.update({
        where: { id },
        data: { status: "DONE", doneAt: new Date(), remainderMethod, closeNote: optStr(fd, "closeNote"), gpsLat, gpsLng, gpsAccuracy, technicianId: wo.technicianId ?? (can(me, "staff.technician") ? me.id : null) },
      });
      if (gpsLat && gpsLng && fd.get("saveToCustomer") === "on" && wo.addressId) {
        await tx.customerAddress.update({ where: { id: wo.addressId }, data: { lat: gpsLat, lng: gpsLng, geoPrecision: "EXACT", geoSource: "TECHNICIAN" } });
      }
      // Nakil / devir: cihaz ve açık bakım hatırlatmaları yeni adrese geçer
      if (wo.service.needsTargetAddress && wo.targetAddressId) {
        await tx.customerDevice.updateMany({ where: { customerId: wo.customerId, ...(wo.customerDeviceId ? { id: wo.customerDeviceId } : { addressId: wo.addressId }) }, data: { addressId: wo.targetAddressId } });
        await tx.maintenanceReminder.updateMany({ where: { customerId: wo.customerId, status: "OPEN", addressId: wo.addressId }, data: { addressId: wo.targetAddressId } });
      }
      const parts = [cash > 0 ? `Nakit ${tl(cash)} alındı` : null, rest > 0.009 ? `Kalan ${tl(rest)} · ${partnerJob ? "partner tahsil edecek" : { TRANSFER: "Havale", CARD: "Kredi kartı", OPEN: "Açık hesap" }[remainderMethod!]}` : null];
      await woEvent(tx, id, me.id, EVENT.DONE, parts.filter(Boolean).join(" · ") || null);
    });
  });
  return done("İş bitirildi");
}

/** "Buradayım, konumu kaydet" — telefon konumu müşteri adresine yazılır */
export async function saveWorkOrderLocation(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const lat = optNum(fd, "gpsLat"), lng = optNum(fd, "gpsLng");
  if (!lat || !lng) return fail("Konum alınamadı; telefonda konum iznini açın");
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!wo.addressId) throw new UserError("İşte adres yok");
    await db.$transaction(async (tx) => {
      await tx.customerAddress.update({ where: { id: wo.addressId! }, data: { lat, lng, geoPrecision: "EXACT", geoSource: "TECHNICIAN" } });
      await woEvent(tx, id, me.id, EVENT.LOCATION, null);
    });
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

async function writeEarnings(tx: Tx, wo: { id: string; orderNo: number; technicianId: string | null; partnerId: string | null }, fd: FormData) {
  const rows = readFees(fd);
  const services = await tx.service.findMany({ where: { id: { in: rows.map((r) => r.serviceId).filter(Boolean) as string[] } } });
  const lines = rows.map((r) => ({ serviceId: r.serviceId, label: r.serviceId ? `Hizmet · ${services.find((s) => s.id === r.serviceId)?.name ?? ""}` : r.label, amount: r.amount }));
  const techTotal = lines.reduce((s, l) => s + l.amount, 0);
  const companyShare = optNum(fd, "companyShare");
  const sellerId = optStr(fd, "sellerId");
  const sellerFee = optNum(fd, "sellerFee") ?? 0;
  if (wo.partnerId && (companyShare == null || companyShare < 0)) throw new UserError("Partner işinde partnerden alınacak payı girin");
  if (techTotal > 0 && !wo.technicianId) throw new UserError("Teknisyen hakedişi için işte teknisyen olmalı");
  if (sellerFee > 0 && !sellerId) throw new UserError("Prim için satıcı seçin");
  if (techTotal > 0) {
    await tx.earning.create({ data: { type: "IS_EMRI", userId: wo.technicianId, workOrderId: wo.id, amount: techTotal, note: lines.map((l) => l.label).join(", "), lines: { create: lines } } });
  }
  if (sellerFee > 0) await tx.earning.create({ data: { type: "SATICI_PRIMI", userId: sellerId, workOrderId: wo.id, amount: sellerFee, note: `Satıcı primi #${wo.orderNo}` } });
  if (wo.partnerId && companyShare) await tx.earning.create({ data: { type: "FIRMA_PAYI", partnerId: wo.partnerId, workOrderId: wo.id, amount: companyShare, note: `Firma payı #${wo.orderNo}` } });
  await tx.workOrder.update({
    where: { id: wo.id },
    data: { feeServiceId: lines[0]?.serviceId ?? null, feeAmount: techTotal || null, feeName: lines[0]?.label ?? null, companyShare, sellerId: sellerId ?? undefined, sellerFee: sellerFee || null },
  });
  const sellerName = sellerId ? (await tx.user.findUnique({ where: { id: sellerId }, select: { name: true } }))?.name : null;
  return [techTotal > 0 ? `Teknisyen hakedişi ${tl(techTotal)} (${lines.map((l) => l.label.replace("Hizmet · ", "")).join(", ")})` : null, sellerFee > 0 ? `Satıcı primi ${tl(sellerFee)} (${sellerName})` : null, wo.partnerId && companyShare ? `Firma payı ${tl(companyShare)}` : null].filter(Boolean).join(" · ");
}

export async function completeWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.complete");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (wo.status !== "DONE") throw new UserError("Yalnız yapılmış (teknisyenin bitirdiği) iş tamamlanır");
    await db.$transaction(async (tx) => {
      const summary = await writeEarnings(tx, wo, fd);
      await tx.workOrder.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date(), closeNote: optStr(fd, "closeNote") ?? wo.closeNote } });
      // Periyodik bakım: hizmette periyot varsa bitiş + N ay hatırlatma (aynı adreste tek açık hatırlatma)
      if (wo.service.maintenanceMonths) {
        const addressId = wo.targetAddressId ?? wo.addressId;
        const due = addMonths(wo.doneAt ?? new Date(), wo.service.maintenanceMonths);
        const open = await tx.maintenanceReminder.findFirst({ where: { customerId: wo.customerId, addressId, status: "OPEN" } });
        if (open) await tx.maintenanceReminder.update({ where: { id: open.id }, data: { dueDate: due, sourceWorkOrderId: id } });
        else await tx.maintenanceReminder.create({ data: { customerId: wo.customerId, addressId, dueDate: due, sourceWorkOrderId: id } });
      }
      await woEvent(tx, id, me.id, EVENT.COMPLETED, summary || null);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} tamamlandı`, customerId: wo.customerId });
  });
  return done("İş tamamlandı");
}

/** Hakediş düzelt: ödenmemiş hakedişleri yeniden yazar */
export async function updateWorkOrderFees(fd: FormData) {
  const me = await requirePerm("workorders.fixEarnings");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (wo.status !== "COMPLETED") throw new UserError("Hakediş yalnız tamamlanmış işte düzeltilir");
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
      await woEvent(tx, id, me.id, EVENT.EARNING_REMOVED, "İş Yapıldı durumuna döndü");
    });
    await audit(me, "DELETE", "Earning", { entityId: id, label: `#${wo.orderNo} hakediş silindi`, customerId: wo.customerId });
  });
  return done("Hakediş silindi; iş Yapıldı durumunda");
}

// ───────────────────────── Tahsilat ─────────────────────────

export async function collectReceivable(fd: FormData) {
  const me = await requireUser();
  const id = str(fd, "id");
  const amount = num(fd, "amount");
  const method = str(fd, "paymentMethod") as PaymentMethod;
  await attempt(async () => {
    const wo = await guardSee(me, id);
    if (!can(me, "workorders.collect", "finance.receivables") && !(wo.technicianId === me.id && can(me, "workorders.own"))) throw new UserError("Tahsilat yetkiniz yok");
    if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Tahsilat yapılmış işte alınır; açık işte nakit 'İşi bitir' ile girilir");
    if (!(amount > 0)) throw new UserError("Tutar girin");
    if (!["CASH", "CARD", "TRANSFER"].includes(method)) throw new UserError("Ödeme şeklini seçin");
    const rem = n(wo.totalAmount) - (await woPaid(db, id));
    if (amount - rem > 0.009) throw new UserError(`Kalan alacak ${tl(rem)}; daha fazlası alınamaz`);
    const isTech = can(me, "staff.technician") && !can(me, "finance.allCash");
    await db.$transaction(async (tx) => {
      const target = await paymentTarget(tx, method, { userId: me.id, isTechnician: isTech, posDeviceId: optStr(fd, "posDeviceId"), bankId: optStr(fd, "bankId") });
      const note = optStr(fd, "note") ?? `${wo.orderNo} tahsilat`;
      await tx.payment.create({ data: { workOrderId: id, amount, method, cashboxId: target.cashboxId, bankAccountId: target.bankAccountId, posDeviceId: optStr(fd, "posDeviceId"), note, createdById: me.id } });
      await cashMove(tx, { ...target, amount, method, kind: "TAHSILAT", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} · ${note}`, userId: me.id });
      await woEvent(tx, id, me.id, EVENT.PAYMENT, `${tl(amount)} · ${{ CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT" }[method as "CASH"]}`);
    });
    await audit(me, "CREATE", "Payment", { entityId: id, label: `#${wo.orderNo} tahsilat ${tl(amount)}`, customerId: wo.customerId });
  });
  return done("Tahsilat kaydedildi");
}

/** Partner işinde kalanı partner tahsil etti */
export async function markPartnerCollected(fd: FormData) {
  const me = await requirePerm("workorders.collect", "partners.manage");
  const id = str(fd, "id");
  await attempt(async () => {
    const wo = await loadWo(id);
    if (!wo.partnerId) throw new UserError("Bu bir partner işi değil");
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data: { partnerCollectedAt: wo.partnerCollectedAt ? null : new Date() } });
      await woEvent(tx, id, me.id, EVENT.PARTNER_COLLECTED, wo.partnerCollectedAt ? "Geri alındı" : null);
    });
  });
  return done("Kaydedildi");
}

export async function setPaymentPromise(fd: FormData) {
  await requirePerm("workorders.collect", "finance.receivables");
  const id = str(fd, "id");
  await db.workOrder.update({ where: { id }, data: { paymentPromiseDate: parseDate(str(fd, "date")) } });
  return done("Ödeme sözü kaydedildi");
}

/** Fatura kutusu: Faturalanacak / harici kesildi (numara) / faturalanmayacak */
export async function setInvoiceRequired(fd: FormData) {
  const me = await requirePerm("invoice.mark", "invoice.manual", "invoice.issue");
  const id = str(fd, "id");
  const flag = str(fd, "flag") as InvoiceFlag;
  if (!["NONE", "PENDING", "SENT", "ISSUED"].includes(flag)) return fail("Geçersiz fatura durumu");
  const externalInvoiceNo = flag === "ISSUED" ? optStr(fd, "externalInvoiceNo") : null;
  if (flag === "ISSUED" && !externalInvoiceNo) return fail("Fatura numarasını yazın");
  await db.$transaction(async (tx) => {
    await tx.workOrder.update({ where: { id }, data: { invoiceStatus: flag, externalInvoiceNo } });
    await woEvent(tx, id, me.id, EVENT.INVOICE, { NONE: "Faturalanmayacak", PENDING: "Faturalanacak", SENT: "Ödeal cihazına gönderildi", ISSUED: `Faturalandı · ${externalInvoiceNo}` }[flag]);
  });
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
    if (!["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yalnız kapanmış iş yeniden açılır");
    if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Tamamlanan işi yalnız süper admin yeniden açabilir");
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Hakedişi ödenmiş iş yeniden açılamaz");
    await db.$transaction(async (tx) => {
      const pays = await tx.payment.findMany({ where: { workOrderId: id, reversedAt: null, method: { not: "OPEN" } } });
      for (const p of pays) {
        await tx.payment.update({ where: { id: p.id }, data: { reversedAt: new Date() } });
        if (p.cashboxId || p.bankAccountId) await cashMove(tx, { cashboxId: p.cashboxId, bankAccountId: p.bankAccountId, amount: -n(p.amount), method: p.method, kind: "IADE", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} yeniden açıldı · tahsilat geri alındı`, userId: me.id });
      }
      const removed = await tx.earning.deleteMany({ where: { workOrderId: id, status: "PENDING" } });
      await tx.workOrder.update({ where: { id }, data: { status: wo.technicianId ? "ASSIGNED" : "CENTER", doneAt: null, completedAt: null, remainderMethod: null, partnerCollectedAt: null, feeAmount: null, feeName: null, feeServiceId: null, companyShare: null, sellerFee: null } });
      await woEvent(tx, id, me.id, EVENT.REOPENED, `${reason} · ${pays.length} tahsilat geri alındı · ${removed.count} hakediş kaldırıldı`);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} yeniden açıldı`, customerId: wo.customerId });
  });
  return done("İş yeniden açıldı");
}

export async function deleteWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.delete");
  const id = str(fd, "id");
  const reason = optStr(fd, "reason");
  if (!reason) return fail("Silme sebebini yazın");
  const wo = await attempt(async () => {
    const wo = await loadWo(id);
    if (["DONE", "COMPLETED"].includes(wo.status)) throw new UserError("Yapılmış iş doğrudan silinemez; önce yeniden açıp tahsilatı geri alın");
    if (await db.earning.count({ where: { workOrderId: id, status: "PAID" } })) throw new UserError("Hakedişi ödenmiş iş silinemez");
    if (await db.payment.count({ where: { workOrderId: id, reversedAt: null, method: { not: "OPEN" } } })) throw new UserError("Tahsilatı olan iş silinemez");
    const photos = await db.workOrderPhoto.findMany({ where: { workOrderId: id } });
    await db.$transaction(async (tx) => {
      const items = await tx.workOrderItem.findMany({ where: { workOrderId: id, kind: "PRODUCT" } });
      for (const i of items) await syncItemStock(tx, i.id, me.id, { remove: true });
      await tx.earning.deleteMany({ where: { workOrderId: id } });
      await tx.payment.deleteMany({ where: { workOrderId: id } });
      await tx.maintenanceReminder.updateMany({ where: { convertedWorkOrderId: id }, data: { status: "OPEN", convertedWorkOrderId: null } });
      await tx.workOrder.delete({ where: { id } });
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

/** Toplu iş emri: müşteri telefondan tanınır, yoksa açılır */
export async function createBulkWorkOrders(fd: FormData) {
  const me = await requirePerm("workorders.create");
  let rows: { ad: string; tel: string; il: string; ilce: string; adres: string; hizmet: string; tarih: string; aciklama: string }[] = [];
  try { rows = JSON.parse(str(fd, "rows")); } catch { return fail("Dosya okunamadı"); }
  if (!Array.isArray(rows) || !rows.length) return fail("Eklenecek satır yok");
  if (rows.length > 2000) return fail("Bir seferde en çok 2000 satır");
  const technicianId = optStr(fd, "technicianId");
  if (technicianId && !can(me, "workorders.assign")) return fail("Teknisyen atama yetkiniz yok");
  const sellerRaw = str(fd, "sellerId");
  const sellerId = sellerRaw === "NONE" ? null : sellerRaw || me.id;
  const services = await db.service.findMany({ where: { active: true } });
  const svc = (name: string) => services.find((s) => s.name.toLocaleLowerCase("tr") === name.trim().toLocaleLowerCase("tr"));
  const parseTr = (s: string) => {
    const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s.trim());
    return m ? parseDate(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`) : parseDate(s.trim());
  };
  let created = 0, newCustomers = 0;
  const skipped: string[] = [];
  for (const [i, r] of rows.entries()) {
    const service = svc(r.hizmet || "");
    const scheduledAt = parseTr(r.tarih || "") ?? new Date();
    if (!service) { skipped.push(`${i + 1}. satır: hizmet "${r.hizmet}" tanımlı değil`); continue; }
    const phone = normPhone(r.tel);
    await db.$transaction(async (tx) => {
      let customer = phone ? await tx.customer.findFirst({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null;
      if (!customer) {
        const last = await tx.customer.aggregate({ _max: { customerNo: true } });
        customer = await tx.customer.create({
          data: { customerNo: (last._max.customerNo ?? 0) + 1, name: r.ad.trim() || "İsimsiz", phone, addresses: { create: { isPrimary: true, city: r.il.trim() || "—", district: r.ilce.trim() || "—", addressNote: r.adres.trim() || null } } },
          include: { addresses: true },
        });
        newCustomers++;
      }
      const address = customer.addresses[0] ?? null;
      const wo = await tx.workOrder.create({
        data: { orderNo: await nextOrderNo(tx), customerId: customer.id, partnerId: customer.partnerId, addressId: address?.id, addressSnapshot: snapshotOf(address as never), serviceId: service.id, technicianId, sellerId, createdById: me.id, status: technicianId ? "ASSIGNED" : "CENTER", scheduledAt, description: r.aciklama?.trim() || null },
      });
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, "Toplu ekleme");
      if (technicianId) await woEvent(tx, wo.id, me.id, EVENT.ASSIGNED, null);
    });
    created++;
  }
  await audit(me, "BULK_CREATE", "WorkOrder", { label: "Toplu iş emri", count: created });
  return done(`${created} iş emri oluşturuldu (${newCustomers} yeni müşteri)${skipped.length ? ` · atlanan: ${skipped.slice(0, 3).join("; ")}${skipped.length > 3 ? "…" : ""}` : ""}`, "/is-emirleri/tum");
}
