import "server-only";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { period } from "@/lib/finance";
import { COST_CATEGORIES } from "@/lib/bank-labels";

/** Banka komisyon, masraf ve faiz raporu (geri alınanlar düşülür) */
export async function bankCosts(sp: Record<string, string | undefined>) {
  const p = period({ ...sp, donem: sp.donem ?? "ay" });
  const rows = await db.cashMovement.findMany({
    where: { category: { in: [...COST_CATEGORIES] }, bankAccountId: sp.banka || { not: null }, ...(p.from && p.to ? { createdAt: { gte: p.from, lt: p.to } } : {}) },
    include: { bankAccount: { select: { id: true, name: true, currency: true } }, costCenter: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 5000,
  });
  const banks = new Map<string, { name: string; currency: string; by: Record<string, number> }>();
  for (const r of rows) {
    const b = banks.get(r.bankAccountId!) ?? { name: r.bankAccount!.name, currency: r.bankAccount!.currency, by: {} };
    b.by[r.category!] = (b.by[r.category!] ?? 0) + n(r.amount);
    banks.set(r.bankAccountId!, b);
  }
  return { p, rows, banks };
}
