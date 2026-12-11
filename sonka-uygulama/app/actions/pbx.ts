"use server";
// Santral, çağrı merkezi listeleri ve SMS (15-santral-sms.md)
import type { CallTopic } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePerm, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { bool, normPhone, num, optStr, parseDate, str } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { nextOrderNo, woEvent } from "@/lib/ledger";
import { EVENT, snapshotOf } from "@/lib/wo";
import { setSetting } from "@/lib/settings";
import { AUTO_EVENTS, MAINT_OFFSETS, pbxInfo, TOPIC } from "@/lib/pbx";
import { activeSms, deliverSms, type Outgoing } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";

const NOT_CONNECTED = "Santral bu kopyada bağlı değil; arama başlatılmadı";

// ───────── Ayarlar ─────────
export async function savePbxSetting(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const cur = await db.pbxSetting.findFirst();
  const apiUrl = str(fd, "apiUrl");
  const token = str(fd, "token") || cur?.token || "";
  const isActive = bool(fd, "isActive");
  if (isActive && (!apiUrl || !token)) return fail("Entegrasyonu açmak için API adresi ve API anahtarı gerekli");
  const data = { provider: "NCVAV", apiUrl, token, callerLine: optStr(fd, "callerLine"), isActive };
  if (cur) await db.pbxSetting.update({ where: { id: cur.id }, data });
  else await db.pbxSetting.create({ data });
  await audit(me, "UPDATE", "PbxSetting", { label: "Santral ayarları", changes: [{ field: "isActive", label: "Entegrasyon aktif", before: cur?.isActive ? "Evet" : "Hayır", after: isActive ? "Evet" : "Hayır" }] });
  return done("Kaydedildi");
}

export async function pbxNotConnected() {
  await requirePerm("settings.integrations");
  return fail("Kopyada santrale bağlantı yok; bu düğme istek göndermez");
}

// ───────── Arama kayıtları ─────────
export async function saveCallNote(fd: FormData) {
  await requirePerm("pbx.recordings", "pbx.clickToCall");
  const topic = str(fd, "topic");
  if (topic && !(topic in TOPIC)) return fail("Konu geçersiz");
  await db.call.update({ where: { id: str(fd, "id") }, data: { topic: (topic || null) as CallTopic | null, note: optStr(fd, "note") } });
  return done("Not kaydedildi");
}

export async function callbackAction(fd: FormData) {
  const me = await requirePerm("pbx.recordings", "pbx.clickToCall");
  const id = str(fd, "id");
  const op = str(fd, "op");
  const c = await db.call.findUnique({ where: { id } });
  if (!c) return fail("Arama bulunamadı");
  if (op === "claim") {
    if (c.callbackClaimedById && c.callbackClaimedById !== me.id) return fail("Bu çağrıyı başka biri üstlendi");
    await db.call.update({ where: { id }, data: { callbackClaimedById: me.id } });
    return done("Üstlendiniz");
  }
  if (op === "release") { await db.call.update({ where: { id }, data: { callbackClaimedById: null } }); return done("Bırakıldı"); }
  if (op === "done") { await db.call.update({ where: { id }, data: { callbackDoneAt: new Date() } }); return done("Geri arandı olarak işaretlendi"); }
  return fail("Geçersiz işlem");
}

