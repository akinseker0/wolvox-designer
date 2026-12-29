import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { finTabs, monthLabel, validMonth } from "@/lib/finance";
import { ledgerCategories, ledgerEntries, shiftMonth } from "@/lib/incomeExpense";
import { PageHead, Card, SubTabs, Stat, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { copyBudgetFromPrev, saveBudgets } from "@/app/actions/incomeExpense";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 12a.5, 12c.6] Aylık gider bütçesi: kategori başına tutar, gerçekleşen ve fark. */
export default async function GiderButcesi({ searchParams }: { searchParams: Promise<{ ay?: string }> }) {
  const u = await requirePerm("finance.incomeExpense");
  const month = validMonth((await searchParams).ay);
  const [cats, budgets, entries, prevCount] = await Promise.all([
    ledgerCategories("EXPENSE", false),
    db.ledgerBudget.findMany({ where: { period: month } }),
    ledgerEntries(month, month),
    db.ledgerBudget.count({ where: { period: shiftMonth(month, -1) } }),
  ]);
  const bud = new Map(budgets.map((b) => [b.categoryId, n(b.amount)]));
  const act = new Map<string, number>();
  let uncategorized = 0;
  for (const e of entries) if (e.kind === "EXPENSE") { if (e.categoryId) act.set(e.categoryId, (act.get(e.categoryId) ?? 0) + e.amount); else uncategorized += e.amount; }
  const shown = cats.filter((c) => c.active || bud.has(c.id) || act.has(c.id));
  const tb = [...bud.values()].reduce((a, b) => a + b, 0), ta = [...act.values()].reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHead title="Gider bütçesi" sub="Her gider kategorisi için aylık bütçe; gerçekleşen tutar gelir / gider defteri ve işlenmiş masraf faturalarından (KDV hariç) gelir." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gelir-gider/butce" />
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Link className="btn sm" href={`/finans/gelir-gider/butce?ay=${shiftMonth(month, -1)}`}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={`/finans/gelir-gider/butce?ay=${shiftMonth(month, 1)}`}>›</Link>
        <Link className="btn sm" href={`/finans/gelir-gider?ay=${month}`}>Gelir / gider</Link>
        <Link className="btn sm" href={`/finans/gelir-gider/rapor?donem=ay&yil=${month.slice(0, 4)}`}>Rapor</Link>
        {prevCount ? <KeepForm action={copyBudgetFromPrev}><input type="hidden" name="month" value={month} /><Submit className="sm" confirm="Önceki ayın bütçesi bu aya kopyalansın mı? Bu ayın aynı kategorideki tutarları değişir.">Önceki aydan kopyala</Submit></KeepForm> : null}
      </div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="blue" label="Bütçe" value={tl(tb)} />
        <Stat color="red" label="Gerçekleşen (bütçeli + bütçesiz kategoriler)" value={tl(ta + uncategorized)} />
        <Stat color={tb - ta < 0 ? "orange" : "green"} label="Bütçeli kategorilerde kalan" value={tl([...bud].reduce((s, [k, v]) => s + v - (act.get(k) ?? 0), 0))} />
      </div>
      <Card title="Kategori bütçeleri">
        <KeepForm action={saveBudgets}>
          <input type="hidden" name="month" value={month} />
          <Table head={["Kategori", "Bütçe (₺)", <span key="a" className="r">Gerçekleşen</span>, <span key="f" className="r">Kalan</span>, <span key="p" className="r">Kullanım</span>]}>
            {shown.map((c) => {
              const b = bud.get(c.id), a = Math.round((act.get(c.id) ?? 0) * 100) / 100;
              return (
                <tr key={c.id}>
                  <td>{c.name}{c.active ? null : <span className="small muted"> · pasif</span>}</td>
                  <td><NumInput kind="money" name={`b_${c.id}`} min="0" defaultValue={b ?? ""} style={{ maxWidth: 140 }} /></td>
                  <td className="r">{tl(a)}</td>
                  <td className={`r ${b != null && a > b ? "neg" : ""}`}>{b != null ? tl(b - a) : "—"}</td>
                  <td className={`r ${b != null && a > b ? "neg" : ""}`}>{b ? `%${Math.round((a / b) * 100)}` : "—"}</td>
                </tr>
              );
            })}
            {uncategorized ? <tr><td className="muted">Kategorisiz giderler</td><td /><td className="r">{tl(uncategorized)}</td><td /><td /></tr> : null}
          </Table>
          <div className="inline" style={{ marginTop: 10, flexWrap: "wrap" }}>
            <label className="f">Uygula<select name="scope" defaultValue=""><option value="">Yalnız {monthLabel(month)}</option><option value="YIL">{monthLabel(month)} ve yıl sonuna kadarki aylar</option></select></label>
            <Submit className="primary">Bütçeyi kaydet</Submit>
          </div>
          <p className="small muted">Boş bırakılan ya da 0 yazılan kategorinin bütçesi silinir.</p>
        </KeepForm>
      </Card>
    </>
  );
}
