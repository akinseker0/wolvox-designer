"use server";
// Periyodik bakım (04-periyodik-bakim.md)
import type { MaintenanceCallResult } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { d, optStr, parseDate, str } from "@/lib/format";
import { serviceTime } from "@/lib/service-time";
import { nextOrderNo, woEvent } from "@/lib/ledger";
import { EVENT, snapshotOf } from "@/lib/wo";
import { maintSmsTargets, MAINT_SMS_MAX, type MaintFilter } from "@/lib/maintQuery";
import { activeSms, deliverSms, type Outgoing } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";
import { FEATURES } from "@/lib/features";

const RESULTS: MaintenanceCallResult[] = ["ULASILAMADI", "DUSUNECEK", "ISTEMIYOR", "ALACAK"];

async function openReminder(id: string) {
  const r = await db.maintenanceReminder.findUnique({ where: { id }, include: { customer: true } });
  if (!r) throw new UserError("Hatırlatma bulunamadı");
  if (r.status !== "OPEN") throw new UserError("Bu hatırlatma açık değil");
  return r;
}

/** "Bakım ekle": aynı adreste açık hatırlatma varsa yenisiyle değiştirilir; yalnız firma müşterileri. */
export async function addReminder(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const customerId = str(fd, "customerId");
  const dueDate = parseDate(str(fd, "dueDate"));
  if (!customerId) return fail("Müşteri seçin");
  if (!dueDate) return fail("Bakım tarihini seçin");
  const c = await db.customer.findUnique({ where: { id: customerId } });
  if (!c || c.deletedAt) return fail("Müşteri bulunamadı");
  if (FEATURES.partner && c.partnerId) return fail("Partner müşterileri için periyodik bakım tutulmaz");
  const addressId = optStr(fd, "addressId");
  const r = await db.$transaction(async (tx) => {
    await tx.maintenanceReminder.updateMany({ where: { customerId, addressId, status: "OPEN" }, data: { status: "CANCELLED", closeReason: "Yeni hatırlatmayla değiştirildi" } });
    return tx.maintenanceReminder.create({ data: { customerId, addressId, dueDate, note: optStr(fd, "note") } });
  });
  await audit(me, "CREATE", "MaintenanceReminder", { entityId: r.id, label: "Elle bakım hatırlatması", customerId });
  return done("Bakım hatırlatması eklendi");
}

/** Görüşme notu: sonuç + not + isteğe bağlı "Tekrar ara" tarihi (görev açılır) */
export async function addMaintenanceCallNote(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const res = str(fd, "result") as MaintenanceCallResult;
  if (!RESULTS.includes(res)) return fail("Görüşme sonucunu seçin");
  const callbackAt = parseDate(str(fd, "callbackAt"));
  const err = await attempt(async () => {
    const r = await openReminder(str(fd, "id"));
    await db.$transaction(async (tx) => {
      let taskId: string | null = null;
      if (callbackAt) {
        const t = await tx.task.create({
          data: { title: "Bakım için ara", dueAt: callbackAt, assignedToId: me.id, createdById: me.id, customerId: r.customerId, source: "MAINTENANCE", maintenanceReminderId: r.id, note: optStr(fd, "note") },
        });
        taskId = t.id;
      }
      await tx.maintenanceCallNote.create({ data: { reminderId: r.id, userId: me.id, result: res, note: optStr(fd, "note"), callbackTaskId: taskId } });
    });
    return null;
  });
  if (err) return err;
  return done(callbackAt ? "Not kaydedildi, tekrar arama görevi açıldı" : "Not kaydedildi");
}

/** Satırda / kartta "Tarihi değiştir" */
export async function changeReminderDate(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const dueDate = parseDate(str(fd, "dueDate"));
  if (!dueDate) return fail("Tarih seçin");
  const err = await attempt(async () => {
    const r = await openReminder(str(fd, "id"));
    await db.maintenanceReminder.update({ where: { id: r.id }, data: { dueDate } });
    await audit(me, "UPDATE", "MaintenanceReminder", { entityId: r.id, label: "Bakım tarihi değişti", customerId: r.customerId });
    return null;
  });
  if (err) return err;
  return done("Bakım tarihi değişti");
}

/** "Hatırlatmayı kapat": sebep zorunlu */
export async function closeReminder(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const reason = str(fd, "reason");
  if (!reason) return fail("Kapatma sebebini yazın");
  const err = await attempt(async () => {
    const r = await openReminder(str(fd, "id"));
    await db.$transaction([
      db.maintenanceReminder.update({ where: { id: r.id }, data: { status: "CANCELLED", closeReason: reason } }),
      db.task.updateMany({ where: { maintenanceReminderId: r.id, status: "OPEN" }, data: { status: "CANCELLED" } }),
    ]);
    await audit(me, "UPDATE", "MaintenanceReminder", { entityId: r.id, label: `Hatırlatma kapatıldı: ${reason}`, customerId: r.customerId });
    return null;
  });
  if (err) return err;
  return done("Hatırlatma kapatıldı");
}

