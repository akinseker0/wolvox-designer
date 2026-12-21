import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { can, requirePerm } from "@/lib/auth";
import { isoDate, parseDate, tl } from "@/lib/format";
import { addDays, dayStart, finTabs } from "@/lib/finance";
import { dailyCash } from "@/lib/dailyCash";
import { PageHead, Card, SubTabs, Stat, Table } from "@/components/ui";

const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export default async function GunlukKasa({ searchParams }: { searchParams: Promise<{ tarih?: string }> }) {
  const u = await requirePerm("finance.reports", "finance.allCash");
  const sp = await searchParams;
  const day = dayStart(parseDate(sp.tarih) ?? new Date());
  const r = await dailyCash(day);
  const key = isoDate(day);
  const label = `${new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" }).format(day)} ${GUN[new Date(day.getTime() + 3 * 3600000).getUTCDay()]}`;
  const sign = (v: number) => (Math.abs(v) < 0.005 ? "—" : tl(v));
  return (
    <>
      <PageHead title="Günlük kasa raporu" sub={`${label} · teknisyenlerin topladığı nakit, merkeze teslim ettiği ve elinde kalan.`}>
        {can(u, "finance.export") ? <a className="btn" href={`/finans/gunluk-kasa/disa-aktar?tarih=${key}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gunluk-kasa" />
      <div className="inline" style={{ marginBottom: 12 }}>
        <Link className="btn sm" href={`/finans/gunluk-kasa?tarih=${isoDate(addDays(day, -1))}`}>‹ Önceki gün</Link>
        <form className="inline" action="/finans/gunluk-kasa"><input type="date" name="tarih" defaultValue={key} /><button className="sm">Göster</button></form>
        <Link className="btn sm" href={`/finans/gunluk-kasa?tarih=${isoDate(addDays(day, 1))}`}>Sonraki gün ›</Link>
        <Link className="btn sm" href="/finans/gunluk-kasa">Bugün</Link>
      </div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="green" label="Teknisyenlerin bugün topladığı nakit" value={tl(r.collected)} />
        <Stat color="blue" label="Merkeze teslim edilen" value={tl(r.handedOver)} />
        <Stat color="yellow" label="Gün sonunda teknisyenlerin elinde" value={tl(r.techEnd)} />
      </div>
      <Card>
        <Table head={["Kasa", <span key="1" className="r">Gün başı</span>, <span key="2" className="r">Tahsilat (+)</span>, <span key="3" className="r">Teslim edilen (−)</span>, <span key="4" className="r">Gelen teslim (+)</span>, <span key="5" className="r">Hakediş ödemesi (−)</span>, <span key="6" className="r">Diğer</span>, <span key="7" className="r">Gün sonu</span>]}>
          {r.rows.map((x) => (
            <tr key={x.id}>
              <td><Link href={`/finans/kasalar/${x.id}?donem=bugun&ref=${key}`}><b>{x.name}</b></Link>{x.type === "TECHNICIAN" ? <div className="small muted">{x.jobs} işten tahsilat</div> : <div className="small muted">Merkez kasa</div>}</td>
              <td className="r">{tl(x.start)}</td>
              <td className="r pos">{sign(x.collected)}</td>
              <td className="r neg">{sign(x.handOut)}</td>
              <td className="r pos">{sign(x.handIn)}</td>
              <td className="r neg">{sign(x.earning)}</td>
              <td className="r">{sign(x.other)}</td>
              <td className="r"><b>{tl(x.end)}</b></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
