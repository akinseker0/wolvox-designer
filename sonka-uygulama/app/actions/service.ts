"use server";
// [WOLVOX] Atölye servis alanları (SERVIS) ve dış servis (SERVIS_DISSRV), servisin üstüne.
// Kabul: cihazın geliş anı, getiren, teslim alan personel, müşterinin bildirdiği arıza, ek parçalar, garanti.
// Teslim: teslim anı, teslim alan kişi, teslim eden personel.
// Dış servis: tedarikçi carisi, gidiş / dönüş tarihi ve evrak no, ücret (tedarikçiye alacak) ve müşteriye yansıtılacak ücret (servise kalem).
import type { Prisma } from "@prisma/client";
import { FEATURES } from "@/lib/features";
import { db } from "@/lib/db";
import { requirePerm, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, UserError } from "@/lib/action";
import { bool, d, n, optStr, parseDate, str, tl } from "@/lib/format";
import { recalcWorkOrder, woEvent } from "@/lib/ledger";
import { canSee, EVENT } from "@/lib/wo";

type Tx = Prisma.TransactionClient;

async function loadWo(me: CurrentUser, id: string) {
  if (!FEATURES.atolye) throw new UserError("Atölye servisi kapalı");
  const wo = await db.workOrder.findUnique({ where: { id }, include: { customer: true } });
  if (!wo || !canSee(me, wo)) throw new UserError("Servis bulunamadı");
  return wo;
}

/** "2026-12-11T10:30" ya da "2026-12-11"; boşsa null, geçersizse hata. Gelecekte en çok bir gün. */
function when(fd: FormData, k: string, label: string): Date | null {
  const raw = str(fd, k);
  if (!raw) return null;
  const v = parseDate(raw);
  if (!v) throw new UserError(`${label} geçerli bir tarih olmalı`);
  if (v.getTime() > Date.now() + 86400000) throw new UserError(`${label} ileri bir tarih olamaz`);
  return v;
}

function money(fd: FormData, k: string, label: string): number {
  const t = str(fd, k).replace(/\s/g, "");
  const raw = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t; // "1.250,50" ya da "1250.50"
  if (!raw) return 0;
  const v = Number(raw);
  if (!Number.isFinite(v) || v < 0) throw new UserError(`${label} sıfır ya da daha büyük bir sayı olmalı`);
  return Math.round(v * 100) / 100;
}

