import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { balanceBefore, finTabs, period, periodQs, rangeWhere } from "@/lib/finance";
import { PageHead, Card, SubTabs } from "@/components/ui";
import { PeriodNav } from "../../../period-nav";
import { MovementTable } from "../../../movements";

type SP = Record<string, string | undefined>;

export default async function BankaHareket({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const { id } = await params;
  const sp = await searchParams;
  const bank = await db.bankAccount.findUnique({ where: { id } });
  if (!bank) notFound();
  const p = period(sp);
  const qs = periodQs(sp);
  const path = `/finans/kasalar/banka/${id}`;
  const [moves, start, total] = await Promise.all([
    db.cashMovement.findMany({ where: { bankAccountId: id, createdAt: rangeWhere(p) }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 1000 }),
    balanceBefore({ bankAccountId: id }, p.from),
    db.cashMovement.aggregate({ _sum: { amount: true }, where: { bankAccountId: id } }),
  ]);
  const inSum = moves.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0);
  const outSum = moves.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0);
  return (
    <>
      <PageHead title={bank.name} sub="Banka hareketleri. Bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir.">
        <Link className="btn" href={qs ? `/finans/kasalar?${qs}` : "/finans/kasalar"}>Tüm kasalar</Link>
      </PageHead>
      <SubTabs items={finTabs(u)} active="/finans/kasalar" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="v">{tl(total._sum.amount)}</div><div className="l">İzlenen bakiye</div></div>
        <div className="stat"><div className="v pos">{tl(inSum)}</div><div className="l">Giren (tahsilat, diğer gelir)</div></div>
        <div className="stat"><div className="v neg">{tl(outSum)}</div><div className="l">Çıkan (hakediş, gider ödemesi, düzeltme)</div></div>
      </div>
      <PeriodNav path={path} p={p} />
      <Card title="Hareketler" right={<span className="small muted">Dönem başı {tl(start)} · dönem sonu {tl(start + inSum - outSum)}</span>}>
        <MovementTable rows={moves} sort={sp.sira ?? "tarih_desc"} base={qs ? `${path}?${qs}` : path} />
      </Card>
    </>
  );
}
