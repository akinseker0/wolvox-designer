import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stat } from "@/components/ui";
import { tl } from "@/lib/format";
import { projectTotals, PROJECT_STATUS, PROJECT_BADGE } from "@/lib/project";
import { fmtDate } from "@/lib/rental";
import { projectExtras, projectServices, withServices } from "@/lib/projectCosts";

export default async function Projeler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("projects.manage", "projects.delete");
  const { q, durum } = await searchParams;
  const term = (q ?? "").trim();
  const where: Prisma.ProjectWhereInput = {
    ...(durum && PROJECT_STATUS[durum] ? { status: durum as never } : {}),
    ...(term ? { OR: [{ name: { contains: term } }, { customer: { name: { contains: term } } }, { code: { contains: term } }] } : {}),
  };
  const rows = await db.project.findMany({ where, include: { customer: { select: { id: true, name: true } }, items: true, collections: true }, orderBy: { startDate: "desc" } });
  const [extras, svcs] = await Promise.all([projectExtras(rows.map((p) => p.id)), projectServices(rows.map((p) => p.id))]);
  const extraOf = (id: string) => extras.filter((e) => e.projectId === id).reduce((a, e) => a + e.amount, 0);
  const list = rows.map((p) => {
    const b = projectTotals(p), x = extraOf(p.id);
    return { p, t: withServices({ ...b, cost: b.cost + x, profit: b.profit - x }, svcs.filter((s) => s.projectId === p.id)) };
  });
  const sum = list.reduce((a, { t }) => ({ income: a.income + t.income, cost: a.cost + t.cost, profit: a.profit + t.profit, rest: a.rest + t.rest }), { income: 0, cost: 0, profit: 0, rest: 0 });
  return (
    <>
      <PageHead title="Projeler" sub="Büyük işlerin gelir, gider, kâr ve kalan alacak takibi."><Link className="btn" href="/projeler/rapor">Proje raporu</Link><Link className="btn primary" href="/projeler/yeni">Proje aç</Link></PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Toplam gelir" value={tl(sum.income)} color="blue" />
        <Stat label="Toplam gider" value={tl(sum.cost)} color="orange" />
        <Stat label="Kâr" value={tl(sum.profit)} color={sum.profit < 0 ? "red" : "green"} />
        <Stat label="Kalan alacak" value={tl(sum.rest)} color="red" />
      </div>
      <Card>
        <form className="inline" action="/projeler">
          <input name="q" defaultValue={q} placeholder="Proje adı, kodu ya da müşteri" style={{ minWidth: 240 }} />
          <select name="durum" defaultValue={durum ?? ""}><option value="">Tüm durumlar</option>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button>Ara</button>
        </form>
        {!list.length ? <Empty add={!term && !durum ? { href: "/projeler/yeni", label: "İlk projeyi aç" } : null}>{!term && !durum ? "Henüz proje yok. Malzemesi, masrafı ve satışı olan büyük işler proje olarak takip edilir." : "Proje yok."}</Empty> : (
          <Table head={["Proje", "Müşteri", "Başlangıç", "Durum", "Gelir", "Gider", "Kâr", "Kalan alacak"]}>
            {list.map(({ p, t }) => (
              <tr key={p.id}>
                <td><Link href={`/projeler/${p.id}`}>{p.code ? `${p.code} · ` : ""}{p.name}</Link></td>
                <td><Link href={`/musteriler/${p.customer.id}`}>{p.customer.name}</Link></td>
                <td>{fmtDate(p.startDate)}</td>
                <td><span className={`badge ${PROJECT_BADGE[p.status]}`}>{PROJECT_STATUS[p.status]}</span></td>
                <td className="r">{tl(t.income)}</td>
                <td className="r">{tl(t.cost)}</td>
                <td className={`r ${t.profit < 0 ? "neg" : "pos"}`}>{tl(t.profit)}</td>
                <td className={`r ${t.rest > 0.009 ? "neg" : ""}`}>{tl(t.rest)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
