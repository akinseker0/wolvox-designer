import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { FEATURES } from "@/lib/features";
import { can, requirePerm } from "@/lib/auth";
import { d, qty, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { karZarar } from "@/lib/profit";
import { COST_TYPE } from "@/lib/service-core";
import { dateRange } from "@/lib/range";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";

export default async function Kar({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  const u = await requirePerm("finance.reports");
  const sp = await searchParams;
  const r = dateRange(sp.bas, sp.bit);
  const p = await karZarar(r.from, r.to);
  const rate = p.revenue > 0 ? Math.round((p.net / p.revenue) * 1000) / 10 : 0;
  // [2026-12-29 kullanıcı: "wolvoxla aynı yönde olsun ürün karı da net kar da görünsün"] yukarıdan aşağı tek akış; her tutar bir kez yazılır.
  // Eksi satırlarda tutar artı yazılır, işaret satırın başındadır. Sıfır olan isteğe bağlı satırlar gösterilmez.
  const Line = ({ sign, label, value, note, sum, hide }: { sign?: "+" | "−" | "="; label: string; value: number; note?: string; sum?: boolean; hide?: boolean }) => hide ? null : (
    <div className={sum ? "sum" : undefined}>
      <span>{sign ? <span className="muted">{sign} </span> : null}{label}{note ? <span className="small muted"> · {note}</span> : null}</span>
      <span className={`v ${sum && value < 0 ? "neg" : ""}`}>{tl(value)}</span>
    </div>
  );
  const GroupTable = ({ rows }: { rows: typeof p.byGroup }) => rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
    <Table head={["", <span key="1" className="r">Servis</span>, <span key="2" className="r">Ciro</span>, <span key="3" className="r">Maliyet</span>, <span key="4" className="r">Hakediş + prim</span>, <span key="5" className="r">Net kâr</span>]}>
      {rows.map((g) => <tr key={g.name}><td>{g.name}</td><td className="r">{g.count}</td><td className="r">{tl(g.revenue)}</td><td className="r">{tl(g.cost)}</td><td className="r">{tl(g.pay)}</td><td className={`r ${g.net < 0 ? "neg" : ""}`}><b>{tl(g.net)}</b></td></tr>)}
    </Table>
  );
  return (
    <>
      <PageHead title="Kâr / Zarar" sub={"Yapılan servisler, mağaza satışları, iadeler ve dönemin giderleri. Tutarlar KDV hariçtir." + (FEATURES.partner ? " Partner servisinde ciro = firma hakedişi, ürün partner malı olduğundan maliyet düşülmez." : "") + " Tarih servisin / satışın yapıldığı gün, iadede iade faturasının, giderde belgenin tarihi."}>
        {can(u, "finance.export") ? <a className="btn" href={`/finans/kar/disa-aktar?bas=${r.bas}&bit=${r.bit}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kar" />
      <Card>
        <form className="inline" action="/finans/kar">
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={r.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={r.bit} /></label>
          <button>Filtrele</button>
        </form>
      </Card>
      {p.missingCost ? <div className="warnbox">Alış fiyatı girilmemiş ürün var ({p.missingCost} satır); bu satırların maliyeti 0 sayıldı.</div> : null}
      {p.duplicates ? <div className="warnbox">Giderlerde olası çift kayıt var ({p.duplicates}); <Link href="/finans/gelir-gider">Gelir / gider</Link> sayfasında uyarıya bakın.</div> : null}
      <Card title={`${p.woCount} servis, ${p.saleCount} satış${p.returnCount ? `, ${p.returnCount} iade` : ""}`}>
        <div className="kz">
          <Line label="Satış (KDV hariç)" value={p.productNet} note={`KDV dahil ${tl(p.productGross)}`} />
          <Line sign="−" label="İadeler" value={-p.returnNet} hide={!p.returnNet} />
          <Line sign="−" label="Ürün maliyeti" value={p.productCost} />
          <Line sign="=" label="Ürün kârı" value={p.productProfit} sum />
          <Line sign="+" label="İşçilik ve hizmet geliri" value={p.serviceNet} />
          <Line sign="−" label="Dış servis" value={p.externalCost} hide={!p.externalCost} />
          <Line sign="−" label="Personel hakedişi" value={p.earning} />
          <Line sign="−" label="Satıcı primi" value={p.bonus} hide={!p.bonus} />
          <Line sign="+" label="Proje kârı" value={p.project.amount} note={`${p.project.count} proje`} hide={!p.project.count} />
          <Line sign="+" label="Diğer gelirler" value={p.otherIncome} hide={!p.otherIncome} />
          <Line sign="−" label="Masraf faturaları" value={p.expenses.masraf} hide={!p.expenses.masraf} />
          <Line sign="−" label="Gelir / gider listesindeki giderler" value={p.expenses.ledger} hide={!p.expenses.ledger} />
          <Line sign="−" label="Personel maaşı, prim ve SGK" value={p.expenses.staff} hide={!p.expenses.staff} />
          <Line sign="−" label="Banka masrafı ve faiz" value={p.expenses.bank} hide={!p.expenses.bank} />
          <Line sign="=" label="Net kâr" value={p.net} note={`kâr oranı %${rate.toLocaleString("tr-TR")}`} sum />
        </div>
        {p.projectWoCount ? <p className="small muted">Projeye bağlı {p.projectWoCount} servis aşağıdaki listelerde değil, Proje kârı satırında (<Link href="/projeler">Projeler</Link>).</p> : null}
      </Card>
      <Card title="Servis cirosu türüne göre">
        <div className="grid g4">
          {Object.entries(COST_TYPE).map(([k, l]) => <div key={k} className="stat"><div className="l">{l}</div><div>{tl(p.serviceMix[k] ?? 0)}</div></div>)}
        </div>
        {p.warrantyCost ? <p className="small muted">Garanti kapsamındaki parçaların maliyeti (müşteriye 0) {tl(p.warrantyCost)}, ürün maliyetine dahil.</p> : null}
      </Card>
      {FEATURES.partner ? (
        <div className="grid g2">
          <Card title="Müşteri grubuna göre"><GroupTable rows={p.byGroup} /></Card>
          <Card title="Hizmete göre"><GroupTable rows={p.byService} /></Card>
        </div>
      ) : <Card title="Hizmete göre"><GroupTable rows={p.byService} /></Card>}
      <Card title="Satılan / kullanılan ürünler">
        {p.products.length === 0 ? <Empty>Ürün yok.</Empty> : (
          <Table head={["Ürün", <span key="1" className="r">Miktar</span>, <span key="2" className="r">Satış</span>, <span key="3" className="r">Alış maliyeti</span>, <span key="4" className="r">Kâr</span>]}>
            {p.products.map((x) => <tr key={x.name}><td>{x.name}</td><td className="r">{qty(x.qty)}</td><td className="r">{tl(x.revenue)}</td><td className="r">{tl(x.cost)}</td><td className="r">{tl(x.revenue - x.cost)}</td></tr>)}
          </Table>
        )}
      </Card>
      <Card title="Servisler, satışlar ve iadeler">
        {p.rows.length === 0 ? <Empty>Bu aralıkta servis, satış veya iade yok.</Empty> : (
          <Table head={["Tarih", "Servis / satış", "Müşteri", "Hizmet", <span key="1" className="r">Ciro</span>, <span key="2" className="r">Maliyet</span>, <span key="3" className="r">Hakediş</span>, <span key="4" className="r">Prim</span>, <span key="5" className="r">Net</span>]}>
            {p.rows.map((x) => (
              <tr key={x.kind + x.id}>
                <td>{d(x.at)}</td>
                <td>{x.kind === "WO" ? <Link href={`/is-emirleri/${x.id}`}>{x.no}</Link> : x.kind === "IADE" ? <Link href={`/fatura/${x.id}`}>İade {x.docNo}</Link> : `Satış ${x.no}`}</td>
                <td>{x.customer}</td><td>{x.service}</td>
                <td className="r">{tl(x.revenue)}</td><td className="r">{tl(x.cost)}</td><td className="r">{tl(x.earning)}</td><td className="r">{tl(x.bonus)}</td>
                <td className={`r ${x.net < 0 ? "neg" : ""}`}><b>{tl(x.net)}</b></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
