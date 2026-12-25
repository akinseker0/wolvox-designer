import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, WO_STATUS } from "@/components/ui";
import { tl, n, qty } from "@/lib/format";
import { projectTotals, itemCost, itemIncome, isExpense, ITEM_KIND, PROJECT_STATUS, COLLECTION_TYPE } from "@/lib/project";
import { projectExtras, projectServices, withServices } from "@/lib/projectCosts";

const day = (d: Date | null | undefined) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—");

/** [MÜŞTERİ 2026-12-25] Proje raporunda bir projenin ayrıntısı: gelirin ve giderin nereden geldiği (servisler, malzeme, masraflar), tahsilatlar. */
export default async function ProjeRaporDetay({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("projects.manage", "projects.delete");
  if (!seesMoney(u)) notFound();
  const { id } = await params;
  const p = await db.project.findUnique({ where: { id }, include: { customer: { select: { id: true, name: true } }, items: { orderBy: { date: "asc" } }, collections: { orderBy: { date: "asc" } } } });
  if (!p) notFound();
  const [extras, svcs, prods] = await Promise.all([
    projectExtras([p.id]), projectServices([p.id]),
    db.product.findMany({ where: { id: { in: p.items.map((i) => i.productId).filter(Boolean) as string[] } }, select: { id: true, name: true } }),
  ]);
  const pname = new Map(prods.map((x) => [x.id, x.name]));
  const t = withServices(projectTotals(p), svcs);
  const cost = t.cost + extras.reduce((a, e) => a + e.amount, 0);
  const mats = p.items.filter((i) => !isExpense(i.kind));
  const exps = [
    ...p.items.filter((i) => isExpense(i.kind)).map((i) => ({ key: i.id, date: i.date, label: i.title || ITEM_KIND[i.kind]?.label || "Masraf", href: null as string | null, amount: itemCost(i) })),
    ...extras.map((e, k) => ({ key: `x${k}`, date: e.date, label: e.label, href: e.href, amount: e.amount })),
  ].sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));
  const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);
  const svcPaid = sum(svcs, (s) => s.paid);
  return (
    <>
      <PageHead title={`${p.code ? `${p.code} · ` : ""}${p.name}`} sub={`${p.customer.name} · ${PROJECT_STATUS[p.status]} · proje raporu ayrıntısı`}>
        <Link className="btn" href={`/projeler/${p.id}`}>Projeyi aç</Link>
      </PageHead>
      <Card>
        <Table head={["Gelir", "Gider", "Kâr", "Tahsil edilen", "Kalan alacak"]}>
          <tr><td className="r">{tl(t.income)}</td><td className="r">{tl(cost)}</td><td className={`r ${t.income - cost < 0 ? "neg" : "pos"}`}>{tl(t.income - cost)}</td><td className="r">{tl(t.collected)}</td><td className={`r ${t.rest > 0.009 ? "neg" : ""}`}>{tl(t.rest)}</td></tr>
        </Table>
      </Card>
      <Card title="Bağlı servisler">
        {!svcs.length ? <Empty>Projeye bağlı servis yok.</Empty> : (
          <Table head={["Servis", "Tarih", "Durum", "Gelir", "Malzeme", "İşçilik"]} foot={<tr><th colSpan={3} className="r">Toplam</th><th className="r">{tl(sum(svcs, (s) => s.income))}</th><th className="r">{tl(sum(svcs, (s) => s.material))}</th><th className="r">{tl(sum(svcs, (s) => s.labor))}</th></tr>}>
            {svcs.map((s) => <tr key={s.id}><td><Link href={`/is-emirleri/${s.id}`}>#{s.orderNo} · {s.service}</Link><div className="small muted">{s.mode === "UCRETLI" ? "Ayrıca ücretli" : "Proje bedeline dahil"}</div></td><td>{day(s.date)}</td><td>{WO_STATUS[s.status] ?? s.status}</td><td className="r">{s.income ? tl(s.income) : "—"}</td><td className="r">{tl(s.material)}</td><td className="r">{tl(s.labor)}</td></tr>)}
          </Table>
        )}
      </Card>
      <Card title="Malzeme ve satılan ürünler">
        {!mats.length ? <Empty>Malzeme kaydı yok.</Empty> : (
          <Table head={["Tarih", "Tür", "Ürün", "Miktar", "Maliyet", "Gelir"]} foot={<tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(sum(mats, itemCost))}</th><th className="r">{tl(sum(mats, itemIncome))}</th></tr>}>
            {mats.map((i) => <tr key={i.id}><td>{day(i.date)}</td><td>{ITEM_KIND[i.kind]?.label ?? i.kind}</td><td>{(i.productId && pname.get(i.productId)) || i.title || "—"}</td><td className="r">{qty(n(i.quantity))}</td><td className="r">{tl(itemCost(i))}</td><td className="r">{itemIncome(i) ? tl(itemIncome(i)) : "—"}</td></tr>)}
          </Table>
        )}
      </Card>
      <Card title="Masraflar">
        {!exps.length ? <Empty>Masraf yok.</Empty> : (
          <Table head={["Tarih", "Açıklama", "Tutar"]} foot={<tr><th colSpan={2} className="r">Toplam</th><th className="r">{tl(sum(exps, (e) => e.amount))}</th></tr>}>
            {exps.map((e) => <tr key={e.key}><td>{day(e.date)}</td><td>{e.href ? <Link href={e.href}>{e.label}</Link> : e.label}</td><td className="r">{tl(e.amount)}</td></tr>)}
          </Table>
        )}
      </Card>
      <Card title="Tahsilatlar">
        {!p.collections.length && !svcPaid ? <Empty>Tahsilat yok.</Empty> : (
          <Table head={["Tarih", "Tür", "Açıklama", "Tutar"]} foot={<tr><th colSpan={3} className="r">Toplam</th><th className="r">{tl(t.collected)}</th></tr>}>
            {p.collections.map((c) => <tr key={c.id}><td>{day(c.date)}</td><td>{COLLECTION_TYPE[c.type] ?? c.type}</td><td>{c.note ?? ""}</td><td className="r">{tl(n(c.amount))}</td></tr>)}
            {svcPaid ? <tr><td>—</td><td>Servis tahsilatı</td><td>Ayrıca ücretli servislerden alınan</td><td className="r">{tl(svcPaid)}</td></tr> : null}
          </Table>
        )}
      </Card>
    </>
  );
}
