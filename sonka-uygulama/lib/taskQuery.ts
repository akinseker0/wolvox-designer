import "server-only";
import type { Prisma, TaskCallResult, TaskSource } from "@prisma/client";
import { can, type CurrentUser } from "./auth";
import { parseDate, dayStart, parseDateEnd } from "./format";

export type TaskFilter = { durum?: string; kim?: string; q?: string; kaynak?: string; sonuc?: string; bas?: string; bit?: string };

export function dayBounds() {
  const start = dayStart();
  const end = new Date(start.getTime() + 86400000 - 1);
  return { start, end };
}

/** Kişi + arama + gelişmiş süzgeç (sekme hariç) */
export function taskBaseWhere(u: CurrentUser, f: TaskFilter): Prisma.TaskWhereInput {
  const kim = can(u, "tasks.all") ? f.kim || "me" : "me";
  const q = f.q?.trim();
  const digits = q?.replace(/\D/g, "").replace(/^0/, "") ?? "";
  const bas = parseDate(f.bas ?? "");
  const bit = parseDateEnd(f.bit ?? "");
  
  return {
    ...(kim === "me" ? { assignedToId: u.id } : kim === "all" ? {} : { assignedToId: kim }),
    ...(f.kaynak ? { source: f.kaynak as TaskSource } : {}),
    ...(f.sonuc ? { activities: { some: { result: f.sonuc as TaskCallResult } } } : {}),
    ...(bas || bit ? { dueAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } } : {}),
    ...(q ? {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { note: { contains: q, mode: "insensitive" } },
        { customer: { name: { contains: q, mode: "insensitive" } } },
        ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }] : []),
      ],
    } : {}),
  };
}

export const TASK_TABS: { key: string; label: string; counted: boolean }[] = [
  { key: "", label: "Yapılacaklar", counted: true },
  { key: "GECIKEN", label: "Geciken", counted: true },
  { key: "BUGUN", label: "Bugün", counted: true },
  { key: "OPEN", label: "Tüm açık", counted: true },
  { key: "DONE", label: "Tamamlanan", counted: true },
  { key: "CANCELLED", label: "Silinen", counted: false },
];

export function tabWhere(key: string): Prisma.TaskWhereInput {
  const { start, end } = dayBounds();
  switch (key) {
    case "GECIKEN": return { status: "OPEN", dueAt: { lt: start } };
    case "BUGUN": return { status: "OPEN", dueAt: { gte: start, lte: end } };
    case "OPEN": return { status: "OPEN" };
    case "DONE": return { status: "DONE" };
    case "CANCELLED": return { status: "CANCELLED" };
    default: return { status: "OPEN", dueAt: { lte: end } };
  }
}

export const TASK_RESULT: Record<string, string> = {
  GORUSULDU: "Görüşüldü", ULASILAMADI: "Ulaşılamadı / açmadı", MESGUL: "Meşgul, tekrar aranacak",
  DUSUNECEK: "Düşünecek", OLUMLU: "Olumlu (servis/satış)", OLUMSUZ: "Olumsuz / istemiyor",
};
