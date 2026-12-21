import Link from "next/link";
import { notFound } from "next/navigation";
import { requireViewer } from "@/lib/viewerAuth";
import { audit } from "@/lib/audit";
import { tablePage } from "@/lib/dbViewer";
import { tableLabel } from "@/lib/tableLabels";
import { PageHead, Card } from "@/components/ui";

export const dynamic = "force-dynamic";

type SP = { ara?: string; sira?: string; yon?: string; sayfa?: string };

export default async function TabloGor({ params, searchParams }: { params: Promise<{ tablo: string }>; searchParams: Promise<SP> }) {
  const me = await requireViewer();
  const { tablo } = await params;
  const sp = await searchParams;
  const t = decodeURIComponent(tablo);
  const p = await tablePage(t, { q: sp.ara, sort: sp.sira, dir: sp.yon, page: Number(sp.sayfa) || 1 });
  if (!p) notFound();
  await audit(me, "VIEW", "DataViewer", { label: `Veri görüntüleyici: ${t} tablosu${sp.ara ? ` (arama: ${sp.ara.slice(0, 60)})` : ""}, sayfa ${p.page}` });
  const base = `/ayarlar/veri-goruntuleyici/${encodeURIComponent(t)}`;
  const link = (o: Partial<SP>) => {
    const u = new URLSearchParams();
    const m = { ara: sp.ara, sira: sp.sira, yon: sp.yon, sayfa: String(p.page), ...o };
    for (const [k, v] of Object.entries(m)) if (v) u.set(k, v);
    return `${base}?${u.toString()}`;
  };
  return (
    <>
      <PageHead title={`${t}${tableLabel(t) ? ` · ${tableLabel(t)}` : ""}`} sub={`${p.total.toLocaleString("tr-TR")} kayıt · yalnız okuma${p.cols.some((c) => c.hidden) ? " · gizli alanlar gösterilmez" : ""}`}>
        <Link href="/ayarlar/veri-goruntuleyici" className="btn">Tablolar</Link>
      </PageHead>
      <Card>
        <form className="inline" method="get" action={base}>
          <input name="ara" defaultValue={sp.ara ?? ""} placeholder="Bu tabloda ara" />
          {sp.sira ? <input type="hidden" name="sira" value={sp.sira} /> : null}
          {sp.yon ? <input type="hidden" name="yon" value={sp.yon} /> : null}
          <button type="submit">Ara</button>
          {sp.ara ? <Link href={link({ ara: "", sayfa: "1" })} className="small">Temizle</Link> : null}
        </form>
        <div className="tbl-wrap">
          <table className="small">
            <thead>
              <tr>
                {p.cols.map((c) => (
                  <th key={c.n} title={c.t}>
                    {c.hidden ? <span className="muted">{c.n} (gizli)</span> : <Link href={link({ sira: c.n, yon: sp.sira === c.n && sp.yon === "asc" ? "desc" : "asc", sayfa: "1" })}>{c.n}{sp.sira === c.n ? (sp.yon === "asc" ? " ▲" : " ▼") : ""}</Link>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r, i) => (
                <tr key={i}>{r.map((v, j) => <td key={j} className={v == null ? "muted" : undefined}>{v == null ? "—" : v.length > 120 ? <span title={v.slice(0, 2000)}>{v.slice(0, 120)}…</span> : v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        {!p.rows.length ? <p className="small muted">Kayıt yok.</p> : null}
        <div className="row-actions">
          {p.page > 1 ? <Link className="btn sm" href={link({ sayfa: String(p.page - 1) })}>Önceki</Link> : null}
          <span className="small muted">Sayfa {p.page} / {p.pages}</span>
          {p.page < p.pages ? <Link className="btn sm" href={link({ sayfa: String(p.page + 1) })}>Sonraki</Link> : null}
        </div>
      </Card>
    </>
  );
}
