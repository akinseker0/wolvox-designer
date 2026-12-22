import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { workload, type WorkloadRow } from "@/lib/workload";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { hrTabs } from "@/lib/hr";
import { workloadRange } from "./range";

/** [Müşteri isteği, 2026-12-21] Personel iş yükü: bugün ve bu hafta kaç işi var, seçilen aralıkta kaç iş bitirmiş */
export default async function IsYuku({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  const u = await requirePerm("workorders.viewAll");
  const sp = await searchParams;
  const r = workloadRange(sp.bas, sp.bit);
  const { rows, merkez, week } = await workload(r.from, r.to);
  const all = [...rows, merkez];
  const sum = (k: keyof Pick<WorkloadRow, "bugun" | "bugunBiten" | "hafta" | "acik" | "geciken" | "biten">) => all.reduce((s, x) => s + x[k], 0);
  const fmt = (x: string) => x.split("-").reverse().join(".");
  const avg = (n: number) => (n / r.days).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  const who = (x: WorkloadRow) => (x.id ? `atanan=${x.id}` : "atanan=NONE");
  const num = (v: number, href: string) => (v ? <Link href={href}>{v}</Link> : <span className="muted">0</span>);
  return (
    <>
      <PageHead title="İş yükü raporu" sub="Her personelin bugün ve bu hafta planlı servisi, açık ve geciken servisi, seçilen tarih aralığında bitirdiği servis. Servisi yapan personele göre sayılır.">
        {can(u, "workorders.export") ? <a className="btn" href={`/personel/is-yuku/excel?bas=${r.bas}&bit=${r.bit}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={hrTabs(u)} active="/personel/is-yuku" />
      <form className="card inline" action="/personel/is-yuku">
        <label className="f">Başlangıç<input type="date" name="bas" defaultValue={r.bas} /></label>
        <label className="f">Bitiş<input type="date" name="bit" defaultValue={r.bit} /></label>
        <button>Göster</button>
        <span className="small muted">Tarih aralığı yalnız &quot;Aralıkta biten&quot; sütununu etkiler; diğerleri bugüne göredir.</span>
      </form>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="blue" label="Bugün planlı servis" value={sum("bugun")} />
        <Stat color="purple" label={`Bu hafta planlı servis (${week.label})`} value={sum("hafta")} />
        <Stat color="yellow" label={`Açık servis · ${sum("geciken")} geciken`} value={sum("acik")} href="/is-emirleri/bekleyen" />
        <Stat color="aqua" label={`Biten servis · ${fmt(r.bas)} – ${fmt(r.bit)}`} value={sum("biten")} />
      </div>
      <Card title="Personel bazında">
        {all.length === 0 ? <Empty>Personel yok.</Empty> : (
          <Table head={["Personel", "Bugün planlı", "Bugün biten", "Bu hafta planlı", "Açık servis", "Geciken", "Aralıkta biten", "Günlük ortalama"]}
            foot={<tr><td><b>Toplam</b></td><td className="r">{sum("bugun")}</td><td className="r">{sum("bugunBiten")}</td><td className="r">{sum("hafta")}</td><td className="r">{sum("acik")}</td><td className="r">{sum("geciken")}</td><td className="r">{sum("biten")}</td><td className="r">{avg(sum("biten"))}</td></tr>}>
            {all.map((x) => (
              <tr key={x.id ?? "merkez"}>
                <td>{x.name}{x.isActive ? "" : <span className="small muted"> (ayrıldı)</span>}</td>
                <td className="r">{num(x.bugun, `/is-emirleri/tum?${who(x)}&tarih=plan&bas=${isoDay(new Date())}&bit=${isoDay(new Date())}`)}</td>
                <td className="r">{x.bugunBiten || <span className="muted">0</span>}</td>
                <td className="r">{num(x.hafta, `/is-emirleri/tum?${who(x)}&tarih=plan&bas=${isoDay(week.from)}&bit=${isoDay(new Date(+week.to - 1))}`)}</td>
                <td className="r">{num(x.acik, `/is-emirleri/bekleyen?${who(x)}`)}</td>
                <td className="r">{x.geciken ? <Link href={`/is-emirleri/geciken?${who(x)}`} className="neg">{x.geciken}</Link> : <span className="muted">0</span>}</td>
                <td className="r"><b>{num(x.biten, `/is-emirleri/biten?${who(x)}`)}</b></td>
                <td className="r">{avg(x.biten)}</td>
              </tr>
            ))}
          </Table>
        )}
        <p className="small muted">Bugün ve hafta planlanan tarihe göre (iptal hariç); biten servis Bitti ya da Kapandı durumundaki servistir ve bitiş tarihine göre sayılır. Günlük ortalama = aralıkta biten ÷ {r.days} gün.</p>
      </Card>
    </>
  );
}

const isoDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);
