import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { d, isoDate, tl } from "@/lib/format";
import { finTabs, periodQs } from "@/lib/finance";
import { PageHead, Card, SubTabs, Table, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { bookPosCommission } from "@/app/actions/bank";
import { PeriodNav } from "../period-nav";
import { posReport } from "./query";

type SP = Record<string, string | undefined>;

/** POS hesap takibi: kart çekimleri, komisyon, valör / bloke, komisyonun bankaya işlenmesi. */
export default async function PosRaporu({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const sp = await searchParams;
  const { p, devices, posId, rows, per } = await posReport(sp);
  const qs = periodQs({ ...sp, donem: sp.donem ?? "ay" });
  const path = "/finans/pos";
  const back = `${path}?${[qs, posId ? `pos=${posId}` : ""].filter(Boolean).join("&")}`;
  const name = (id: string) => devices.find((x) => x.id === id)?.name ?? "—";
  return (
    <>
      <PageHead title="POS raporu" sub="Kartla alınan tahsilatlar POS'un bankasına brüt yazılır. Komisyon ve valör Ayarlar → Banka ve POS'taki oranlardan hesaplanır; komisyon bankaya buradan gider olarak işlenir.">
        <a className="btn" href={`${path}/disa-aktar?${[qs, posId ? `pos=${posId}` : ""].filter(Boolean).join("&")}`}>Excel</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/pos" />
      <PeriodNav path={path} p={p} extra={posId ? `pos=${posId}` : ""} />
      <div className="pills" style={{ marginBottom: 10 }}>
        <Link className={!posId ? "on" : ""} href={`${path}?${qs}`}>Tüm POS</Link>
        {devices.map((x) => <Link key={x.id} className={posId === x.id ? "on" : ""} href={`${path}?${[qs, `pos=${x.id}`].join("&")}`}>{x.name}</Link>)}
      </div>
      <Card title={`Özet · ${p.label}`}>
        {per.length === 0 ? <Empty>POS cihazı yok.</Empty> : (
          <Table head={["POS", "Banka", "Çekim", <span key="b" className="r">Brüt</span>, <span key="k" className="r">Komisyon</span>, <span key="n" className="r">Net</span>, <span key="bl" className="r">Blokede</span>, <span key="i" className="r">Bankaya işlenen komisyon</span>, ""]}>
            {per.map((x) => {
              const left = Math.round((x.commission - x.booked) * 100) / 100;
              return (
                <tr key={x.d.id}>
                  <td><Link href={`/ayarlar/odeme/pos/${x.d.id}`}>{x.d.name}</Link>{x.d.commissionRate == null ? <span className="small muted"> · oran tanımsız</span> : null}</td>
                  <td><Link href={`/finans/kasalar/banka/${x.d.bankAccount.id}`}>{x.d.bankAccount.name}</Link></td>
                  <td>{x.count}</td>
                  <td className="r">{tl(x.amount)}</td>
                  <td className="r">{tl(x.commission)}</td>
                  <td className="r">{tl(x.net)}</td>
                  <td className="r">{tl(x.blocked)}</td>
                  <td className="r">{tl(x.booked)}</td>
                  <td>{p.from && p.to && left > 0.009 ? (
                    <form action={bookPosCommission}>
                      <input type="hidden" name="posId" value={x.d.id} /><input type="hidden" name="back" value={back} />
                      <input type="hidden" name="from" value={isoDate(p.from)} /><input type="hidden" name="to" value={isoDate(new Date(p.to.getTime() - 86400000))} />
                      <Submit className="sm" confirm={`${tl(left)} komisyon ${x.d.bankAccount.name} hesabından gider olarak düşülsün mü?`}>{tl(left)} komisyonu işle</Submit>
                    </form>
                  ) : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
      <Card title="Çekimler">
        {rows.length === 0 ? <Empty>Bu dönemde kart çekimi yok.</Empty> : (
          <Table head={["Tarih", "POS", "Kaynak", "Taksit", <span key="b" className="r">Tutar</span>, "Oran", <span key="k" className="r">Komisyon</span>, <span key="n" className="r">Net</span>, "Valör"]} foot={`${rows.length} çekim`}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{d(r.date)}</td>
                <td>{name(r.posId)}</td>
                <td>{r.href ? <Link href={r.href}>{r.source}</Link> : r.source}</td>
                <td>{r.installments === 1 ? "Peşin" : r.installments}</td>
                <td className="r">{tl(r.amount)}</td>
                <td>%{r.rate.toLocaleString("tr-TR")}</td>
                <td className="r">{tl(r.commission)}</td>
                <td className="r">{tl(r.net)}</td>
                <td>{d(r.valor)} {r.blocked ? <Badge kind="warn">Blokede</Badge> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