/** Servis kabulü: geliş, getiren, arıza, ek parçalar, garanti. */
export async function saveServiceIntake(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "workOrderId");
  await attempt(async () => {
    const wo = await loadWo(me, id);
    const receivedAt = when(fd, "receivedAt", "Geliş tarihi");
    const data = {
      receivedAt,
      receivedById: receivedAt ? wo.receivedById ?? me.id : null,
      receivedFrom: receivedAt ? optStr(fd, "receivedFrom") : null,
      faultText: optStr(fd, "faultText"),
      accessories: optStr(fd, "accessories"),
      underWarranty: FEATURES.cihazGaranti ? bool(fd, "underWarranty") : undefined,
    };
    if (wo.deliveredAt && receivedAt && receivedAt > wo.deliveredAt) throw new UserError("Geliş tarihi teslim tarihinden sonra olamaz");
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data });
      await woEvent(tx, id, me.id, EVENT.EDITED, `Servis kabulü kaydedildi${receivedAt ? ` · geliş ${d(receivedAt)}` : ""}${data.underWarranty ? " · garantili" : ""}`);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} servis kabulü`, customerId: wo.customerId });
  });
  return done("Servis kabulü kaydedildi");
}

/** Müşteriye teslim; "undo" ile teslim geri alınır. */
export async function deliverWorkOrder(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "workOrderId");
  const undo = str(fd, "undo") === "1";
  await attempt(async () => {
    const wo = await loadWo(me, id);
    if (undo) {
      if (!wo.deliveredAt) throw new UserError("Bu servis teslim edilmemiş");
      await db.$transaction(async (tx) => {
        await tx.workOrder.update({ where: { id }, data: { deliveredAt: null, deliveredById: null, deliveredTo: null } });
        await woEvent(tx, id, me.id, EVENT.EDITED, "Teslim geri alındı");
      });
      await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} teslim geri alındı`, customerId: wo.customerId });
      return;
    }
    if (wo.status === "CANCELLED") throw new UserError("İptal edilmiş servis teslim edilemez; cihazı iade için açıklamaya yazın ya da servisi yeniden açın");
    const deliveredAt = when(fd, "deliveredAt", "Teslim tarihi") ?? new Date();
    if (wo.receivedAt && deliveredAt < wo.receivedAt) throw new UserError("Teslim tarihi geliş tarihinden önce olamaz");
    const away = await db.workOrderExternal.count({ where: { workOrderId: id, returnedAt: null } });
    if (away) throw new UserError("Cihaz dış serviste görünüyor; önce dış servisten dönüşü kaydedin");
    const deliveredTo = optStr(fd, "deliveredTo");
    await db.$transaction(async (tx) => {
      await tx.workOrder.update({ where: { id }, data: { deliveredAt, deliveredById: me.id, deliveredTo } });
      await woEvent(tx, id, me.id, EVENT.EDITED, `Müşteriye teslim edildi · ${d(deliveredAt)}${deliveredTo ? ` · teslim alan ${deliveredTo}` : ""}`);
    });
    await audit(me, "UPDATE", "WorkOrder", { entityId: id, label: `#${wo.orderNo} teslim edildi`, customerId: wo.customerId });
  });
  return done(undo ? "Teslim geri alındı" : "Teslim kaydedildi");
}

/** Yansıtılacak ücreti servise kalem olarak yazar / günceller / kaldırır. */
async function syncCharge(tx: Tx, me: CurrentUser, wo: { id: string; status: string }, ext: { id: string; itemId: string | null; charge: number; supplierName: string }) {
  const item = ext.itemId ? await tx.workOrderItem.findUnique({ where: { id: ext.itemId } }) : null;
  const same = item ? n(item.unitPrice) === ext.charge && n(item.quantity) === 1 : ext.charge === 0;
  if (same) return;
  if (wo.status === "CANCELLED") throw new UserError("İptal edilmiş servise ücret yansıtılamaz; yansıtılacak ücreti 0 yapın");
  if (wo.status === "COMPLETED" && !me.isSuper) throw new UserError("Kapanmış serviste kalem değişmez; yansıtılacak ücret için servisi yeniden açın");
  const name = `Dış servis · ${ext.supplierName}`;
  if (ext.charge > 0) {
    if (item) await tx.workOrderItem.update({ where: { id: item.id }, data: { quantity: 1, unitPrice: ext.charge, name } });
    else {
      const it = await tx.workOrderItem.create({ data: { workOrderId: wo.id, kind: "SERVICE", catalogId: null, name, quantity: 1, unitPrice: ext.charge, unitCost: null } });
      await tx.workOrderExternal.update({ where: { id: ext.id }, data: { itemId: it.id } });
    }
  } else if (item) {
    await tx.workOrderItem.delete({ where: { id: item.id } });
    await tx.workOrderExternal.update({ where: { id: ext.id }, data: { itemId: null } });
  }
  await recalcWorkOrder(tx, wo.id);
}

async function supplierOf(id: string) {
  const s = await db.customer.findFirst({ where: { id, deletedAt: null }, select: { id: true, name: true, isSupplier: true } });
  if (!s) throw new UserError("Dış servis firmasını seçin");
  return s;
}

