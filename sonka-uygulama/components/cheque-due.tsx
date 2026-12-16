import Link from "next/link";
import { db } from "@/lib/db";
import { d, dayStart, tl } from "@/lib/format";
import { DOC_TYPE, OPEN_STATUSES, STATUS, isOwn, remaining, type ChequeStatus } from "@/lib/cheque";
import { Card, Table, Empty, Badge } from "@/components/ui";

/** Operasyon Merkezi: vadesi geçmiş ve önümüzdeki 30 günde vadesi gelecek açık çek / senetler. */
export async function ChequeDueCard() {
  const today = dayStart();
  const in7 = new Date(today.getTime() + 8 * 86400000), in30 = new Date(today.getTime() + 31 * 86400000);
  const open = await db.cheque.findMany({
    where: { status: { in: OPEN_STATUSES }, dueDate: { lt: in30 } },
    orderBy: [{ dueDate: "asc" }, { portfolioNo: "asc" }],
    include: { customer: { select: { name: true } } },
    take: 500,
  });
  const part = (f: (c: (typeof open)[number]) => boolean) => {
    const l = open.filter(f);
    return { cnt: l.length, inSum: l.filter((c) => !isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0), outSum: l.filter((c) => isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0) };
  };
  const late = part((c) => c.dueDate < today), week = part((c) => c.dueDate >= today && c.dueDate < in7), month = part((c) => c.dueDate >= today);
  const line = (x: ReturnType<typeof part>) => (x.cnt ? <>{x.inSum ? <span className="pos">alınacak {tl(x.inSum)}</span> : null}{x.inSum && x.outSum ? " · " : null}{x.outSum ? <span className="neg">ödenecek {tl(x.outSum)}</span> : null}</> : <span className="muted">yok</span>);
  return (
    <Card title="Çek / senet vadeleri" right={<span className="actions"><Link className="btn sm" href="/finans/cek-senet?gun=7">7 gün</Link><Link className="btn sm" href="/finans/cek-senet?gun=30">30 gün</Link><Link className="btn sm" href="/finans/cek-senet/takvim">Takvim</Link></span>}>
      <div className="kv" style={{ marginBottom: 8 }}>
        <span>Vadesi geçmiş ({late.cnt})</span><span>{line(late)}</span>
        <span>Önümüzdeki 7 gün ({week.cnt})</span><span>{line(week)}</span>
        <span>Önümüzdeki 30 gün ({month.cnt})</span><span>{line(month)}</span>
      </div>
      {open.length === 0 ? <Empty>30 gün içinde vadesi gelen açık evrak yok.</Empty> : (
        <Table head={["Vade", "Evrak", "Cari", "Durum", <span key="k" className="r">Kalan</span>]}>
          {open.slice(0, 8).map((c) => (
            <tr key={c.id}>
              <td className={c.dueDate < today ? "neg" : ""}>{d(c.dueDate)}</td>
              <td><Link href={`/finans/cek-senet/${c.id}`}>{DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType} {c.serialNo}</Link></td>
              <td>{c.customer.name}</td>
              <td><Badge kind={isOwn(c.docType) ? "warn" : "info"}>{STATUS[c.status as ChequeStatus] ?? c.status}</Badge></td>
              <td className={`r ${isOwn(c.docType) ? "neg" : "pos"}`}>{tl(remaining(c))}</td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}
