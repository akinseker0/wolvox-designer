import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead, Card, Table, Empty, Stat } from "@/components/ui";
import { tl, parseDate, parseDateEnd } from "@/lib/format";
import { PROJECT_STATUS, PROJECT_BADGE, COST_CAT } from "@/lib/project";
import { projectReport } from "@/lib/projectReport";
import { fmtDate } from "@/lib/rental";

export default async function ProjeRaporu({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("projects.manage", "projects.delete");
  const sp = await searchParams;
  const rows = await projectReport({ durum: sp.durum, q: sp.q, bas: parseDate(sp.bas ?? ""), bit: parseDateEnd(sp.bit ?? "") });
  const sum = (k: "income" | "cost" | "profit" | "rest" | "collected" | "budget" | "advance") => rows.reduce((a, r) => a + r[k], 0);
  const cats = Object.keys(COST_CAT).filter((k) => rows.some((r) => r.cat[k]));
  const qs = new URLSearchParams(Object.entries({ durum: sp.durum, q: sp.q, bas: sp.bas, bit: sp.bit }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Proje raporu" sub="Gider türüne göre maliyet, bütçe, kâr, kalan alacak ve avans bakiyesi. Gider; proje kalemleri, projeye bağlanan masraf faturaları ve gelir-gider defterindeki proje giderleridir.">
        <a className="btn" href={`/projeler/rapor/excel${qs ? `?${qs}` : ""}`}>Excel</a>
        <Link className="btn" href="/projeler">Projeler</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Gelir" value={tl(sum("income"))} color="blue" />
        <Stat label="Gider" value={tl(sum("cost"))} color="orange" />
        <Stat label="Kâr" value={tl(sum("profit"))} color={sum("profit") < 0 ? "red" : "green"} />
        <Stat label="Kalan alacak" value={tl(sum("rest"))} color="red" />
      </div>
      <Card>
        <form className="inline" action="/projeler/rapor">
          <input name="q" defaultValue={sp.q} placeholder="Proje adı, kodu ya da müşteri" style={{ minWidth: 220 }} />
          <select name="durum" defaultValue={sp.durum ?? ""}><option value="">Tüm durumlar</option>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="small">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="small">–<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <button>Göster</button>
        </form>
        {!rows.length ? <Empty>Bu filtrede proje yok.</Empty> : (
          <Table
            head={["Proje", "Durum", ...cats.map((k) => COST_CAT[k]), "Toplam gider", "Bütçe kalan", "Gelir", "Kâr", "Tahsil edilen", "Kalan alacak", "Avans bakiyesi"]}
            foot={<tr><th colSpan={2} className="r">Toplam</th>{cats.map((k) => <th key={k} className="r">{tl(rows.reduce((a, r) => a + r.cat[k], 0))}</th>)}<th className="r">{tl(sum("cost"))}</th><th className="r">{sum("budget") ? tl(rows.reduce((a, r) => a + (r.budgetLeft ?? 0), 0)) : "—"}</th><th className="r">{tl(sum("income"))}</th><th className="r">{tl(sum("profit"))}</th><th className="r">{tl(sum("collected"))}</th><th className="r">{tl(sum("rest"))}</th><th className="r">{tl(sum("advance"))}</th></tr>}
          >
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/projeler/${r.id}`}>{r.code ? `${r.code} · ` : ""}{r.name}</Link><div className="small muted">{r.customer.name} · {fmtDate(r.startDate)}{r.manager ? ` · ${r.manager}` : ""}{r.progress != null ? ` · %${r.progress}` : ""}</div></td>
                <td><span className={`badge ${PROJECT_BADGE[r.status]}`}>{PROJECT_STATUS[r.status]}</span></td>
                {cats.map((k) => <td key={k} className="r">{r.cat[k] ? tl(r.cat[k]) : "—"}</td>)}
                <td className="r">{tl(r.cost)}</td>
                <td className={`r ${r.budgetLeft != null && r.budgetLeft < 0 ? "neg" : ""}`}>{r.budgetLeft != null ? tl(r.budgetLeft) : "—"}</td>
                <td className="r">{tl(r.income)}</td>
                <td className={`r ${r.profit < 0 ? "neg" : "pos"}`}>{tl(r.profit)}</td>
                <td className="r">{tl(r.collected)}</td>
                <td className={`r ${r.rest > 0.009 ? "neg" : ""}`}>{tl(r.rest)}</td>
                <td className="r">{r.advance ? tl(r.advance) : "—"}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