/** Dış servise gönder (ya da gidiş kaydını düzelt). */
export async function saveExternal(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const extId = optStr(fd, "id");
  let woId = str(fd, "workOrderId");
  await attempt(async () => {
    const old = extId ? await db.workOrderExternal.findUnique({ where: { id: extId } }) : null;
    if (extId && !old) throw new UserError("Dış servis kaydı bulunamadı");
    if (old) woId = old.workOrderId;
    const wo = await loadWo(me, woId);
    const sup = await supplierOf(str(fd, "supplierId"));
    if (sup.id === wo.customerId) throw new UserError("Dış servis firması servisin müşterisi olamaz");
    const sentAt = when(fd, "sentAt", "Gidiş tarihi") ?? new Date();
    const returnedAt = when(fd, "returnedAt", "Dönüş tarihi");
    if (returnedAt && returnedAt < sentAt) throw new UserError("Dönüş tarihi gidiş tarihinden önce olamaz");
    if (!old && wo.deliveredAt) throw new UserError("Müşteriye teslim edilmiş servis dış servise gönderilemez; önce teslimi geri alın");
    const cost = money(fd, "cost", "Dış servis ücreti");
    const charge = money(fd, "charge", "Yansıtılacak ücret");
    const data = { supplierId: sup.id, sentAt, sentDocNo: optStr(fd, "sentDocNo"), returnedAt, returnedDocNo: returnedAt ? optStr(fd, "returnedDocNo") : null, cost, charge, note: optStr(fd, "note") };
    await db.$transaction(async (tx) => {
      const ext = old ? await tx.workOrderExternal.update({ where: { id: old.id }, data }) : await tx.workOrderExternal.create({ data: { ...data, workOrderId: wo.id, createdById: me.id } });
      await syncCharge(tx, me, wo, { id: ext.id, itemId: ext.itemId, charge, supplierName: sup.name });
      // tedarikçi ilk kez dış servis olarak kullanıldıysa tedarikçi olarak işaretlenir (cari listesinde görünsün)
      if (!sup.isSupplier) await tx.customer.update({ where: { id: sup.id }, data: { isSupplier: true } });
      const what = old ? (returnedAt && !old.returnedAt ? `Dış servisten döndü · ${sup.name}` : `Dış servis kaydı düzeltildi · ${sup.name}`) : `Dış servise gönderildi · ${sup.name}`;
      await woEvent(tx, wo.id, me.id, EVENT.EDITED, `${what}${cost ? ` · ücret ${tl(cost)}` : ""}${charge ? ` · müşteriye ${tl(charge)}` : ""}`);
    });
    await audit(me, old ? "UPDATE" : "CREATE", "WorkOrderExternal", { entityId: old?.id, label: `#${wo.orderNo} dış servis · ${sup.name}`, customerId: wo.customerId });
  });
  return done(extId ? "Dış servis kaydı güncellendi" : "Dış servise gönderildi");
}

/** Dış servis kaydını siler; yansıtılan kalem ve tedarikçi carisi satırı da kalkar. */
export async function deleteExternal(fd: FormData) {
  const me = await requirePerm("workorders.edit");
  const id = str(fd, "id");
  await attempt(async () => {
    const ext = await db.workOrderExternal.findUnique({ where: { id }, include: { supplier: { select: { name: true } } } });
    if (!ext) throw new UserError("Dış servis kaydı bulunamadı");
    const wo = await loadWo(me, ext.workOrderId);
    await db.$transaction(async (tx) => {
      await syncCharge(tx, me, wo, { id: ext.id, itemId: ext.itemId, charge: 0, supplierName: ext.supplier.name });
      await tx.workOrderExternal.delete({ where: { id } });
      await woEvent(tx, wo.id, me.id, EVENT.EDITED, `Dış servis kaydı silindi · ${ext.supplier.name}`);
    });
    await audit(me, "DELETE", "WorkOrderExternal", { entityId: id, label: `#${wo.orderNo} dış servis · ${ext.supplier.name}`, customerId: wo.customerId });
  });
  return done("Dış servis kaydı silindi");
}
