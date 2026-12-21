"use server";
import { customerWhere } from "@/lib/customerQuery";
// Santral, çağrı merkezi listeleri ve SMS (15-santral-sms.md)
import type { CallTopic } from "@prisma/client";
import { db } from "@/lib/db";
import { can, requirePerm, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { attempt, done, fail, UserError } from "@/lib/action";
import { bool, d, normPhone, num, optStr, parseDate, str } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { nextOrderNo, woEvent } from "@/lib/ledger";
import { EVENT, snapshotOf } from "@/lib/wo";
import { setSetting } from "@/lib/settings";
import { AUTO_EVENTS, MAINT_OFFSETS, pbxInfo, TOPIC } from "@/lib/pbx";
import { activeSms, deliverSms, type Outgoing } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";
import { randomBytes } from "node:crypto";
import { geocodeLater } from "@/lib/geocode";
import { NetError } from "@/lib/net";
import { cfgPlain } from "@/lib/integrationCfg";
import { encrypt } from "@/lib/secret";
import { FEATURES } from "@/lib/features";
import { cfgOf, fillJson, pbxCall, PBX_CFG_FIELDS, resultCount, startBackfill, syncRange } from "@/lib/pbxApi";

// ───────── Ayarlar ─────────
export async function savePbxSetting(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const cur = await db.pbxSetting.findFirst();
  const apiUrl = str(fd, "apiUrl").replace(/\/$/, "");
  const rawToken = str(fd, "token");
  const token = rawToken ? encrypt(rawToken) : cur?.token ? encrypt(cur.token) : "";
  const isActive = bool(fd, "isActive");
  if (apiUrl && !/^https?:\/\//i.test(apiUrl)) return fail("API adresi http:// ya da https:// ile başlamalı");
  // Adresin sunucusu değiştiyse kayıtlı anahtar yeni adrese kendiliğinden gitmesin
  const hostOf = (v: string | null | undefined) => { try { return new URL(v ?? "").host.toLowerCase(); } catch { return ""; } };
  if (!rawToken && cur?.token && apiUrl && hostOf(apiUrl) !== hostOf(cur.apiUrl)) return fail("API adresi değişti: güvenlik için API anahtarını da yeniden yazın");
  if (isActive && (!apiUrl || !token)) return fail("Entegrasyonu açmak için API adresi ve API anahtarı gerekli");
  const config: Record<string, string> = { ...(cfgOf(cur) as Record<string, string>) };
  for (const f of PBX_CFG_FIELDS) {
    if (!fd.has(f.k)) continue;
    const v = str(fd, f.k);
    if (f.area && v) { try { fillJson(v, {}); } catch { return fail(`${f.label}: geçerli JSON değil`); } }
    config[f.k] = v;
  }
  const data = { provider: "NCVAV", apiUrl, token, callerLine: optStr(fd, "callerLine"), isActive, config };
  if (cur) await db.pbxSetting.update({ where: { id: cur.id }, data });
  else await db.pbxSetting.create({ data });
  await audit(me, "UPDATE", "PbxSetting", { label: "Santral ayarları", changes: [{ field: "isActive", label: "Entegrasyon aktif", before: cur?.isActive ? "Evet" : "Hayır", after: isActive ? "Evet" : "Hayır" }] });
  return done("Kaydedildi");
}

const netMsg = (e: unknown) => (e instanceof NetError ? e.message : "Santrale bağlanırken beklenmeyen hata");
/** Santral isteğindeki ağ/yanıt hatasını ekranda gösterilecek kullanıcı hatasına çevirir. */
async function net<T>(p: Promise<T>): Promise<T> {
  try { return await p; } catch (e) { if (e instanceof NetError) throw new UserError(e.message); throw e; }
}

async function savedPbx() {
  const s = await db.pbxSetting.findFirst();
  if (!s?.apiUrl || !s.token) throw new UserError("Önce API adresini ve anahtarını kaydedin");
  return s;
}

/** Bağlantı testi: firma bilgisi ucunu çağırır, arama yapmaz. */
export async function pbxTest() {
  await requirePerm("settings.integrations");
  return attempt(async () => {
    const s = await savedPbx();
    const r = await net(pbxCall(s, cfgOf(s).infoPath, "{}"));
    if (resultCount(r) === -1) return fail("Santral hata döndü (-1)");
    const preview = r.text.replace(/\s+/g, " ").slice(0, 120);
    return done(`Bağlantı çalışıyor${preview ? `: ${preview}` : ""}`);
  });
}

/** Olay adresi üretir; yol girilmişse santrale de kaydeder. */
export async function pbxRegisterEvent() {
  const me = await requirePerm("settings.integrations");
  return attempt(async () => {
    const s = await savedPbx();
    const secret = s.webhookSecret ?? randomBytes(24).toString("base64url");
    if (!s.webhookSecret) await db.pbxSetting.update({ where: { id: s.id }, data: { webhookSecret: secret } });
    const appUrl = process.env.APP_URL?.replace(/\/$/, "");
    if (!appUrl) return fail("Sunucu ayarında APP_URL boş; olay adresi oluşturulamaz");
    const adres = `${appUrl}/api/santral/olay?k=${secret}`;
    const cfg = cfgOf(s);
    if (!cfg.eventPath) return done("Olay adresi oluşturuldu. Santralde kendiniz tanımlayın (adres aşağıda); otomatik kayıt için olay adresi yolunu girin.");
    const r = await net(pbxCall(s, cfg.eventPath, cfg.eventBody, { adres }));
    const n = resultCount(r);
    if (n === -1) return fail("Santral olay adresini kabul etmedi (-1)");
    await db.pbxSetting.update({ where: { id: s.id }, data: { webhookRegisteredAt: new Date() } });
    await audit(me, "UPDATE", "PbxSetting", { label: "Santral olay adresi kaydedildi" });
    return done(n === 0 ? "Santral değişiklik olmadığını bildirdi (adres zaten kayıtlı olabilir)" : "Olay adresi santrale kaydedildi");
  });
}

/** Olay adresinin gizli anahtarını yeniler (eski adres çalışmaz olur). */
export async function pbxRotateSecret() {
  const me = await requirePerm("settings.integrations");
  const s = await db.pbxSetting.findFirst();
  if (!s) return fail("Önce bağlantı bilgilerini kaydedin");
  await db.pbxSetting.update({ where: { id: s.id }, data: { webhookSecret: randomBytes(24).toString("base64url"), webhookRegisteredAt: null } });
  await audit(me, "UPDATE", "PbxSetting", { entityId: s.id, label: "Santral olay adresi yenilendi" });
  return done("Yeni olay adresi oluşturuldu; santralde de güncelleyin");
}

/** Dün ve bugünün aramalarını hemen çeker. */
export async function pbxSyncNow() {
  await requirePerm("settings.integrations", "pbx.recordings");
  return attempt(async () => {
    const s = await savedPbx();
    if (!s.isActive) return fail("Santral entegrasyonu kapalı");
    const to = new Date(), from = addDays(dayStart(to), -1);
    const n = await net(syncRange(s, from, to));
    await db.pbxSetting.update({ where: { id: s.id }, data: { lastSyncAt: new Date() } });
    return done(`${n} arama işlendi`);
  });
}

/** Son 30 / 90 günü arka planda gün gün çeker. */
export async function pbxBackfill(fd: FormData) {
  await requirePerm("settings.integrations");
  return attempt(async () => {
    const s = await savedPbx();
    if (!s.isActive) return fail("Santral entegrasyonu kapalı");
    const days = num(fd, "days") === 90 ? 90 : 30;
    if (!startBackfill(s.id, days)) return fail("Geçmiş çekme zaten sürüyor");
    await db.pbxSetting.update({ where: { id: s.id }, data: { syncStatus: `Başladı: son ${days} gün` } });
    return done(`Son ${days} gün arka planda çekiliyor; durum bu sayfada görünür`);
  });
}

// ───────── Arama kayıtları ─────────
export async function saveCallNote(fd: FormData) {
  const me = await requirePerm("pbx.recordings", "pbx.clickToCall");
  const topic = str(fd, "topic");
  if (topic && !(topic in TOPIC)) return fail("Konu geçersiz");
  const note = optStr(fd, "note");
  const c = await db.call.update({ where: { id: str(fd, "id") }, data: { topic: (topic || null) as CallTopic | null, note } });
  // Görüşme notu müşteri kartının notlarına da eklenir (15-santral-sms.md satır 18)
  if (c.customerId && note && fd.get("toCustomer") === "on") {
    const text = `Görüşme (${c.direction === "IN" ? "gelen" : "giden"} arama${topic ? `, ${TOPIC[topic]}` : ""}): ${note}`;
    const dup = await db.customerNote.findFirst({ where: { customerId: c.customerId, text } });
    if (!dup) await db.customerNote.create({ data: { customerId: c.customerId, authorId: me.id, text } });
  }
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

/** Numara sistemde kayıtlı mı: müşteri, potansiyel müşteri, partner, şube, personel ya da son 60 günde santrale gelen/giden arama. */
async function knownNumber(number: string): Promise<boolean> {
  const tail = { endsWith: number.slice(-10) };
  const since = new Date(Date.now() - 60 * 86400_000);
  const hits = await Promise.all([
    db.customer.count({ where: { deletedAt: null, OR: [{ phone: tail }, { phone2: tail }] } }),
    db.lead.count({ where: { phone: tail } }),
    db.partner.count({ where: { phone: tail } }),
    db.branch.count({ where: { OR: [{ phone: tail }, { phone2: tail }] } }),
    db.user.count({ where: { phone: tail } }),
    db.call.count({ where: { startedAt: { gte: since }, OR: [{ fromNumber: tail }, { toNumber: tail }] } }),
  ]);
  return hits.some((n) => n > 0);
}

/** "Santralden ara" / "Aramayı başlat": santral önce personelin cebini çalar, açınca müşteriyi arar. */
export async function clickToCall(fd: FormData) {
  const me = await requirePerm("pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "leads.callOwn");
  const { setting, active } = await pbxInfo();
  if (!active || !setting) return fail("Santral entegrasyonu kapalı");
  const self = await db.user.findUnique({ where: { id: me.id }, select: { phone: true } });
  const arayan = normPhone(self?.phone ?? "");
  if (!arayan) return fail("Önce Profil'e cep telefonunuzu yazın; arama önce sizin cebinizi çalar", "/ayarlar/profil");
  const number = normPhone(str(fd, "number"));
  if (!number) return fail("Aranacak numarayı yazın");
  // Serbest numara aramak "Numara ile ara" yetkisidir; diğerleri yalnız sistemde kayıtlı numaraları arar (santralden ücretli arama kötüye kullanılmasın)
  if (!can(me, "pbx.dialAny") && !(await knownNumber(number))) return fail("Bu numara sistemde kayıtlı değil; serbest numara aramak için \"Numara ile ara\" yetkisi gerekir");
  const log = { userId: me.id, customerId: optStr(fd, "customerId"), workOrderId: optStr(fd, "workOrderId"), number };
  let error: string | null = null;
  try {
    const r = await pbxCall(setting, cfgOf(setting).callPath, cfgOf(setting).callBody, { arayan: "0" + arayan, aranan: "0" + number, hat: setting.callerLine ?? "" });
    const n = resultCount(r);
    if (n !== null && n <= 0) error = n === -1 ? "Santral aramayı başlatamadı (-1)" : "Santral aramayı başlatmadı (0)";
  } catch (e) { error = netMsg(e); }
  await db.clickToCall.create({ data: { ...log, startedOk: !error, error } });
  if (error) return fail(error);
  return done("Arama başlatıldı: önce cebiniz çalacak, açınca müşteri aranır");
}

// ───────── Arayan müşteri penceresi (sayfa değiştirmeden; sonuç döner) ─────────
export async function callWindowNote(fd: FormData): Promise<{ ok?: string; error?: string }> {
  const me = await requirePerm("pbx.recordings", "pbx.clickToCall");
  const topic = str(fd, "topic");
  if (topic && !(topic in TOPIC)) return { error: "Konu geçersiz" };
  const note = optStr(fd, "note");
  if (!topic && !note) return { error: "Konu seçin ya da not yazın" };
  const c = await db.call.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return { error: "Arama bulunamadı" };
  await db.call.update({ where: { id: c.id }, data: { topic: (topic || null) as CallTopic | null, note } });
  let toCard = false;
  if (c.customerId && note && fd.get("toCustomer") === "on") {
    const text = `Görüşme (${c.direction === "IN" ? "gelen" : "giden"} arama${topic ? `, ${TOPIC[topic]}` : ""}): ${note}`;
    const dup = await db.customerNote.findFirst({ where: { customerId: c.customerId, text } });
    if (!dup) await db.customerNote.create({ data: { customerId: c.customerId, authorId: me.id, text } });
    toCard = true;
  }
  return { ok: toCard ? "Not kaydedildi, müşteri kartına da eklendi" : "Not kaydedildi" };
}

export async function callWindowCustomer(fd: FormData): Promise<{ ok?: string; error?: string; customerId?: string }> {
  const me = await requirePerm("customers.edit");
  const c = await db.call.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return { error: "Arama bulunamadı" };
  if (c.customerId) return { error: "Bu arama zaten bir müşteriye bağlı" };
  const name = str(fd, "name");
  if (!name) return { error: "Ad soyad / unvan zorunlu" };
  const city = str(fd, "city"), district = str(fd, "district");
  if (!city || !district) return { error: "İl ve ilçe seçin" };
  const phone = normPhone(c.direction === "OUT" ? c.toNumber : c.fromNumber);
  if (!phone) return { error: "Aramanın numarası okunamadı" };
  const dup = await db.customer.findFirst({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] }, select: { name: true } });
  if (dup) return { error: `Bu numara "${dup.name}" müşterisinde kayıtlı` };
  const cu = await db.$transaction(async (tx) => {
    const last = await tx.customer.findFirst({ where: { customerNo: { not: null } }, orderBy: { customerNo: "desc" }, select: { customerNo: true } });
    const created = await tx.customer.create({
      data: {
        name, phone, customerNo: (last?.customerNo ?? 0) + 1,
        addresses: { create: { city, district, neighborhood: optStr(fd, "neighborhood"), addressNote: optStr(fd, "addressNote"), isPrimary: true, geoPrecision: "NONE" } },
      },
    });
    // Bu numaranın müşterisiz arama kayıtları yeni müşteriye bağlanır
    await tx.call.updateMany({ where: { customerId: null, OR: [{ direction: "IN", fromNumber: phone }, { direction: "OUT", toNumber: phone }] }, data: { customerId: created.id } });
    await tx.call.update({ where: { id: c.id }, data: { customerId: created.id } });
    return created;
  });
  await audit(me, "CREATE", "Customer", { entityId: cu.id, label: cu.name, customerId: cu.id });
  geocodeLater((await db.customerAddress.findMany({ where: { customerId: cu.id }, select: { id: true } })).map((x) => x.id));
  return { ok: "Müşteri kaydedildi", customerId: cu.id };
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
        ...(mode === "BULK" ? { ...(FEATURES.partner ? { partnerId: grup && grup !== "COMPANY" ? grup : null } : {}), ...(il || ilce ? { addresses: { some: { deletedAt: null, ...(il ? { city: il } : {}), ...(ilce ? { district: ilce } : {}) } } } : {}) } : {}),
        ...(mode === "BULK" ? { AND: [customerWhere({ mgrup: str(fd, "mgrup"), ok1: str(fd, "ok1"), ok2: str(fd, "ok2"), ok3: str(fd, "ok3") })] } : {}),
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

/** Tek kişiye SMS: müşteri kartından ya da periyodik bakım satırından (15-santral-sms.md satır 128). Bakımdan gelince {bakimtarihi} dolar. */
export async function sendSingleSms(fd: FormData) {
  const me = await requirePerm("sms.send");
  const active = await activeSms();
  if (!active) return fail("SMS entegrasyonu aktif değil");
  const message = str(fd, "message");
  if (!message) return fail("Mesajı yazın");
  const c = await db.customer.findUnique({ where: { id: str(fd, "customerId") }, select: { id: true, name: true, phone: true, phone2: true, deletedAt: true } });
  if (!c || c.deletedAt) return fail("Müşteri bulunamadı");
  const to = normPhone(str(fd, "phone")) ?? c.phone;
  if (!to || (to !== c.phone && to !== c.phone2)) return fail("Müşterinin kayıtlı cep numaralarından birini seçin");
  if (!/^5\d{9}$/.test(to)) return fail("Yalnız cep telefonuna (5 ile başlayan) SMS gönderilir");
  const reminderId = optStr(fd, "reminderId");
  const rem = reminderId ? await db.maintenanceReminder.findFirst({ where: { id: reminderId, customerId: c.id }, select: { id: true, dueDate: true } }) : null;
  const render = await basicVars();
  const r = await deliverSms([{ to, text: render(message, c.name, rem ? { bakimtarihi: d(rem.dueDate) } : {}), customerId: c.id }], { kind: rem ? "MAINTENANCE" : "MANUAL", sentById: me.id }, active);
  if (rem && r.sent) await db.maintenanceReminder.update({ where: { id: rem.id }, data: { lastSmsAt: new Date() } });
  await audit(me, "CREATE", "SmsLog", { label: `SMS: ${c.name}${r.sent ? "" : " (gönderilemedi)"}`, customerId: c.id });
  if (!r.sent) return fail(`SMS gönderilemedi: ${r.firstError ?? "bilinmeyen hata"}`);
  return done("SMS gönderildi");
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
  const r = await deliverSms([{ to, text: render("{firma} SMS deneme mesajı.") }], { kind: "TEST", sentById: me.id }, { key, cfg: cfgPlain(key, s.config) });
  return r.sent ? done("Deneme SMS'i sağlayıcıya iletildi; telefona ulaşıp ulaşmadığına bakın", back) : fail(`Deneme SMS'i gönderilemedi: ${r.firstError}`, back);
}

export async function checkSmsProvider(fd: FormData) {
  await requirePerm("settings.integrations");
  const { SMS_KEYS, INTEGRATIONS } = await import("@/lib/integrations");
  const { providerCheck } = await import("@/lib/sms/providers");
  const key = str(fd, "key");
  const def = INTEGRATIONS.find((i) => i.key === key);
  if (!def || !SMS_KEYS.includes(key)) return fail("Sağlayıcı geçersiz");
  const back = `/ayarlar/entegrasyonlar/${def.slug}`;
  const s = await db.integrationSetting.findUnique({ where: { key } });
  if (!s) return fail("Önce bağlantı bilgilerini kaydedin", back);
  const r = await providerCheck(key, cfgPlain(key, s.config));
  return r.ok ? done(`Bağlantı başarılı. ${r.lines.join(" · ")}`, back) : fail(r.error, back);
}

export async function saveSmsTemplate(fd: FormData) {
  const me = await requirePerm("sms.send");
  const title = str(fd, "title"), body = str(fd, "body");
  if (!title || !body) return fail("Başlık ve metin gerekli");
  const id = str(fd, "id");
  const t = id ? await db.smsTemplate.update({ where: { id }, data: { title, body } }) : await db.smsTemplate.create({ data: { title, body } });
  await audit(me, id ? "UPDATE" : "CREATE", "SmsTemplate", { entityId: t.id, label: title });
  return done(id ? "Kaydedildi" : "Eklendi");
}
export async function deleteSmsTemplate(fd: FormData) {
  const me = await requirePerm("sms.send");
  const t = await db.smsTemplate.delete({ where: { id: str(fd, "id") } });
  await audit(me, "DELETE", "SmsTemplate", { entityId: t.id, label: t.title });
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
  const me = await requirePerm("settings.integrations");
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
  const SECTION: Record<string, string> = { events: "Olay SMS'leri", maintenance: "Bakım hatırlatma SMS'i", missed: "Kaçan çağrı SMS'i", satisfaction: "Memnuniyet SMS'i", whatsapp: "WhatsApp hatırlatma metni", portal: "Portal deneme numaraları" };
  await audit(me, "UPDATE", "IntegrationSetting", { label: `Otomatik mesaj ayarı: ${SECTION[section]}` });
  return done("Kaydedildi");
}

