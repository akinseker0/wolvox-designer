import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stat, SubTabs } from "@/components/ui";
import { tl, n } from "@/lib/format";
import { dayStart, addDays } from "@/lib/finance";
import { contractView, monthRange, parseItems, fmtDate, RENTAL_STATUS } from "@/lib/rental";

const TABS: [string, string][] = [["/kiralama", "Aktif"], ["/kiralama?f=geciken", "Geciken ödeme"], ["/kiralama?f=bakim", "Bakımı gelen"], ["/kiralama?f=bitecek", "Süresi bitecek"], ["/kiralama?f=kapali", "Kapalı"], ["/kiralama?f=tumu", "Tümü"]];

export default async function Kiralama({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("rentals.manage", "rentals.close");
  const { f, q } = await searchParams;
  const today = dayStart(new Date());
  const [ms, me] = monthRange();
  const [all, collected] = await Promise.all([
    db.rentalContract.findMany({
      include: { customer: { select: { id: true, name: true, phone: true } }, installments: { orderBy: { dueDate: "asc" } }, workOrders: { select: { status: true } } },
      orderBy: { contractNo: "desc" },
    }),
    db.rentalPayment.aggregate({ where: { reversedAt: null, paidAt: { gte: ms, lt: me } }, _sum: { amount: true } }),
  ]);
  const rows = all.map((c) => ({ c, v: contractView(c, today), items: parseItems(c.items) }));
  const active = rows.filter((r) => r.c.status === "ACTIVE");
  const expected = active.reduce((a, r) => a + r.c.installments.filter((i) => i.dueDate >= ms && i.dueDate < me).reduce((s, i) => s + n(i.amount), 0), 0);
  const overdueSum = active.reduce((a, r) => a + r.v.overdueSum, 0);
  const term = (q ?? "").trim().toLocaleLowerCase("tr");
  const digits = term.replace(/\D/g, "");
  const list = rows.filter(({ c, v, items }) => {
    if (term && !(c.customer.name.toLocaleLowerCase("tr").includes(term) || (digits && (String(c.contractNo ?? "").includes(digits) || (c.customer.phone ?? "").includes(digits))) || items.some((i) => i.name.toLocaleLowerCase("tr").includes(term) || (i.serialNo ?? "").toLocaleLowerCase("tr").includes(term)))) return false;
    switch (f) {
      case "tumu": return true;
      case "kapali": return c.status !== "ACTIVE";
      case "geciken": return c.status === "ACTIVE" && v.overdue.length > 0;
      case "bakim": return c.status === "ACTIVE" && !!v.maint && v.maint < addDays(today, 15);
      case "bitecek": return c.status === "ACTIVE" && v.end < addDays(today, 60);
      default: return c.status === "ACTIVE";
    }
  });
  return (
    <>
      <PageHead title="Cihaz kiralama" sub="Kiralama sözleşmeleri, aylık taksitler ve bakımlar.">
        <Link className="btn" href="/kiralama/taksitler">Taksitler</Link>
        <Link className="btn primary" href="/kiralama/yeni">Yeni sözleşme</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Aktif sözleşme" value={active.length} color="blue" />
        <Stat label="Bu ay beklenen kira" value={tl(expected)} color="orange" href="/kiralama/taksitler" />
        <Stat label="Bu ay tahsil edilen" value={tl(n(collected._sum.amount))} color="green" />
        <Stat label="Geciken ödemeler" value={tl(overdueSum)} color="red" href="/kiralama?f=geciken" />
      </div>
      <Card>
        <div className="row-between">
          <SubTabs items={TABS} active={f ? `/kiralama?f=${f}` : "/kiralama"} />
          <form className="inline" action="/kiralama">
            {f ? <input type="hidden" name="f" value={f} /> : null}
            <input name="q" defaultValue={q} placeholder="Müşteri, sözleşme no, cihaz, seri no" style={{ minWidth: 260 }} />
            <button>Ara</button>
          </form>
        </div>
        {!list.length ? <Empty>Sözleşme yok.</Empty> : (
          <Table head={["No", "Müşteri", "Cihaz", "Aylık", "Başlangıç / bitiş", "Sıradaki ödeme", "Geciken", "Sıradaki bakım", "Durum"]}>
            {list.map(({ c, v, items }) => (
              <tr key={c.id}>
                <td><Link href={`/kiralama/${c.id}`}>{c.contractNo}</Link></td>
                <td><Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link></td>
                <td className="small">{items.map((i) => `${i.qty > 1 ? `${i.qty}× ` : ""}${i.name}${i.serialNo ? ` (${i.serialNo})` : ""}`).join(", ")}</td>
                <td className="r">{tl(c.monthlyAmount)}</td>
                <td className="small">{fmtDate(c.startDate)} – {fmtDate(v.end)}</td>
                <td className="small">{v.next ? <>{fmtDate(v.next.dueDate)} · {tl(n(v.next.amount) - n(v.next.paid))}</> : "—"}</td>
                <td className={`r ${v.overdueSum > 0.009 ? "neg" : ""}`}>{v.overdueSum > 0.009 ? `${tl(v.overdueSum)} (${v.overdue.length})` : "—"}</td>
                <td className={`small ${v.maint && v.maint < today ? "neg" : ""}`}>{fmtDate(v.maint)}</td>
                <td><span className={`badge ${c.status === "ACTIVE" ? "b-COMPLETED" : "b-CANCELLED"}`}>{RENTAL_STATUS[c.status]}</span></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
