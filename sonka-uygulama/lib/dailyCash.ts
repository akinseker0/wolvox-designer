import "server-only";
import { db } from "./db";
import { n } from "./format";
import { addDays, dayStart } from "./finance";

export type DailyRow = { id: string; name: string; type: string; jobs: number; start: number; collected: number; handOut: number; handIn: number; earning: number; other: number; end: number };

/** Günlük kasa: teknisyen kasaları ve merkez kasa, yalnız nakit */
export async function dailyCash(day: Date) {
  const from = dayStart(day), to = addDays(from, 1);
  const boxes = await db.cashbox.findMany({ where: { type: { in: ["TECHNICIAN", "CENTER"] } }, include: { technician: { select: { name: true, isActive: true } } }, orderBy: [{ type: "desc" }, { name: "asc" }] });
  const before = await db.cashMovement.groupBy({ by: ["cashboxId"], _sum: { amount: true }, where: { method: "CASH", cashboxId: { in: boxes.map((b) => b.id) }, createdAt: { lt: from } } });
  const moves = await db.cashMovement.findMany({ where: { method: "CASH", cashboxId: { in: boxes.map((b) => b.id) }, createdAt: { gte: from, lt: to } }, select: { cashboxId: true, amount: true, kind: true, refType: true, refId: true } });
  const rows: DailyRow[] = boxes.map((b) => {
    const m = moves.filter((x) => x.cashboxId === b.id);
    const sum = (k: string[]) => m.filter((x) => k.includes(x.kind)).reduce((s, x) => s + n(x.amount), 0);
    const start = n(before.find((x) => x.cashboxId === b.id)?._sum.amount);
    const collected = sum(["TAHSILAT"]), handOut = -sum(["TESLIM_CIKIS"]), handIn = sum(["TESLIM_GIRIS"]), earning = -sum(["HAKEDIS_ODEME"]);
    const total = m.reduce((s, x) => s + n(x.amount), 0);
    const other = total - collected + handOut - handIn + earning;
    const jobs = new Set(m.filter((x) => x.kind === "TAHSILAT" && x.refId).map((x) => x.refId)).size;
    return { id: b.id, name: b.technician?.name ?? b.name, type: b.type, jobs, start, collected, handOut, handIn, earning, other, end: start + total };
  }).filter((r) => r.type === "CENTER" || Math.abs(r.start) > 0.009 || Math.abs(r.end) > 0.009 || r.collected || r.handOut || boxes.find((b) => b.id === r.id)?.technician?.isActive);
  const tech = rows.filter((r) => r.type === "TECHNICIAN");
  return { rows, from, collected: tech.reduce((s, r) => s + r.collected, 0), handedOver: tech.reduce((s, r) => s + r.handOut, 0), techEnd: tech.reduce((s, r) => s + r.end, 0) };
}
