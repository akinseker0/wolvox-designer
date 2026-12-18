"use server";
// [MÜŞTERİ REVİZE 2026-12-17] Görevler ve hatırlatmalar: tarih + saatli hatırlatma, zamanı gelince uygulama içinde bildirim.
import { db } from "@/lib/db";
import { can, requirePerm, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { done, fail } from "@/lib/action";
import { optStr, parseDate, str } from "@/lib/format";

async function own(me: CurrentUser, id: string) {
  const r = await db.reminder.findUnique({ where: { id } });
  if (!r) return fail("Hatırlatma bulunamadı");
  if (r.userId !== me.id && r.createdById !== me.id && !can(me, "tasks.all")) return fail("Bu hatırlatma size ait değil");
  return r;
}

export async function createReminder(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const title = str(fd, "title").slice(0, 200);
  const remindAt = parseDate(str(fd, "remindAt"));
  const userId = str(fd, "userId") || me.id;
  if (!title) return fail("Neyi hatırlatalım? Kısaca yazın");
  if (!remindAt) return fail("Hatırlatma tarihini ve saatini seçin");
  if (userId !== me.id) {
    if (!can(me, "tasks.all")) return fail("Başkasına hatırlatma eklemek için yetki gerekir");
    if (!(await db.user.findFirst({ where: { id: userId, isActive: true }, select: { id: true } }))) return fail("Kişi bulunamadı");
  }
  const customerId = optStr(fd, "customerId");
  const r = await db.reminder.create({ data: { title, note: optStr(fd, "note")?.slice(0, 500), remindAt, userId, createdById: me.id, customerId } });
  await audit(me, "CREATE", "Reminder", { entityId: r.id, label: `Hatırlatma · ${title}`, customerId });
  return done("Hatırlatma eklendi");
}

/** Tamam: hatırlatma kapanır. */
export async function finishReminder(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const r = await own(me, str(fd, "id"));
  await db.reminder.update({ where: { id: r.id }, data: { status: "DONE", doneAt: new Date() } });
  return done("Hatırlatma kapatıldı");
}

/** Ertele: dakika (10, 60, 1440) kadar sonra yeniden hatırlatır. */
export async function snoozeReminder(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const r = await own(me, str(fd, "id"));
  const min = Number(str(fd, "min"));
  if (![10, 60, 1440].includes(min)) return fail("Erteleme süresi geçersiz");
  await db.reminder.update({ where: { id: r.id }, data: { remindAt: new Date(Date.now() + min * 60_000), status: "OPEN", notifiedAt: null, doneAt: null } });
  return done(min === 1440 ? "Yarın bu saatte yeniden hatırlatılacak" : `${min === 60 ? "1 saat" : "10 dakika"} sonra yeniden hatırlatılacak`);
}

export async function deleteReminder(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const r = await own(me, str(fd, "id"));
  await db.reminder.delete({ where: { id: r.id } });
  await audit(me, "DELETE", "Reminder", { entityId: r.id, label: `Hatırlatma silindi · ${r.title}` });
  return done("Hatırlatma silindi");
}

/** [MÜŞTERİ REVİZE 2026-12-18] Takvimde taşı: açık hatırlatma başka güne sürüklenince saati aynı kalır, günü değişir. */
export async function moveReminder(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const r = await own(me, str(fd, "id"));
  if (r.status !== "OPEN") return fail("Kapanmış hatırlatma taşınamaz");
  const day = str(fd, "day");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("Gün seçin");
  const time = r.remindAt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
  const at = parseDate(`${day}T${time}`);
  if (!at) return fail("Gün geçersiz");
  await db.reminder.update({ where: { id: r.id }, data: { remindAt: at, notifiedAt: null } });
  await audit(me, "UPDATE", "Reminder", { entityId: r.id, label: `Hatırlatma taşındı · ${r.title} → ${day.split("-").reverse().join(".")}` });
  return done("Hatırlatma taşındı");
}
