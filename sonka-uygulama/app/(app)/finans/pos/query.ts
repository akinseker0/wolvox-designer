import "server-only";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { period } from "@/lib/finance";
import { posRows } from "@/lib/bank";

/** POS raporu: dönem çekimleri, komisyon, net, blokede; POS başına işlenmiş komisyon */
export async function posReport(sp: Record<string, string | undefined>) {
  const p = period({ ...sp, donem: sp.donem ?? "ay" });
  const devices = await db.posDevice.findMany({ orderBy: { name: "asc" }, include: { bankAccount: { select: { id: true, name: true } } } });
  const posId = devices.some((d) => d.id === sp.pos) ? sp.pos : undefined;
  const rows = await posRows({ from: p.from, to: p.to }, posId);
  const booked = await db.cashMovement.groupBy({ by: ["refId"], _sum: { amount: true }, where: { category: "POS_KOMISYON", refType: "PosDevice", ...(p.from && p.to ? { createdAt: { gte: p.from, lt: p.to } } : {}) } });
  const per = devices.filter((d) => !posId || d.id === posId).map((d) => {
    const r = rows.filter((x) => x.posId === d.id);
    const sum = (k: "amount" | "commission" | "net") => r.reduce((s, x) => s + x[k], 0);
    return { d, count: r.length, amount: sum("amount"), commission: sum("commission"), net: sum("net"), blocked: r.filter((x) => x.blocked).reduce((s, x) => s + x.net, 0), booked: 0 - n(booked.find((b) => b.refId === d.id)?._sum.amount) || 0 };
  });
  return { p, devices, posId, rows, per };
}
