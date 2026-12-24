import "server-only";
import type { PaymentMethod, PhotoType } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { UserError } from "./action";
import { n, num, optNum, optStr, str, tl } from "./format";
import { syncCari } from "./cari-core";
import { cashMove, centerCashboxId, salePaid, techCashboxId, woEvent, woPaid } from "./ledger";
import { canSee, EVENT, isOwnOpen, OPEN, scheduleMaintenance } from "./wo";
import { saveUpload } from "./upload";
import { audit } from "./audit";
import { getSetting } from "./settings";
import { FEATURES } from "./features";
import { signatureFile } from "./signature";
import { actionAt } from "./actionTime"; // internetsiz bitirmede telefonda bitirildiği an

export const MAX_PHOTOS = 4; // varsayılan; Ayarlar'dan (woMaxPhotos) değişir

/**
 * İşi bitir (03-teknisyen-saha.md): nakit teknisyen kasasına, kalan için ödeme şekli, konum, nakil.
 * İş detayındaki form ve internetsiz iş bitirme (lib/offline.ts, woFinish) aynı kuralları kullanır.
 * Formda "photo" dosyaları varsa önce onlar eklenir (internetsiz bitirmede fotoğraf kapatmayla birlikte gelir).
 */
export async function finishWork(me: CurrentUser, fd: FormData): Promise<{ orderNo: number }> {
  const id = str(fd, "id");
  const wo = await db.workOrder.findUnique({ where: { id }, include: { service: true, customer: true } });
  if (!wo) throw new UserError("Servis bulunamadı");
  if (!canSee(me, wo)) throw new UserError("Bu servisi görme yetkiniz yok");
  if (!OPEN.includes(wo.status)) throw new UserError("Bu servis zaten kapatılmış");
  // Başkasının işini kapatmak "İşi tamamla" yetkisidir: kapatan, alınan nakdi atanmış teknisyenin kasasına yazar
  if (!isOwnOpen(me, wo) && !can(me, "workorders.complete")) throw new UserError("Bu servisi bitirme yetkiniz yok");
  const total = n(wo.totalAmount);
  const paid = await woPaid(db, id);
  const woDue = Math.max(0, Math.round((total - paid) * 100) / 100);
  // Satış montajı: bağlı satışın kalan borcu da İşi Bitir'de alınabilir (03-teknisyen-saha.md satır 114)
  const sale = wo.saleId ? await db.sale.findUnique({ where: { id: wo.saleId }, select: { id: true, saleNo: true, total: true, cancelledAt: true } }) : null;
  const saleDue = sale && !sale.cancelledAt ? Math.max(0, Math.round((n(sale.total) - (await salePaid(db, sale.id))) * 100) / 100) : 0;
  const due = Math.round((woDue + saleDue) * 100) / 100;
  const cash = num(fd, "collectedAmount");
  if (cash < 0) throw new UserError("Tutar negatif olamaz");
  if (cash - due > 0.009) throw new UserError(`Alınan nakit, alınacak tutardan (${tl(due)}) fazla olamaz`);
  // Nakit önce servise, artanı satışa yazılır; satıştan kalan borç satışın açık bakiyesi olarak durur
  const woCash = Math.min(cash, woDue);
  const saleCash = Math.round((cash - woCash) * 100) / 100;
  const rest = Math.round((woDue - woCash) * 100) / 100;
  const rm = str(fd, "remainderMethod");
  const partnerJob = FEATURES.partner && !!wo.partnerId;
  let remainderMethod: PaymentMethod | null = null;
  if (rest > 0.009) {
    // Partner işinde kalanı partner tahsil eder; seçilen şekil (havale/kart/açık hesap) bilgi olarak kalır
    if (partnerJob) remainderMethod = rm === "TRANSFER" || rm === "CARD" ? rm : "OPEN";
    else if (rm === "TRANSFER" || rm === "CARD" || rm === "OPEN") remainderMethod = rm;
    else throw new UserError(`Kalan ${tl(rest)} için ödeme şeklini seçin`);
  }
  const files = fd.getAll("photo").filter((f): f is File => typeof f !== "string" && f.size > 0);
  const existing = await db.workOrderPhoto.count({ where: { workOrderId: id } });
  if (existing + files.length < 1) throw new UserError("Servisi bitirmek için en az 1 fotoğraf ekleyin");
  const maxPhotos = Math.min(20, Math.max(1, Math.floor(Number(await getSetting<number>("woMaxPhotos", MAX_PHOTOS)) || MAX_PHOTOS)));
  if (existing + files.length > maxPhotos) throw new UserError(`En fazla ${maxPhotos} fotoğraf eklenebilir`);
  if (files.length) {
    const type = (["INSTALL", "MOUNT", "FILTER", "OTHER", "BEFORE", "AFTER"].includes(str(fd, "photoType")) ? str(fd, "photoType") : "OTHER") as PhotoType;
    for (const f of files) {
      const url = await saveUpload(f, "is-emri").catch((e: Error) => { throw new UserError(e.message); });
      await db.workOrderPhoto.create({ data: { workOrderId: id, type, url, uploadedById: me.id } });
    }
    await db.$transaction((tx) => woEvent(tx, id, me.id, EVENT.PHOTO, `${files.length} fotoğraf eklendi`));
  }
  // [MÜŞTERİ 10b.17] işi bitirirken alınan müşteri imzası (internetsizken telefonda sıraya girer)
  const sigRaw = str(fd, "signature");
  const signedName = str(fd, "signedName").trim().slice(0, 120);
  if (sigRaw && signedName.length < 2) throw new UserError("İmzalayanın adını yazın");
  const sig = sigRaw ? { signatureUrl: await signatureFile(sigRaw), signedName, signedAt: actionAt() ?? new Date() } : {};
  // [10b.8] "İşe başladım" internetsizken telefonda tutulur, kapatmayla gelir
  const st = str(fd, "startedAt") ? new Date(str(fd, "startedAt")) : null;
  const startedAt = !wo.startedAt && st && !isNaN(+st) && st <= new Date() && Date.now() - +st < 7 * 86400000 ? st : undefined;
  const gpsLat = optNum(fd, "gpsLat"), gpsLng = optNum(fd, "gpsLng"), gpsAccuracy = optNum(fd, "gpsAccuracy");
  await db.$transaction(async (tx) => {
    const cashboxId = cash > 0 ? (wo.technicianId ? await techCashboxId(tx, wo.technicianId) : await centerCashboxId(tx)) : null;
    if (woCash > 0) {
      await tx.payment.create({ data: { workOrderId: id, amount: woCash, method: "CASH", cashboxId, createdById: me.id, note: `${wo.orderNo} tahsilat (nakit)`, createdAt: actionAt() } });
      await cashMove(tx, { cashboxId: cashboxId!, amount: woCash, method: "CASH", kind: "TAHSILAT", refType: "WorkOrder", refId: id, note: `#${wo.orderNo} tahsilat (nakit)`, userId: me.id });
    }
    if (saleCash > 0 && sale) {
      await tx.payment.create({ data: { saleId: sale.id, amount: saleCash, method: "CASH", cashboxId, createdById: me.id, note: `Satış #${sale.saleNo} · servis #${wo.orderNo} montajında nakit`, createdAt: actionAt() } });
      await cashMove(tx, { cashboxId: cashboxId!, amount: saleCash, method: "CASH", kind: "TAHSILAT", refType: "Sale", refId: sale.id, note: `Satış #${sale.saleNo} tahsilat (servis #${wo.orderNo})`, userId: me.id });
      await syncCari(tx, "Sale", sale.id);
    }
    await tx.workOrder.update({
      where: { id },
      // [Bekleyenler, 2026-12-17] Biten iş faturası kesilene kadar "Faturası kesilmeyenler"de durur (ayrı işaretleme adımı yok)
      data: { status: "DONE", doneAt: actionAt() ?? new Date(), remainderMethod, ...(wo.invoiceStatus === "NONE" && total > 0 ? { invoiceStatus: "PENDING" as const } : {}), closeNote: optStr(fd, "closeNote"), ...(optStr(fd, "diagnosis") ? { diagnosis: optStr(fd, "diagnosis")!.slice(0, 4000) } : {}), ...sig, ...(startedAt ? { startedAt } : {}), gpsLat, gpsLng, gpsAccuracy, technicianId: wo.technicianId ?? (can(me, "staff.technician") ? me.id : null) },
    });
    if (gpsLat && gpsLng && fd.get("saveToCustomer") === "on" && wo.addressId) {
      await tx.customerAddress.update({ where: { id: wo.addressId }, data: { lat: gpsLat, lng: gpsLng, geoPrecision: "EXACT", geoSource: "TECHNICIAN" } });
    }
    // Nakil / devir: cihaz ve açık bakım hatırlatmaları yeni adrese geçer
    if (wo.service.needsTargetAddress && wo.targetAddressId) {
      await tx.customerDevice.updateMany({ where: { customerId: wo.customerId, ...(wo.customerDeviceId ? { id: wo.customerDeviceId } : { addressId: wo.addressId }) }, data: { addressId: wo.targetAddressId, editedAt: new Date() } });
      await tx.maintenanceReminder.updateMany({ where: { customerId: wo.customerId, status: "OPEN", addressId: wo.addressId }, data: { addressId: wo.targetAddressId } });
    }
    await scheduleMaintenance(tx, id);
    const parts = [woCash > 0 ? `Nakit ${tl(woCash)} alındı` : null, saleCash > 0 && sale ? `Satış #${sale.saleNo} için nakit ${tl(saleCash)} alındı` : null, rest > 0.009 ? `Kalan ${tl(rest)} · ${partnerJob ? "partner tahsil edecek" : { TRANSFER: "Havale", CARD: "Kredi kartı", OPEN: "Açık hesap" }[remainderMethod!]}` : null];
    if (sigRaw) await woEvent(tx, id, me.id, EVENT.SIGNED, signedName);
    await woEvent(tx, id, me.id, EVENT.DONE, parts.filter(Boolean).join(" · ") || null);
  });
  await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} servis bitirildi`, customerId: wo.customerId, changes: [{ field: "status", label: "Durum", before: wo.status, after: "DONE" }, ...(cash > 0 ? [{ field: "cash", label: "Alınan nakit", before: null, after: tl(cash) }] : [])] });
  return { orderNo: wo.orderNo };
}
