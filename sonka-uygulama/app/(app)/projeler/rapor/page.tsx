import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl, parseDate, parseDateEnd } from "@/lib/format";
import { PROJECT_STATUS } from "@/lib/project";
import { projectReport } from "@/lib/projectReport";

/** [MÜŞTERİ 2026-12-25] sade proje raporu: proje, gelir, gider, kâr, kalan alacak; ayrıntı /projeler/rapor/[id]. */
export default async function ProjeRaporu({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("projects.manage", "projects.delete");
  const sp = await searchParams;
  const rows = await projectReport({ durum: sp.durum, q: sp.q, bas: parseDate(sp.bas ?? ""), bit: parseDateEnd(sp.bit ?? "") });
  const sum = (k: "income" | "cost" | "profit" | "rest") => rows.reduce((a, r) => a + r[k], 0);
  const qs = new URLSearchParams(Object.entries({ durum: sp.durum, q: sp.q, bas: sp.bas, bit: sp.bit }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Proje raporu" sub="Her projenin geliri, gideri, kârı ve kalan borcu. Projeye basınca ayrıntısı açılır; Excel dosyasında gider türleri ve avans da var.">
        <a className="btn" href={`/projeler/rapor/excel${qs ? `?${qs}` : ""}`}>Excel&apos;e aktar</a>
      </PageHead>
      <Card>
        <form className="inline" action="/projeler/rapor">
          <input name="q" defaultValue={sp.q} placeholder="Proje adı, kodu ya da müşteri" style={{ minWidth: 220 }} />
          <select name="durum" defaultValue={sp.durum ?? ""}><option value="">Tüm durumlar</option>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="small">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="small">–<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <button>Filtrele</button>
        </form>
        {!rows.length ? <Empty>Bu filtrede proje yok.</Empty> : (
          <Table
            head={["Proje", "Gelir", "Gider", "Kâr", "Kalan borç"]}
            foot={<tr><th className="r">Toplam ({rows.length} proje)</th><th className="r">{tl(sum("income"))}</th><th className="r">{tl(sum("cost"))}</th><th className="r">{tl(sum("profit"))}</th><th className="r">{tl(sum("rest"))}</th></tr>}
          >
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/projeler/rapor/${r.id}`}>{r.code ? `${r.code} · ` : ""}{r.name}</Link><div className="small muted">{r.customer.name} · {PROJECT_STATUS[r.status]}</div></td>
                <td className="r">{tl(r.income)}</td>
                <td className="r">{tl(r.cost)}</td>
                <td className={`r ${r.profit < 0 ? "neg" : "pos"}`}>{tl(r.profit)}</td>
                <td className={`r ${r.rest > 0.009 ? "neg" : ""}`}>{tl(r.rest)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
