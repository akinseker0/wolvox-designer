import "server-only";
import { db } from "./db";
import { n } from "./format";
import { ledgerProjectShares } from "./incomeExpense";

/** [MÜŞTERİ 11b.9] Projeye bağlanmış dış giderler: işlenmiş masraf faturası satırları (KDV hariç, TL) ve gelir-gider defterindeki giderler (projelere dağıtılmışsa her projeye kendi payı).
 *  Alış faturası projeye yazılmaz; malzeme projede "kullanılan ürün" olarak eklendiğinde gider olur (çift sayılmasın). */
export type Extra = { projectId: string; cat: string; amount: number; label: string; href: string; date: Date | null };

export async function projectExtras(projectIds: string[]): Promise<Extra[]> {
  if (!projectIds.length) return [];
  const [lines, ledger] = await Promise.all([
    db.invoiceLine.findMany({
      where: { invoice: { direction: "GELEN", docType: "MASRAF", status: "SENT" }, OR: [{ projectId: { in: projectIds } }, { projectId: null, invoice: { projectId: { in: projectIds } } }] },
      select: { net: true, name: true, projectId: true, invoice: { select: { id: true, projectId: true, docNo: true, buyerName: true, issuedAt: true } } },
    }),
    ledgerProjectShares(projectIds),
  ]);
  return [
    ...lines.map((l) => ({ projectId: (l.projectId ?? l.invoice.projectId)!, cat: "DIGER", amount: n(l.net), label: `Masraf faturası ${l.invoice.docNo ?? ""} · ${l.invoice.buyerName ?? ""} · ${l.name}`, href: `/fatura/alis/${l.invoice.id}`, date: l.invoice.issuedAt })),
    ...ledger.map((x) => ({ projectId: x.projectId, cat: "DIGER", amount: x.amount, label: `Gider: ${x.title}`, href: `/finans/gelir-gider/${x.id}`, date: x.date })),
  ];
}

/** [MÜŞTERİ 2026-12-25] Projeye bağlı servisler: kullanılan malzeme (alış maliyetiyle) ve personel hakedişi projenin gideri;
 *  "Ayrıca ücretli" serviste servis bedeli projenin geliri, servisten alınan para projenin tahsilatı. İptal edilen servis sayılmaz.
 *  "Proje bedeline dahil" serviste müşteriye ayrıca bir şey yazılmaz (kalemler 0 TL), gelir projenin kendi kalemlerinden gelir. */
export type ProjectService = { projectId: string; id: string; orderNo: number; service: string; date: Date | null; status: string; mode: string; income: number; material: number; labor: number; paid: number };

export async function projectServices(projectIds: string[]): Promise<ProjectService[]> {
  if (!projectIds.length) return [];
  const rows = await db.workOrder.findMany({
    where: { projectId: { in: projectIds }, status: { not: "CANCELLED" } },
    select: {
      id: true, orderNo: true, projectId: true, projectMode: true, status: true, scheduledAt: true, doneAt: true, totalAmount: true, service: { select: { name: true } },
      items: { select: { kind: true, quantity: true, unitCost: true, fromSale: true, result: true } },
      externals: { select: { cost: true } },
      earnings: { select: { type: true, amount: true } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } },
    },
    orderBy: { orderNo: "asc" },
  });
  const r2 = (x: number) => Math.round(x * 100) / 100;
  return rows.map((w) => {
    const done = w.status === "DONE" || w.status === "COMPLETED";
    const paid = w.projectMode === "UCRETLI" ? w.payments.reduce((a, p) => a + n(p.amount), 0) : 0;
    return {
      projectId: w.projectId!, id: w.id, orderNo: w.orderNo, service: w.service.name, date: w.doneAt ?? w.scheduledAt, status: w.status, mode: w.projectMode ?? "DAHIL",
      income: w.projectMode === "UCRETLI" && done ? r2(n(w.totalAmount)) : 0,
      // [DENETİM 2026-12-28] Kâr / Zarar ve Gelir / Gider ile aynı hesap: yapılmayan kalem sayılmaz, dış servis gideri malzemeye,
      // satıcı / satış primi işçiliğe girer (önce proje sayfası primi ve dış servisi düşmüyordu)
      material: r2(w.items.filter((i) => i.kind === "PRODUCT" && !i.fromSale && i.result !== "CANCELLED" && i.result !== "NOT_DONE").reduce((a, i) => a + n(i.quantity) * n(i.unitCost ?? 0), 0) + w.externals.reduce((a, e) => a + n(e.cost), 0)),
      labor: r2(w.earnings.filter((e) => e.type === "IS_EMRI" || e.type === "SATICI_PRIMI" || e.type === "SATIS_PRIMI").reduce((a, e) => a + n(e.amount), 0)),
      paid: r2(paid),
    };
  });
}

/** Servislerin gider türüne göre payı (proje raporundaki tür kırılımı için) */
export const serviceExtras = (svcs: ProjectService[]): { cat: string; amount: number }[] =>
  svcs.flatMap((s) => [{ cat: "MALZEME", amount: s.material }, { cat: "ISCILIK", amount: s.labor }]).filter((x) => x.amount);

/** Proje toplamlarına bağlı servisleri ekler */
export function withServices<T extends { income: number; cost: number; profit: number; collected: number; rest: number }>(t: T, svcs: ProjectService[]): T {
  const income = svcs.reduce((a, s) => a + s.income, 0), cost = svcs.reduce((a, s) => a + s.material + s.labor, 0), paid = svcs.reduce((a, s) => a + s.paid, 0);
  const inc = t.income + income, col = t.collected + paid;
  return { ...t, income: inc, cost: t.cost + cost, profit: t.profit + income - cost, collected: col, rest: inc - col };
}
