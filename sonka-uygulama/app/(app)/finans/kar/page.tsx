import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { FEATURES } from "@/lib/features";
import { can, requirePerm } from "@/lib/auth";
import { d, qty, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { profit } from "@/lib/profit";
import { COST_TYPE } from "@/lib/service-core";
import { dateRange } from "@/lib/range";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";

export default async function Kar({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  const u = await requirePerm("finance.reports");
  const sp = await searchParams;
  const r = dateRange(sp.bas, sp.bit);
  const p = await profit(r.from, r.to);
  const rate = p.revenue > 0 ? Math.round((p.net / p.revenue) * 1000) / 10 : 0;
  const GroupTable = ({ rows }: { rows: typeof p.byGroup }) => rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
    <Table head={["", <span key="1" className="r">Servis</span>, <span key="2" className="r">Ciro</span>, <span key="3" className="r">Maliyet</span>, <span key="4" className="r">Hakediş + prim</span>, <span key="5" className="r">Net kâr</span>]}>
      {rows.map((g) => <tr key={g.name}><td>{g.name}</td><td className="r">{g.count}</td><td className="r">{tl(g.revenue)}</td><td className="r">{tl(g.cost)}</td><td className="r">{tl(g.pay)}</td><td className={`r ${g.net < 0 ? "neg" : ""}`}><b>{tl(g.net)}</b></td></tr>)}
    </Table>
  );
  return (
    <>
      <PageHead title="Kâr / Zarar" sub={"Yapılan servisler ve mağaza satışları." + (FEATURES.partner ? " Partner servisinde ciro = firma hakedişi, ürün partner malı olduğundan maliyet düşülmez." : "") + " Ciro KDV hariçtir; dönemde kesilen iade faturaları (servis ve mağaza satışından gelen satırlar) cirodan düşer, maliyetleri geri alınır. Kâr = ciro − ürün alış maliyeti − dış servis gideri − personel hakedişi − satıcı primi. Garanti kapsamındaki parçanın maliyeti de düşülür. Tarih servisin/satışın yapıldığı gün, iadede iade faturasının tarihi. Kira, fatura, personel maaşı, banka masrafı gibi işletme giderleri burada yoktur; onlar Gelir / gider raporundadır."}>
        {can(u, "finance.export") ? <a className="btn" href={`/finans/kar/disa-aktar?bas=${r.bas}&bit=${r.bit}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kar" />
      <Card>
        <form className="inline" action="/finans/kar">
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={r.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={r.bit} /></label>
          <button>Göster</button>
        </form>
      </Card>
      {p.projectWoCount ? <p className="small muted">Projeye bağlı {p.projectWoCount} servis burada değil, projesinin kârında sayılır (<Link href="/projeler">Projeler</Link>).</p> : null}
      {p.missingCost ? <div className="warnbox">Alış fiyatı girilmemiş ürün var ({p.missingCost} satır); bu satırların maliyeti 0 sayıldı.</div> : null}
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="blue" label={`Ciro (KDV hariç) · ${p.woCount} servis, ${p.saleCount} satış${p.returnCount ? `, ${p.returnCount} iade` : ""}`} value={tl(p.revenue)} />
        <Stat color="orange" label="Ürün alış maliyeti + dış servis" value={tl(p.cost)} />
        <Stat color="aqua" label="Brüt kâr" value={tl(p.gross)} />
        <Stat color="purple" label="Personel hakedişi" value={tl(p.earning)} />
        <Stat color="yellow" label="Satıcı primi" value={tl(p.bonus)} />
        <Stat color={p.net < 0 ? "red" : "green"} label={`Net kâr · kâr oranı %${rate.toLocaleString("tr-TR")}`} value={tl(p.net)} />
      </div>
      <Card title="Servis cirosu türüne göre">
        <div className="grid g4">
          {Object.entries(COST_TYPE).map(([k, l]) => <div key={k} className="stat"><div className="l">{l}</div><div>{tl(p.serviceMix[k] ?? 0)}</div></div>)}
        </div>
        <p className="small muted">Garanti kapsamındaki parçaların maliyeti (müşteriye 0): {tl(p.warrantyCost)} · Dış servis gideri: {tl(p.externalCost)}. İkisi de maliyete dahil.</p>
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
