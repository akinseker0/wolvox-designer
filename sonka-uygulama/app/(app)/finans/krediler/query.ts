import "server-only";
import { db } from "@/lib/db";
import { n } from "@/lib/format";

/** Krediler ve taksit özetleri (kredi raporu) */
export async function loans(open?: boolean) {
  const rows = await db.bankLoan.findMany({ where: open == null ? {} : open ? { closedAt: null } : { closedAt: { not: null } }, include: { bankAccount: { select: { name: true } }, installments: { orderBy: { no: "asc" } } }, orderBy: { startDate: "desc" } });
  const now = Date.now();
  return rows.map((l) => {
    const paid = l.installments.filter((i) => i.paidAt);
    const left = l.installments.filter((i) => !i.paidAt);
    const next = left[0] ?? null;
    return {
      l, paidCount: paid.length, leftCount: left.length,
      paidTotal: paid.reduce((s, i) => s + n(i.total), 0),
      leftPrincipal: left.reduce((s, i) => s + n(i.principal), 0),
      leftTotal: left.reduce((s, i) => s + n(i.total), 0),
      overdue: left.filter((i) => i.dueDate.getTime() < now).length,
      next,
    };
  });
}
