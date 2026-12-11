import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { tl, n } from "@/lib/format";
import { dayStart, addDays } from "@/lib/finance";
import { instState, monthRange, fmtDate, INST_STATUS, INST_BADGE } from "@/lib/rental";

const TABS: [string, string][] = [["/kiralama/taksitler", "Bu ay"], ["/kiralama/taksitler?f=geciken", "Geciken"], ["/kiralama/taksitler?f=yaklasan", "Önümüzdeki 30 gün"], ["/kiralama/taksitler?f=odenen", "Bu ay ödenen"]];

export default async function Taksitler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("rentals.manage", "rentals.close");
  const { f } = await searchParams;
  const today = dayStart(new Date());
  const [ms, me] = monthRange();
  const where: Prisma.RentalInstallmentWhereInput =
    f === "geciken" ? { dueDate: { lt: today }, status: { not: "ODENDI" }, contract: { status: "ACTIVE" } }
    : f === "yaklasan" ? { dueDate: { gte: today, lt: addDays(today, 30) }, status: { not: "ODENDI" }, contract: { status: "ACTIVE" } }
    : f === "odenen" ? { dueDate: { gte: ms, lt: me }, status: "ODENDI" }
    : { dueDate: { gte: ms, lt: me }, contract: { status: "ACTIVE" } };
  const rows = await db.rentalInstallment.findMany({ where, include: { contract: { select: { id: true, contractNo: true, customer: { select: { id: true, name: true } } } } }, orderBy: { dueDate: "asc" }, take: 1000 });
  const sum = rows.reduce((a, i) => a + n(i.amount) - n(i.paid), 0);
  return (
    <>
      <PageHead title="Kira taksitleri" sub="Tüm sözleşmelerin taksitleri."><Link className="btn" href="/kiralama">Sözleşmeler</Link></PageHead>
      <Card>
        <SubTabs items={TABS} active={f ? `/kiralama/taksitler?f=${f}` : "/kiralama/taksitler"} />
        {!rows.length ? <Empty>Taksit yok.</Empty> : (
          <Table head={["Vade", "Sözleşme", "Müşteri", "Tutar", "Ödenen", "Kalan", "Durum", ""]} foot={<tr><th colSpan={5} className="r">Kalan toplam</th><th className="r">{tl(sum)}</th><th colSpan={2} /></tr>}>
            {rows.map((i) => {
              const st = instState(i, today);
              return (
                <tr key={i.id}>
                  <td>{fmtDate(i.dueDate)}</td>
                  <td><Link href={`/kiralama/${i.contract.id}`}>#{i.contract.contractNo}</Link></td>
                  <td><Link href={`/musteriler/${i.contract.customer.id}`}>{i.contract.customer.name}</Link></td>
                  <td className="r">{tl(i.amount)}</td>
                  <td className="r">{tl(i.paid)}</td>
                  <td className="r">{tl(n(i.amount) - n(i.paid))}</td>
                  <td><span className={`badge ${INST_BADGE[st]}`}>{INST_STATUS[st]}</span></td>
                  <td>{st !== "ODENDI" ? <Link className="btn sm" href={`/kiralama/${i.contract.id}?tahsil=${i.id}#tahsilat`}>Tahsil et</Link> : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
