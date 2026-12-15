// Firma kredi kartı (Wolvox KREDI_KARTI): ekstre dönemi, son ödeme, borç ve kart özeti.
// Kart numarası saklanmaz; kartın borcu CardTransaction toplamıdır (+ borç artar, − azalır).
import { db } from "@/lib/db";
import { isoDate, n } from "@/lib/format";

export const CARD_TX_KIND: Record<string, string> = { HARCAMA: "Harcama", IADE: "İade", ODEME: "Borç ödemesi", FAIZ_MASRAF: "Faiz / masraf" };

const clampDay = (x: number | null | undefined, def: number) => Math.min(28, Math.max(1, Math.trunc(x ?? def)));

/** "2026-12" + k ay */
export function addMonth(ym: string, k: number): string {
  const [y, m] = ym.split("-").map(Number);
  const t = y * 12 + (m - 1) + k;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
}

type CardDays = { statementDay: number | null; dueDay: number | null };

/** Ekstre ayının son ödeme tarihi: son ödeme günü kesim gününden sonraysa aynı ay, değilse sonraki ay. */
export function dueOfMonth(card: CardDays, ym: string): Date {
  const sd = clampDay(card.statementDay, 15), dd = clampDay(card.dueDay, 25);
  const m = dd > sd ? ym : addMonth(ym, 1);
  return new Date(`${m}-${String(dd).padStart(2, "0")}T12:00:00+03:00`);
}

/** Kesim tarihi (ekstre ayının kesim günü) */
export function statementDate(card: CardDays, ym: string): Date {
  return new Date(`${ym}-${String(clampDay(card.statementDay, 15)).padStart(2, "0")}T23:59:59+03:00`);
}

/** İşlemin düştüğü ekstre: gün kesim gününe kadar (dahil) o ayın ekstresi, sonrası sonraki ayın. */
export function statementOf(card: CardDays, date: Date): { month: string; due: Date } {
  const iso = isoDate(date);
  const day = Number(iso.slice(8, 10));
  const month = day <= clampDay(card.statementDay, 15) ? iso.slice(0, 7) : addMonth(iso.slice(0, 7), 1);
  return { month, due: dueOfMonth(card, month) };
}

/** Taksitli tutarı böler: eşit, kuruş farkı son taksitte. */
export function splitInstallments(total: number, count: number): number[] {
  const each = Math.floor((total / count) * 100) / 100;
  const out = Array.from({ length: count }, () => each);
  out[count - 1] = Math.round((total - each * (count - 1)) * 100) / 100;
  return out;
}

export type CardSummary = {
  id: string; name: string; bankName: string | null; last4: string | null; currency: string; closed: boolean;
  limit: number; debt: number; available: number | null;
  openMonth: string; lastMonth: string; lastDue: Date; lastStatementDebt: number; lastLeft: number; overdue: boolean;
  future: { month: string; amount: number }[];
};

/** Kartların borç, limit, son ekstre ve gelecek taksit özeti. */
export async function cardSummaries(where: { id?: string; open?: boolean } = {}): Promise<CardSummary[]> {
  const cards = await db.bankAccount.findMany({
    where: { kind: "KREDI_KARTI", ...(where.id ? { id: where.id } : {}), ...(where.open ? { closedAt: null } : {}) },
    orderBy: { name: "asc" },
  });
  if (!cards.length) return [];
  const sums = await db.cardTransaction.groupBy({ by: ["bankAccountId", "statementMonth", "kind"], _sum: { amount: true }, where: { bankAccountId: { in: cards.map((c) => c.id) } } });
  const now = new Date();
  return cards.map((c) => {
    const rows = sums.filter((s) => s.bankAccountId === c.id).map((s) => ({ month: s.statementMonth, kind: s.kind, amount: n(s._sum.amount) }));
    const open = statementOf(c, now).month;
    const last = addMonth(open, -1);
    const debt = rows.reduce((s, r) => s + r.amount, 0);
    const paid = -rows.filter((r) => r.kind === "ODEME").reduce((s, r) => s + r.amount, 0);
    const charged = rows.filter((r) => r.kind !== "ODEME" && r.month <= last).reduce((s, r) => s + r.amount, 0);
    const lastLeft = Math.max(0, Math.round((charged - paid) * 100) / 100);
    const lastDue = dueOfMonth(c, last);
    const fut = new Map<string, number>();
    for (const r of rows) if (r.kind !== "ODEME" && r.month > open) fut.set(r.month, (fut.get(r.month) ?? 0) + r.amount);
    const limit = n(c.creditLimit);
    return {
      id: c.id, name: c.name, bankName: c.bankName, last4: c.last4, currency: c.currency, closed: !!c.closedAt,
      limit, debt: Math.round(debt * 100) / 100, available: limit ? Math.round((limit - debt) * 100) / 100 : null,
      openMonth: open, lastMonth: last, lastDue, lastStatementDebt: Math.round(charged * 100) / 100, lastLeft,
      overdue: lastLeft > 0.009 && lastDue.getTime() < now.getTime(),
      future: [...fut.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, amount]) => ({ month, amount: Math.round(amount * 100) / 100 })),
    };
  });
}