/** "Santralden ara" / "Aramayı başlat": kopyada santrale istek gitmez; deneme kaydı düşülür. */
export async function clickToCall(fd: FormData) {
  const me = await requirePerm("pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "leads.callOwn");
  const { active } = await pbxInfo();
  if (!active) return fail("Santral entegrasyonu kapalı");
  const self = await db.user.findUnique({ where: { id: me.id }, select: { phone: true } });
  if (!self?.phone) return fail("Önce Profil'e cep telefonunuzu yazın; arama önce sizin cebinizi çalar", "/ayarlar/profil");
  const number = normPhone(str(fd, "number"));
  if (!number) return fail("Aranacak numarayı yazın");
  await db.clickToCall.create({ data: { userId: me.id, customerId: optStr(fd, "customerId"), workOrderId: optStr(fd, "workOrderId"), number, startedOk: false, error: NOT_CONNECTED } });
  return fail(NOT_CONNECTED);
}

// ───────── Bakım aramaları (periyodik bakım hatırlatmaları üzerinden) ─────────
export async function maintenanceCallResult(fd: FormData) {
  const me = await requirePerm("pbx.maintenanceCalls");
  const id = str(fd, "id");
  const result = str(fd, "result");
  const note = optStr(fd, "note");
  const r = await db.maintenanceReminder.findUnique({ where: { id }, include: { customer: true } });
  if (!r || r.status !== "OPEN") return fail("Bu hatırlatma açık değil");
  const next = str(fd, "next") === "1";
  const err = await attempt(async () => {
    await db.$transaction(async (tx) => {
      if (result === "ALACAK") {
        const at = parseDate(str(fd, "appointmentAt"));
        const serviceId = str(fd, "serviceId");
        if (!at) throw new UserError("Randevu tarihini seçin");
        if (!serviceId) throw new UserError("Hizmeti seçin");
        const address = r.addressId ? await tx.customerAddress.findUnique({ where: { id: r.addressId } }) : await tx.customerAddress.findFirst({ where: { customerId: r.customerId, deletedAt: null }, orderBy: { isPrimary: "desc" } });
        const wo = await tx.workOrder.create({
          data: {
            orderNo: await nextOrderNo(tx), customerId: r.customerId, partnerId: r.customer.partnerId, addressId: address?.id ?? null, addressSnapshot: snapshotOf(address as never),
            serviceId, createdById: me.id, sellerId: me.id, status: "CENTER", scheduledAt: at, description: note, reminderId: r.id,
          },
        });
        await woEvent(tx, wo.id, me.id, EVENT.CREATED, "Bakım aramasında randevu verildi");
        await tx.maintenanceReminder.update({ where: { id: r.id }, data: { status: "CONVERTED", convertedWorkOrderId: wo.id } });
        await tx.maintenanceCallNote.create({ data: { reminderId: r.id, userId: me.id, result: "ALACAK", note } });
        await tx.task.updateMany({ where: { maintenanceReminderId: r.id, status: "OPEN" }, data: { status: "DONE", completedAt: new Date() } });
      } else if (result === "DUSUNECEK") {
        const at = parseDate(str(fd, "callbackAt"));
        if (!at) throw new UserError("Ne zaman tekrar aranacağını seçin");
        const t = await tx.task.create({ data: { title: "Bakım için ara", dueAt: at, assignedToId: me.id, createdById: me.id, customerId: r.customerId, source: "MAINTENANCE", maintenanceReminderId: r.id, note } });
        await tx.maintenanceCallNote.create({ data: { reminderId: r.id, userId: me.id, result: "DUSUNECEK", note, callbackTaskId: t.id } });
      } else if (result === "ULASILAMADI") {
        await tx.maintenanceCallNote.create({ data: { reminderId: r.id, userId: me.id, result: "ULASILAMADI", note } });
      } else if (result === "ISTEMIYOR") {
        if (!note) throw new UserError("Nedenini yazın");
        await tx.maintenanceCallNote.create({ data: { reminderId: r.id, userId: me.id, result: "ISTEMIYOR", note } });
        await tx.maintenanceReminder.update({ where: { id: r.id }, data: { status: "CANCELLED", closeReason: note } });
        await tx.task.updateMany({ where: { maintenanceReminderId: r.id, status: "OPEN" }, data: { status: "DONE", completedAt: new Date() } });
      } else throw new UserError("Görüşme sonucunu seçin");
    });
    return null;
  });
  if (err) return err;
  return done(result === "ALACAK" ? "İş emri açıldı ve kaydedildi" : "Kaydedildi", next ? "/santral/bakim-aramalari?ac=sira" : "/santral/bakim-aramalari");
}

// ───────── Memnuniyet aramaları ─────────
export async function satisfactionCallResult(fd: FormData) {
  const me = await requirePerm("pbx.satisfactionCalls");
  const t = await db.callTask.findUnique({ where: { id: str(fd, "id") } });
  if (!t || t.kind !== "SATISFACTION" || t.closedAt) return fail("Bu arama açık değil");
  const result = str(fd, "result");
  const note = optStr(fd, "note");
  const now = new Date();
  const err = await attempt(async () => {
    await db.$transaction(async (tx) => {
      if (result === "MEMNUN") {
        const score = str(fd, "score") ? num(fd, "score") : null;
        if (score != null && (score < 1 || score > 5)) throw new UserError("Puan 1 ile 5 arasında olmalı");
        await tx.callTask.update({ where: { id: t.id }, data: { result, score, note, closedAt: now, userId: me.id, attempts: { increment: 1 } } });
      } else if (result === "SORUN") {
        if (!note) throw new UserError("Sorun ne? alanını yazın");
        await tx.callTask.update({ where: { id: t.id }, data: { result, note, closedAt: now, userId: me.id, attempts: { increment: 1 } } });
        await tx.customerNote.create({ data: { customerId: t.customerId, authorId: me.id, text: `Memnuniyet araması: sorun var. ${note}` } });
      } else if (result === "ULASILAMADI") {
        const attempts = t.attempts + 1;
        await tx.callTask.update({ where: { id: t.id }, data: { result, note, attempts, userId: me.id, ...(attempts >= 3 ? { closedAt: now } : { nextCallAt: addDays(dayStart(now), 1) }) } });
      } else if (result === "ISTEMIYOR") {
        await tx.callTask.update({ where: { id: t.id }, data: { result, note, closedAt: now, userId: me.id, attempts: { increment: 1 } } });
      } else throw new UserError("Görüşme sonucunu seçin");
    });
    return null;
  });
  if (err) return err;
  const next = str(fd, "next") === "1";
  return done(result === "SORUN" ? "Kaydedildi; not müşteri kartına eklendi" : "Kaydedildi", next ? "/santral/memnuniyet?ac=sira" : "/santral/memnuniyet");
}

// ───────── SMS ─────────
export async function sendSms(fd: FormData) {
  const me = await requirePerm("sms.send");
  const active = await activeSms();
  if (!active) return fail("SMS entegrasyonu aktif değil");
  const message = str(fd, "message");
  if (!message) return fail("Mesajı yazın");
  const mode = str(fd, "mode") || "MANUAL";
  if (mode !== "MANUAL" && fd.get("confirm") !== "on") return fail("Gönderimi onaylayın");
  const render = await basicVars();
  let items: Outgoing[] = [];
  if (mode === "MANUAL") {
    const customerId = optStr(fd, "customerId");
    const c = customerId ? await db.customer.findUnique({ where: { id: customerId }, select: { id: true, name: true, phone: true } }) : null;
    const to = normPhone(str(fd, "phone")) ?? c?.phone ?? null;
    if (!to) return fail("Cep telefonu yazın ya da müşteri seçin");
    if (!/^5\d{9}$/.test(to)) return fail("Yalnız cep telefonuna (5 ile başlayan) SMS gönderilir");
    items = [{ to, text: render(message, c?.name), customerId: c?.id ?? null }];
  } else {
    const grup = str(fd, "grup"), il = str(fd, "il"), ilce = str(fd, "ilce");
    const rows = await db.customer.findMany({
      where: {
        deletedAt: null, phone: { startsWith: "5" },
        ...(mode === "BULK" ? { partnerId: grup && grup !== "COMPANY" ? grup : null, ...(il || ilce ? { addresses: { some: { deletedAt: null, ...(il ? { city: il } : {}), ...(ilce ? { district: ilce } : {}) } } } : {}) } : {}),
      },
      distinct: ["phone"], select: { id: true, name: true, phone: true }, orderBy: { name: "asc" },
    });
    const expected = num(fd, "count");
    if (expected != null && expected !== rows.length) return fail(`Alıcı sayısı değişti (${rows.length}); listeyi yeniden açıp onaylayın`);
    items = rows.filter((r) => r.phone && /^5\d{9}$/.test(r.phone)).map((r) => ({ to: r.phone!, text: render(message, r.name), customerId: r.id }));
    if (!items.length) return fail("Alıcı yok");
  }
  const r = await deliverSms(items, { kind: mode, sentById: me.id }, active);
  await audit(me, "CREATE", "SmsLog", { label: `SMS (${mode}): ${r.sent} gönderildi, ${r.failed} gönderilemedi` });
  if (!r.sent) return fail(`SMS gönderilemedi: ${r.firstError ?? "bilinmeyen hata"}`);
  return done(r.failed ? `${r.sent} SMS gönderildi, ${r.failed} gönderilemedi (${r.firstError})` : `${r.sent} SMS gönderildi`);
}

/** Entegrasyon sayfasındaki "Deneme SMS'i gönder": kaydedilmiş bilgilerle yazılan numaraya tek SMS. */
export async function testSms(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const { SMS_KEYS, INTEGRATIONS } = await import("@/lib/integrations");
  const key = str(fd, "key");
  const def = INTEGRATIONS.find((i) => i.key === key);
  if (!def || !SMS_KEYS.includes(key)) return fail("Sağlayıcı geçersiz");
  const back = `/ayarlar/entegrasyonlar/${def.slug}`;
  const to = normPhone(str(fd, "phone"));
  if (!to || !/^5\d{9}$/.test(to)) return fail("Deneme için cep telefonu yazın", back);
  const s = await db.integrationSetting.findUnique({ where: { key } });
  if (!s) return fail("Önce bağlantı bilgilerini kaydedin", back);
  const render = await basicVars();
  const r = await deliverSms([{ to, text: render("{firma} SMS deneme mesajı.") }], { kind: "TEST", sentById: me.id }, { key, cfg: (s.config ?? {}) as Record<string, unknown> });
  return r.sent ? done("Deneme SMS'i sağlayıcıya iletildi; telefona ulaşıp ulaşmadığına bakın", back) : fail(`Deneme SMS'i gönderilemedi: ${r.firstError}`, back);
}

export async function saveSmsTemplate(fd: FormData) {
  await requirePerm("sms.send");
  const title = str(fd, "title"), body = str(fd, "body");
  if (!title || !body) return fail("Başlık ve metin gerekli");
  const id = str(fd, "id");
  if (id) await db.smsTemplate.update({ where: { id }, data: { title, body } });
  else await db.smsTemplate.create({ data: { title, body } });
  return done(id ? "Kaydedildi" : "Eklendi");
}
export async function deleteSmsTemplate(fd: FormData) {
  await requirePerm("sms.send");
  await db.smsTemplate.delete({ where: { id: str(fd, "id") } });
  return done("Silindi");
}

/** /santral/sms/ayarlar "Seçimi kaydet": tek sağlayıcı aktif; kurulmamış (bilgisi girilmemiş) sağlayıcı seçilemez. */
export async function chooseSmsProvider(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const key = str(fd, "provider");
  const { SMS_KEYS } = await import("@/lib/integrations");
  if (key !== "NONE" && !SMS_KEYS.includes(key)) return fail("Sağlayıcı geçersiz");
  const err = await attempt(async () => {
    await db.$transaction(async (tx) => {
      if (key !== "NONE") {
        const s = await tx.integrationSetting.findUnique({ where: { key } });
        const filled = s && Object.values((s.config ?? {}) as Record<string, unknown>).some((v) => v !== "" && v != null);
        if (!filled) throw new UserError("Bu sağlayıcı kurulmamış; önce bağlantı bilgilerini girin");
        await tx.integrationSetting.update({ where: { key }, data: { enabled: true } });
      }
      await tx.integrationSetting.updateMany({ where: { key: { in: SMS_KEYS.filter((k) => k !== key) } }, data: { enabled: false } });
    });
    return null;
  });
  if (err) return err;
  await audit(me, "UPDATE", "IntegrationSetting", { label: `SMS sağlayıcısı: ${key === "NONE" ? "Hiçbiri" : key}` });
  return done("Kaydedildi");
}

export async function saveAutoSms(fd: FormData) {
  await requirePerm("settings.integrations");
  const section = str(fd, "section");
  if (section === "events") {
    for (const e of AUTO_EVENTS) {
      const body = str(fd, `body_${e.key}`) || e.body;
      const groups = fd.getAll(`groups_${e.key}`).map(String);
      await db.autoSmsRule.upsert({ where: { event: e.key }, update: { enabled: bool(fd, `on_${e.key}`), groups, body }, create: { event: e.key, enabled: bool(fd, `on_${e.key}`), groups, body } });
    }
  } else if (section === "maintenance") {
    const offsets = fd.getAll("offsets").map(Number).filter((x) => MAINT_OFFSETS.some(([o]) => o === x));
    const hour = Math.min(20, Math.max(8, num(fd, "hour") || 10));
    const data = { enabled: bool(fd, "enabled"), offsets, hour, template: str(fd, "template") };
    const cur = await db.maintenanceSmsSetting.findFirst();
    if (cur) await db.maintenanceSmsSetting.update({ where: { id: cur.id }, data }); else await db.maintenanceSmsSetting.create({ data });
  } else if (section === "missed") {
    const data = { enabled: bool(fd, "enabled"), workStart: str(fd, "workStart") || "09", workEnd: str(fd, "workEnd") || "18", saturdayOff: bool(fd, "saturdayOff"), sundayOff: bool(fd, "sundayOff"), templateInHours: str(fd, "templateInHours"), templateOutHours: str(fd, "templateOutHours") };
    if (Number(data.workEnd) <= Number(data.workStart)) return fail("Mesai bitişi başlangıçtan sonra olmalı");
    const cur = await db.missedCallSmsSetting.findFirst();
    if (cur) await db.missedCallSmsSetting.update({ where: { id: cur.id }, data }); else await db.missedCallSmsSetting.create({ data });
  } else if (section === "satisfaction") {
    const data = { enabled: bool(fd, "enabled"), delayHours: Math.min(20, Math.max(8, num(fd, "hour") || 11)), template: str(fd, "template") };
    const cur = await db.satisfactionSmsSetting.findFirst();
    if (cur) await db.satisfactionSmsSetting.update({ where: { id: cur.id }, data }); else await db.satisfactionSmsSetting.create({ data });
  } else if (section === "whatsapp") {
    await setSetting("whatsappReminderTemplate", str(fd, "template"));
  } else if (section === "portal") {
    const phones = [...new Set(str(fd, "phones").split(/\r?\n/).map((x) => normPhone(x)).filter((x): x is string => !!x))];
    if (phones.length > 20) return fail("En fazla 20 deneme numarası");
    const known = await db.customer.findMany({ where: { phone: { in: phones }, deletedAt: null }, select: { phone: true } });
    const missing = phones.filter((p) => !known.some((k) => k.phone === p));
    if (missing.length) return fail(`Kayıtlı müşteriye ait olmayan numara: ${missing.join(", ")}`);
    await db.$transaction([db.portalTestNumber.deleteMany({}), db.portalTestNumber.createMany({ data: phones.map((phone) => ({ phone })) })]);
  } else return fail("Bölüm geçersiz");
  return done("Kaydedildi");
}

