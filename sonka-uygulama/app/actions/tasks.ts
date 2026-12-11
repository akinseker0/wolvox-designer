"use server";
// Görevler (18-potansiyel-gorevler-profil.md: Görevlerim)
import { db } from "@/lib/db";
import { can, requirePerm, type CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { done, fail } from "@/lib/action";
import { optStr, parseDate, str } from "@/lib/format";
import type { TaskCallResult } from "@prisma/client";

const RESULTS = ["GORUSULDU", "ULASILAMADI", "MESGUL", "DUSUNECEK", "OLUMLU", "OLUMSUZ"];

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
  const customerId = optStr(fd, "customerId");
  const t = await db.task.create({ data: { title, dueAt, assignedToId, createdById: me.id, customerId, note: optStr(fd, "note") } });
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
  const action = str(fd, "do"); // finish | p1 | p2 | p7 | plus1
  let postponedTo: Date | null = null;
  if (action.startsWith("p") || action === "plus1") {
    const days = action === "plus1" ? 1 : Number(action.slice(1)) || 1;
    const base = action === "plus1" ? new Date(t.dueAt) : new Date();
    postponedTo = new Date(base.getTime() + days * 86400000);
  }
  await db.$transaction([
    db.taskActivity.create({ data: { taskId: t.id, userId: me.id, result, note, postponedTo } }),
    db.task.update({ where: { id: t.id }, data: action === "finish" ? { status: "DONE", completedAt: new Date() } : postponedTo ? { dueAt: postponedTo } : {} }),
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
  await db.task.update({ where: { id: t.id }, data: { title, dueAt, assignedToId, note: optStr(fd, "note") } });
  await audit(me, "UPDATE", "Task", { entityId: t.id, label: title, customerId: t.customerId });
  return done("Görev güncellendi");
}

export async function deleteTask(fd: FormData) {
  const me = await requirePerm("tasks.own", "tasks.all");
  const t = await ownTask(me, str(fd, "id"));
  await db.task.delete({ where: { id: t.id } });
  await audit(me, "DELETE", "Task", { entityId: t.id, label: t.title, customerId: t.customerId });
  return done("Görev silindi", "/gorevler");
}