/** "Müşteri alacak · servise dönüştür": iş Merkez'e düşer, hatırlatma "Servise dönüştü" */
export async function convertReminder(fd: FormData) {
  const me = await requirePerm("maintenance.manage");
  const serviceId = str(fd, "serviceId");
  const scheduledAt = parseDate(str(fd, "scheduledAt"));
  if (!serviceId) return fail("Hizmet seçin");
  if (!scheduledAt) return fail("Planlanan tarihi seçin");
  const id = await attempt(async () => {
    const r = await openReminder(str(fd, "id"));
    return db.$transaction(async (tx) => {
      const address = r.addressId ? await tx.customerAddress.findUnique({ where: { id: r.addressId } }) : await tx.customerAddress.findFirst({ where: { customerId: r.customerId, deletedAt: null }, orderBy: { isPrimary: "desc" } });
      const wo = await tx.workOrder.create({
        data: {
          orderNo: await nextOrderNo(tx), customerId: r.customerId, partnerId: FEATURES.partner ? r.customer.partnerId : null, addressId: address?.id ?? null, addressSnapshot: snapshotOf(address as never),
          serviceId, createdById: me.id, sellerId: me.id, status: "CENTER", scheduledAt, appointmentAt: serviceTime(fd, scheduledAt) ?? null, description: optStr(fd, "description"), reminderId: r.id,
        },
      });
      await woEvent(tx, wo.id, me.id, EVENT.CREATED, "Periyodik bakımdan oluşturuldu");
      await tx.maintenanceReminder.update({ where: { id: r.id }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
      await tx.task.updateMany({ where: { maintenanceReminderId: r.id, status: "OPEN" }, data: { status: "DONE", completedAt: new Date() } });
      return wo.id;
    });
  });
  if (typeof id !== "string") return id;
  await audit(me, "CREATE", "WorkOrder", { entityId: id, label: "Periyodik bakımdan servis" });
  return done("Servis oluşturuldu ve merkeze düştü", `/is-emirleri/${id}`);
}

/** Toplu bakım SMS'i: sayfadaki süzgeçle aynı liste (süzgeçsizken 30 gün içindekiler); numara başına bir SMS. */
export async function sendMaintenanceSms(fd: FormData) {
  const me = await requirePerm("sms.send");
  if (fd.get("confirm") !== "on") return fail("Gönderimi onaylayın");
  const text = str(fd, "text");
  if (!text) return fail("Mesajı yazın");
  const active = await activeSms();
  if (!active) return fail("SMS entegrasyonu aktif değil");
  const f: MaintFilter = Object.fromEntries((["durum", "bas", "bit", "ilce", "not", "plan", "q"] as const).map((k) => [k, optStr(fd, k) ?? undefined]));
  const { targets, tooMany } = await maintSmsTargets(f);
  if (tooMany) return fail(`Liste ${MAINT_SMS_MAX} kaydı aşıyor; süzgeci daraltın`);
  // [MÜŞTERİ 2026-12-25] Yalnız listede işaretli bırakılanlara gider; her biri hâlâ bu listede açık bir hatırlatma olmalı
  const picked = [...new Set(fd.getAll("rid").map(String).filter(Boolean))];
  if (!picked.length) return fail("Alıcı seçin");
  const byId = new Map(targets.map((r) => [r.id, r]));
  if (picked.some((id) => !byId.has(id))) return fail("Liste değişti: seçtiğiniz kişilerden biri artık listede yok. Sayfayı yenileyip yeniden seçin");
  const chosen = picked.map((id) => byId.get(id)!);
  const render = await basicVars();
  const items: (Outgoing & { rid: string })[] = chosen.map((r) => ({ to: r.customer.phone!, text: render(text, r.customer.name, { bakimtarihi: d(r.dueDate) }), customerId: r.customer.id, rid: r.id }));
  if (!items.length) return fail("Listede cep telefonu olan müşteri yok");
  const res = await deliverSms(items, { kind: "MAINTENANCE", sentById: me.id }, active);
  const okSet = new Set(res.okTo);
  if (okSet.size) await db.maintenanceReminder.updateMany({ where: { id: { in: items.filter((i) => okSet.has(i.to)).map((i) => i.rid) } }, data: { lastSmsAt: new Date() } });
  await audit(me, "CREATE", "SmsLog", { label: `Bakım SMS'i: ${res.sent} gönderildi, ${res.failed} gönderilemedi` });
  if (!res.sent) return fail(`SMS gönderilemedi: ${res.firstError ?? "bilinmeyen hata"}`);
  return done(res.failed ? `${res.sent} SMS gönderildi, ${res.failed} gönderilemedi (${res.firstError})` : `${res.sent} SMS gönderildi`);
}
