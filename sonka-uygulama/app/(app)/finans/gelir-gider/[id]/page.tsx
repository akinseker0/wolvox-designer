import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, tl } from "@/lib/format";
import { finTabs, monthLabel } from "@/lib/finance";
import { LEDGER_KIND } from "@/lib/incomeExpense";
import { PageHead, Card, SubTabs, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { Attachments } from "@/components/attachments";
import { clearAllocations, saveAllocations } from "@/app/actions/incomeExpense";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 12b.10-11] Gelir / gider kalemi: fiş / belge görseli ve giderin projelere oranla dağıtımı. */
export default async function GelirGiderKalem({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("finance.incomeExpense");
  const { id } = await params;
  const x = await db.ledgerItem.findUnique({
    where: { id },
    include: { ledgerCategory: true, costCenter: true, vehicle: { select: { plate: true, name: true } }, allocations: { include: { project: { select: { id: true, name: true, code: true } } }, orderBy: { amount: "desc" } } },
  });
  if (!x) notFound();
  const project = x.projectId ? await db.project.findUnique({ where: { id: x.projectId }, select: { id: true, name: true, code: true } }) : null;
  const projects = x.kind === "EXPENSE" ? await db.project.findMany({ where: { OR: [{ status: { not: "IPTAL" } }, { id: { in: x.allocations.map((a) => a.projectId) } }] }, select: { id: true, name: true, code: true }, orderBy: { createdAt: "desc" }, take: 300 }) : [];
  const totalPct = x.allocations.reduce((s, a) => s + n(a.pct), 0);
  const rows = [...x.allocations.map((a) => ({ projectId: a.projectId, pct: n(a.pct) })), ...Array.from({ length: Math.max(2, 5 - x.allocations.length) }, () => ({ projectId: "", pct: 0 }))];
  const label = (p: { name: string; code: string | null }) => (p.code ? `${p.code} · ${p.name}` : p.name);

  return (
    <>
      <PageHead title={x.title} sub={`${LEDGER_KIND[x.kind]} · ${monthLabel(x.period)} · ${tl(x.amount)}`}>
        <Link className="btn" href={`/finans/gelir-gider?ay=${x.period}`}>Aya dön</Link>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gelir-gider" />
      <Card title="Bilgiler">
        <div className="grid g3 small">
          <div>Kategori: <b>{x.ledgerCategory?.name ?? "Kategorisiz"}</b></div>
          <div>Tutar: <b>{tl(x.amount)}</b></div>
          <div>Durum: <b>{x.paid ? (x.kind === "EXPENSE" ? "Ödendi" : "Tahsil edildi") : x.kind === "EXPENSE" ? "Ödenmedi" : "Bekliyor"}</b>{x.settledAt ? ` · ${d(x.settledAt)}` : ""}</div>
          <div>{x.kind === "EXPENSE" ? "Harcama tarihi" : "Tarih"}: <b>{x.date ? d(x.date) : "—"}</b></div>
          <div>{x.kind === "EXPENSE" ? "Son ödeme" : "Beklenen"}: <b>{x.dueDate ? d(x.dueDate) : "—"}</b></div>
          <div>Masraf merkezi: <b>{x.costCenter?.name ?? "—"}</b></div>
          {x.vehicle ? <div>Araç: <b>{x.vehicle.plate}{x.vehicle.name ? ` · ${x.vehicle.name}` : ""}</b></div> : null}
          {project && !x.allocations.length ? <div>Proje: <Link href={`/projeler/${project.id}`}>{label(project)}</Link></div> : null}
          {x.category ? <div>Açıklama: {x.category}</div> : null}
          {x.note ? <div>Not: {x.note}</div> : null}
          {x.recurring ? <div>Her ay tekrarlanır</div> : null}
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>Düzenlemek için <Link href={`/finans/gelir-gider?ay=${x.period}`}>{monthLabel(x.period)}</Link> listesinde kalemin &quot;Düzenle&quot; bağlantısını kullanın.</p>
      </Card>
      {x.kind === "EXPENSE" ? (
        <Card title="Projelere dağıtım" right={x.allocations.length ? <span className="small">%{Math.round(totalPct * 100) / 100} dağıtıldı</span> : null}>
          {x.allocations.length ? (
            <Table head={["Proje", <span key="p" className="r">Oran</span>, <span key="t" className="r">Tutar</span>]}>
              {x.allocations.map((a) => <tr key={a.id}><td><Link href={`/projeler/${a.project.id}`}>{label(a.project)}</Link></td><td className="r">%{n(a.pct)}</td><td className="r">{tl(a.amount)}</td></tr>)}
            </Table>
          ) : <p className="small muted">Genel bir gideri (örneğin kira, yakıt) bir ya da birkaç projeye oranla dağıtın; her proje kendi payını proje maliyetinde görür. Toplam %100&apos;ü geçemez, kalan kısım genel gider olarak kalır.</p>}
          {projects.length ? (
            <details open={!x.allocations.length} style={{ marginTop: 10 }}><summary>{x.allocations.length ? "Dağıtımı değiştir" : "Projelere dağıt"}</summary>
              <KeepForm action={saveAllocations} style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={x.id} />
                {rows.map((r, i) => (
                  <div key={i} className="inline" style={{ marginBottom: 6 }}>
                    <select name="projectId" defaultValue={r.projectId} aria-label="Proje"><option value="">Proje seçin</option>{projects.map((p) => <option key={p.id} value={p.id}>{label(p)}</option>)}</select>
                    <NumInput kind="pct" name="pct" min="0" max="100" defaultValue={r.pct || ""} placeholder="%" style={{ width: 90 }} aria-label="Oran" />
                  </div>
                ))}
                <Submit className="primary">Dağıtımı kaydet</Submit>
              </KeepForm>
            </details>
          ) : <p className="small muted">Dağıtılacak proje yok.</p>}
          {x.allocations.length ? <KeepForm action={clearAllocations} style={{ marginTop: 8 }}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm="Projelere dağıtım kaldırılsın mı?">Dağıtımı kaldır</Submit></KeepForm> : null}
        </Card>
      ) : null}
      <Attachments type="LedgerItem" id={x.id} user={u} title="Fiş / belge görselleri" />
    </>
  );
}
