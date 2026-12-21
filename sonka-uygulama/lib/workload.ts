import "server-only";
// [Müşteri isteği, 2026-12-21] Personel iş yükü raporu: her teknisyenin bugün ve bu hafta planlı işi, açık ve geciken işi,
// seçilen tarih aralığında bitirdiği iş. İş yükü işi yapan teknisyene göre sayılır (satıcı değil); atanmamış işler "Merkez" satırında.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { dashPeriod } from "./dashboard";
import { dayStart } from "./format";
import { addDays } from "./finance";
import { staffWhere } from "./wo";

const OPEN = ["CENTER", "ASSIGNED", "POSTPONED"] as const;
const DONE = ["DONE", "COMPLETED"] as const;

export type WorkloadRow = { id: string | null; name: string; isActive: boolean; bugun: number; bugunBiten: number; hafta: number; acik: number; geciken: number; biten: number };

export async function workload(from: Date, to: Date) {
  const today = dayStart(), tomorrow = addDays(today, 1);
  const week = dashPeriod("hafta");
  const notCancelled = { status: { not: "CANCELLED" as const } };
  const doneIn = (a: Date, b: Date): Prisma.WorkOrderWhereInput => ({ status: { in: [...DONE] }, OR: [{ doneAt: { gte: a, lt: b } }, { doneAt: null, completedAt: { gte: a, lt: b } }] });
  const by = (where: Prisma.WorkOrderWhereInput) => db.workOrder.groupBy({ by: ["technicianId"], where, _count: { _all: true } });
  const [users, bugun, bugunBiten, hafta, acik, geciken, biten] = await Promise.all([
    db.user.findMany({ where: { OR: [staffWhere("staff.technician"), { techWorkOrders: { some: {} } }] }, select: { id: true, name: true, isActive: true }, orderBy: [{ isActive: "desc" }, { name: "asc" }] }),
    by({ ...notCancelled, scheduledAt: { gte: today, lt: tomorrow } }),
    by(doneIn(today, tomorrow)),
    by({ ...notCancelled, scheduledAt: { gte: week.from, lt: week.to } }),
    by({ status: { in: [...OPEN] } }),
    by({ status: { in: [...OPEN] }, scheduledAt: { lt: today } }),
    by(doneIn(from, to)),
  ]);
  const get = (l: { technicianId: string | null; _count: { _all: number } }[], id: string | null) => l.find((x) => x.technicianId === id)?._count._all ?? 0;
  const row = (id: string | null, name: string, isActive: boolean): WorkloadRow => ({ id, name, isActive, bugun: get(bugun, id), bugunBiten: get(bugunBiten, id), hafta: get(hafta, id), acik: get(acik, id), geciken: get(geciken, id), biten: get(biten, id) });
  const rows = users.map((x) => row(x.id, x.name, x.isActive))
    // ayrılmış ve şu an hiçbir sayısı olmayan personel listeyi kalabalıklaştırmasın
    .filter((r) => r.isActive || r.bugun + r.hafta + r.acik + r.biten > 0);
  const merkez = row(null, "Atanmamış (merkez)", true);
  return { rows, merkez, week };
}
