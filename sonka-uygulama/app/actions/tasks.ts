"use server";
// Görevler (18-potansiyel-gorevler-profil.md: Görevlerim)
import { actionAt } from "@/lib/actionTime";
import { db } from "@/lib/db";
import { can, requirePerm, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { done, fail } from "@/lib/action";
import { isStaff } from "@/lib/wo";
import { optStr, parseDate, str } from "@/lib/format";
import type { MaintenanceCallResult, TaskCallResult } from "@prisma/client";

const RESULTS = ["GORUSULDU", "ULASILAMADI", "MESGUL", "DUSUNECEK", "OLUMLU", "OLUMSUZ"];
// Görev sonucu → bakım görüşme sonucu (eşleme çıkarım; "Görüşüldü" bakıma işlenmez)
const MAINT_RESULT: Partial<Record<TaskCallResult, MaintenanceCallResult>> = { ULASILAMADI: "ULASILAMADI", MESGUL: "DUSUNECEK", DUSUNECEK: "DUSUNECEK", OLUMLU: "ALACAK", OLUMSUZ: "ISTEMIYOR" };

async function ownTask(me: CurrentUser, id: string) {
  const t = await db.task.findUnique({ where: { id } });
  if (!t) return fail("Görev bulunamadı");
  // Başkasının görevinde işlem yalnız "herkesin görevlerini yönet" yetkisiyle
  if (t.assignedToId !== me.id && t.createdById !== me.id && !can(me, "tasks.all")) return fail("Bu görev size ait değil");
  return t;
}

export async function createTask(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const title = str(fd, "title");
  const dueAt = parseDate(str(fd, "dueAt"));
  const assignedToId = str(fd, "assignedToId") || me.id;
  if (!title) return fail("Ne yapılacağını yazın");
  if (!dueAt) return fail("Ne zaman yapılacağını seçin");
  if (assignedToId !== me.id && !can(me, "tasks.all")) return fail("Başkasına görev atamak için yetki gerekir");
  if (assignedToId !== me.id && !(await isStaff(db, assignedToId, "sales"))) return fail("Görev yalnız kendinize ya da bir satış temsilcisine verilebilir");
  const customerId = optStr(fd, "customerId");
  const t = await db.task.create({ data: { title, dueAt, assignedToId, createdById: me.id, customerId, note: optStr(fd, "note"), createdAt: actionAt() } });
  await audit(me, "CREATE", "Task", { entityId: t.id, label: title, customerId });
  return done("Görev eklendi");
}

/** Görüşmeyi kaydet: sonuç + not; "bitir" ya da ertele */
export async function logTaskCall(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const t = await ownTask(me, str(fd, "id"));
  const r = str(fd, "result");
  const result = RESULTS.includes(r) ? (r as TaskCallResult) : null;
  const note = optStr(fd, "note");
  const action = str(fd, "do"); // finish | note | p1 | p2 | p7 | plus1
  // İnternetsiz telefonda eski liste yüzünden ikinci kez tamamlanmasın
  if (action === "finish" && t.status !== "OPEN") return fail("Bu görev zaten tamamlanmış");
  if (action === "note" && !result && !note) return fail("Görüşme sonucunu seçin ya da not yazın");
  let postponedTo: Date | null = null;
  if (action.startsWith("p") || action === "plus1") {
    const days = action === "plus1" ? 1 : Number(action.slice(1)) || 1;
    const base = action === "plus1" ? new Date(t.dueAt) : new Date();
    postponedTo = new Date(base.getTime() + days * 86400000);
  }
  // Periyodik bakımdan gelen görevde sonuç bakım kaydına da işlenir (18-potansiyel-gorevler-profil.md)
  const mResult = result ? MAINT_RESULT[result] : undefined;
  const reminder = t.maintenanceReminderId ? await db.maintenanceReminder.findUnique({ where: { id: t.maintenanceReminderId } }) : null;
  await db.$transaction([
    db.taskActivity.create({ data: { taskId: t.id, userId: me.id, result, note, postponedTo } }),
    db.task.update({ where: { id: t.id }, data: action === "finish" ? { status: "DONE", completedAt: actionAt() ?? new Date() } : postponedTo ? { dueAt: postponedTo } : {} }),
    ...(reminder?.status === "OPEN" && mResult ? [db.maintenanceCallNote.create({ data: { reminderId: reminder.id, userId: me.id, result: mResult, note, callbackTaskId: postponedTo ? t.id : null } })] : []),
  ]);
  return done(action === "finish" ? "Görev tamamlandı" : postponedTo ? "Görev ertelendi" : "Görüşme kaydedildi");
}

export async function reopenTask(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const t = await ownTask(me, str(fd, "id"));
  await db.task.update({ where: { id: t.id }, data: { status: "OPEN", completedAt: null } });
  return done("Görev yeniden açıldı");
}

export async function updateTask(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const t = await ownTask(me, str(fd, "id"));
  const title = str(fd, "title");
  const dueAt = parseDate(str(fd, "dueAt"));
  const assignedToId = str(fd, "assignedToId") || t.assignedToId;
  if (!title || !dueAt) return fail("Ne yapılacak ve ne zaman zorunlu");
  if (assignedToId !== t.assignedToId && !can(me, "tasks.all")) return fail("Başkasına atamak için yetki gerekir");
  if (assignedToId !== t.assignedToId && assignedToId !== me.id && !(await isStaff(db, assignedToId, "sales"))) return fail("Görev yalnız kendinize ya da bir satış temsilcisine verilebilir");
  await db.task.update({ where: { id: t.id }, data: { title, dueAt, assignedToId, note: optStr(fd, "note") } });
  await audit(me, "UPDATE", "Task", { entityId: t.id, label: title, customerId: t.customerId });
  return done("Görev güncellendi");
}

export async function deleteTask(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const t = await ownTask(me, str(fd, "id"));
  // Silme yumuşak: "Silinen" sekmesinde görünür, yeniden açılabilir
  await db.task.update({ where: { id: t.id }, data: { status: "CANCELLED" } });
  await audit(me, "DELETE", "Task", { entityId: t.id, label: t.title, customerId: t.customerId });
  return done("Görev silindi", "/gorevler");
}
