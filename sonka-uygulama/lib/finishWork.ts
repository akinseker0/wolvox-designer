import "server-only";
import type { PaymentMethod, PhotoType } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { UserError } from "./action";
import { n, num, optNum, optStr, str, tl } from "./format";
import { cashMove, centerCashboxId, techCashboxId, woEvent, woPaid } from "./ledger";
import { canSee, EVENT, isOwnOpen, OPEN } from "./wo";
import { saveUpload } from "./upload";

export const MAX_PHOTOS = 4;

/**
 * İşi bitir (03-teknisyen-saha.md): nakit teknisyen kasasına, kalan için ödeme şekli, konum, nakil.
 * İş detayındaki form ve saha (internetsiz) ekranının gönderimi aynı kuralları kullanır.
 * Formda "photo" dosyaları varsa önce onlar eklenir (saha ekranı fotoğrafı kapatmayla birlikte yollar).
 */
export async function finishWork(me: CurrentUser, fd: FormData): Promise<{ orderNo: number }> {
  const id = str(fd, "id");
  const wo = await db.workOrder.findUnique({ where: { id }, include: { service: true, customer: true } });
  if (!wo) throw new UserError("İş emri bulunamadı");
  if (!canSee(me, wo)) throw new UserError("Bu iş emrini görme yetkiniz yok");
  if (!OPEN.includes(wo.status)) throw new UserError("Bu iş zaten kapatılmış");
  if (!isOwnOpen(me, wo) && !can(me, "workorders.complete", "workorders.edit")) throw new UserError("Bu işi bitirme yetkiniz yok");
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
    // Partner işinde kalanı partner tahsil eder; seçilen şekil (havale/kart/açık hesap) bilgi olarak kalır
    if (partnerJob) remainderMethod = rm === "TRANSFER" || rm === "CARD" ? rm : "OPEN";
    else if (rm === "TRANSFER" || rm === "CARD" || rm === "OPEN") remainderMethod = rm;
    else throw new UserError(`Kalan ${tl(rest)} için ödeme şeklini seçin`);
  }
  const files = fd.getAll("photo").filter((f): f is File => typeof f !== "string" && f.size > 0);
  const existing = await db.workOrderPhoto.count({ where: { workOrderId: id } });
  if (existing + files.length < 1) throw new UserError("İşi bitirmek için en az 1 fotoğraf ekleyin");
  if (existing + files.length > MAX_PHOTOS) throw new UserError(`En fazla ${MAX_PHOTOS} fotoğraf eklenebilir`);
  if (files.length) {
    const type = (["INSTALL", "MOUNT", "FILTER", "OTHER"].includes(str(fd, "photoType")) ? str(fd, "photoType") : "OTHER") as PhotoType;
    for (const f of files) {
      const url = await saveUpload(f, "is-emri").catch((e: Error) => { throw new UserError(e.message); });
      await db.workOrderPhoto.create({ data: { workOrderId: id, type, url, uploadedById: me.id } });
    }
    await db.$transaction((tx) => woEvent(tx, id, me.id, EVENT.PHOTO, `${files.length} fotoğraf eklendi`));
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
  return { orderNo: wo.orderNo };
}
