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
