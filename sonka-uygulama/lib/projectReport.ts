import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { projectTotals, costByCat, advanceBalance, billNet, PROJECT_STATUS } from "./project";
import { projectExtras, projectServices, serviceExtras, withServices } from "./projectCosts";

/** [MÜŞTERİ 11c] Proje raporu: gider türü kırılımı, kâr, kalan alacak, avans. Bütçe ve aşama sütunları kalktı (müşteri isteği, 2026-12-17). */
export async function projectReport(f: { durum?: string; q?: string; bas?: Date | null; bit?: Date | null }) {
  const term = (f.q ?? "").trim();
  const where: Prisma.ProjectWhereInput = {
    ...(f.durum && PROJECT_STATUS[f.durum] ? { status: f.durum as never } : {}),
    ...(term ? { OR: [{ name: { contains: term } }, { code: { contains: term } }, { customer: { name: { contains: term } } }] } : {}),
    ...(f.bas || f.bit ? { startDate: { ...(f.bas ? { gte: f.bas } : {}), ...(f.bit ? { lte: f.bit } : {}) } } : {}),
  };
  const rows = await db.project.findMany({
    where, orderBy: { startDate: "desc" },
    include: { customer: { select: { id: true, name: true } }, manager: { select: { name: true } }, items: true, collections: true, progressBills: true },
  });
  const [extras, svcAll] = await Promise.all([projectExtras(rows.map((p) => p.id)), projectServices(rows.map((p) => p.id))]);
  return rows.map((p) => {
    const ex = extras.filter((e) => e.projectId === p.id);
    const svcs = svcAll.filter((s) => s.projectId === p.id);
    const base = withServices(projectTotals(p), svcs);
    const cat = costByCat(p.items, [...ex, ...serviceExtras(svcs)]);
    const cost = Object.values(cat).reduce((a, v) => a + v, 0);
    const billed = p.progressBills.filter((b) => b.status === "ONAYLI").reduce((a, b) => a + billNet(b), 0);
    return {
      id: p.id, code: p.code, name: p.name, customer: p.customer, manager: p.manager?.name ?? null, status: p.status, startDate: p.startDate, endDate: p.endDate,
      contract: n(p.contractAmount), income: base.income, cost, cat, profit: base.income - cost, collected: base.collected, rest: base.rest,
      advance: advanceBalance(p.collections, p.progressBills), billed,
    };
  });
}
export type ProjectReportRow = Awaited<ReturnType<typeof projectReport>>[number];
