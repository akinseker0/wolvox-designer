import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stat, SubTabs } from "@/components/ui";
import { dt, n, tl } from "@/lib/format";
import { dayStart, addDays } from "@/lib/finance";
import { saleInclude, saleRest, lineName } from "@/lib/saleView";

const TABS: [string, string][] = [["/satis", "Tümü"], ["/satis?f=bugun", "Bugün"], ["/satis?f=borclu", "Kalan bakiyesi olan"], ["/satis?f=iptal", "İptal edilen"]];

export default async function Satislar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("sales.pos");
  const { f } = await searchParams;
  const today = dayStart(new Date());
  const where: Prisma.SaleWhereInput =
    f === "bugun" ? { createdAt: { gte: today, lt: addDays(today, 1) }, cancelledAt: null }
    : f === "iptal" ? { cancelledAt: { not: null } }
    : f === "borclu" ? { cancelledAt: null }
    : {};
  const [rows, todays, open] = await Promise.all([
    db.sale.findMany({ where, include: saleInclude, orderBy: { saleNo: "desc" }, take: f === "borclu" ? 1000 : 300 }),
    db.sale.aggregate({ where: { createdAt: { gte: today, lt: addDays(today, 1) }, cancelledAt: null }, _sum: { total: true }, _count: true }),
    db.sale.findMany({ where: { cancelledAt: null }, select: { total: true, cancelledAt: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } }),
  ]);
  const list = f === "borclu" ? rows.filter((s) => saleRest(s) > 0.009) : rows;
  const openTotal = open.reduce((a, s) => a + saleRest(s), 0);
  return (
    <>
      <PageHead title="Satışlar" sub="Mağazadan yapılan satışlar."><Link className="btn primary" href="/satis/yeni">Satış yap</Link></PageHead>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat label={`Bugünkü satış (${todays._count})`} value={tl(n(todays._sum.total))} color="green" />
        <Stat label="Müşterilerde kalan bakiye" value={tl(openTotal)} color="orange" href="/satis?f=borclu" />
      </div>
      <Card>
        <SubTabs items={TABS} active={f ? `/satis?f=${f}` : "/satis"} />
        {!list.length ? <Empty add={!f ? { href: "/satis/yeni", label: "İlk satışı yap" } : null}>{!f ? "Henüz satış yok. Mağazadan yapılan satışlar burada listelenir." : "Satış yok."}</Empty> : (
          <Table head={["Satış no", "Tarih", "Müşteri", "Ürünler", "Satıcı", "Toplam", "Kalan", ""]}>
            {list.map((s) => {
              const rest = saleRest(s);
              return (
                <tr key={s.id}>
                  <td><Link href={`/satis/${s.id}`}>{s.saleNo}</Link></td>
                  <td>{dt(s.createdAt)}</td>
                  <td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : <span className="muted">Müşteri seçilmedi</span>}</td>
                  <td className="small">{s.lines.map(lineName).join(", ")}</td>
                  <td>{s.seller.name}</td>
                  <td className="r">{tl(s.total)}</td>
                  <td className={`r ${rest > 0.009 ? "neg" : ""}`}>{s.cancelledAt ? "—" : tl(rest)}</td>
                  <td>{s.cancelledAt ? <span className="badge b-CANCELLED">İptal</span> : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
