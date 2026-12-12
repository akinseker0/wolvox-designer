import "server-only";
import { db } from "./db";
import { n } from "./format";
import { monthBounds } from "./finance";

const r2 = (x: number) => Math.round(x * 100) / 100;

/**
 * Partner hesap özeti. Bakiye (+ borcumuz, − alacağımız):
 * partner işlerinde bizim aldığımız tahsilat (+) − firma hakedişi (−), ödeme yaptıysak (−), ödeme aldıysak (+).
 * [ÇIKARIM] Formül canlı sitenin açıklama metninden çıkarıldı.
 */
export async function partnerStatement(partnerId: string, month: string) {
  const b = monthBounds(month);
  const partner = await db.partner.findUnique({ where: { id: partnerId } });
  if (!partner) return null;
  const wos = await db.workOrder.findMany({
    where: { partnerId, status: { in: ["DONE", "COMPLETED"] } },
    select: {
      id: true, orderNo: true, doneAt: true, totalAmount: true, addressSnapshot: true,
      customer: { select: { name: true } }, address: { select: { district: true } }, service: { select: { name: true } },
      items: { select: { name: true } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true, collectedByPartner: true, createdAt: true } },
    },
    orderBy: { doneAt: "asc" },
  });
  const shares = await db.earning.findMany({ where: { type: "FIRMA_PAYI", workOrder: { partnerId } }, select: { workOrderId: true, amount: true, createdAt: true } });
  const settlements = await db.partnerSettlement.findMany({ where: { partnerId }, orderBy: { createdAt: "asc" } });

  type Mv = { at: Date; label: string; note: string; amount: number };
  const moves: Mv[] = [];
  for (const w of wos) for (const p of w.payments) if (!p.collectedByPartner) moves.push({ at: p.createdAt, label: "Bizim tahsilat", note: `${w.orderNo} · ${w.customer.name}`, amount: n(p.amount) });
  for (const s of shares) { const w = wos.find((x) => x.id === s.workOrderId); moves.push({ at: s.createdAt, label: "Firma hakedişi", note: w ? `${w.orderNo} · ${w.customer.name}` : "", amount: -n(s.amount) }); }
  for (const s of settlements) moves.push({ at: s.createdAt, label: s.direction === "BIZ_ODEDIK" ? "Ödeme yaptık" : "Ödeme aldık", note: s.note ?? "", amount: s.direction === "BIZ_ODEDIK" ? -n(s.amount) : n(s.amount) });
  moves.sort((a, b) => a.at.getTime() - b.at.getTime());
  const start = r2(moves.filter((m) => m.at < b.from).reduce((s, m) => s + m.amount, 0));
  const monthMoves = moves.filter((m) => m.at >= b.from && m.at < b.to);
  const end = r2(start + monthMoves.reduce((s, m) => s + m.amount, 0));
  const balance = r2(moves.reduce((s, m) => s + m.amount, 0));

  const jobs = wos.filter((w) => w.doneAt && w.doneAt >= b.from && w.doneAt < b.to).map((w) => {
    const us = w.payments.filter((p) => !p.collectedByPartner).reduce((s, p) => s + n(p.amount), 0);
    const them = w.payments.filter((p) => p.collectedByPartner).reduce((s, p) => s + n(p.amount), 0);
    const share = shares.filter((s) => s.workOrderId === w.id).reduce((s, x) => s + n(x.amount), 0);
    const snap = (w.addressSnapshot ?? {}) as { district?: string };
    return {
      id: w.id, orderNo: w.orderNo, doneAt: w.doneAt!, customer: w.customer.name, district: w.address?.district ?? snap.district ?? "",
      what: [w.service.name, ...w.items.map((i) => i.name)].filter((x, i, a) => a.indexOf(x) === i).join(", "),
      total: n(w.totalAmount), us, them, remaining: r2(Math.max(0, n(w.totalAmount) - us - them)), share, shareSet: shares.some((s) => s.workOrderId === w.id),
    };
  });
  const sum = (k: "total" | "us" | "them" | "remaining" | "share") => r2(jobs.reduce((s, j) => s + j[k], 0));
  return { partner, jobs, moves: monthMoves, start, end, balance, totals: { total: sum("total"), us: sum("us"), them: sum("them"), remaining: sum("remaining"), share: sum("share") } };
}
