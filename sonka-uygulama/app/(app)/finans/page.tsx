import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { redirect } from "next/navigation";
import { requireUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { receivables } from "@/lib/ledger";
import { FEATURES } from "@/lib/features";
import { allBalances, CASHBOX_TYPE, finTabs, monthBounds, monthKey, pendingEarnings } from "@/lib/finance";
import { PageHead, Card, Stat, Table, Empty, SubTabs } from "@/components/ui";

export default async function FinansOzet() {
  const u = await requireUser();
  if (!can(u, "finance.summary")) {
    if (can(u, "finance.allCash")) redirect("/finans/kasalar");
    if (can(u, "finance.ownCash")) {
      const box = await db.cashbox.findUnique({ where: { technicianId: u.id }, select: { id: true } });
      if (box) redirect(`/finans/kasalar/${box.id}`);
    }
    if (can(u, "finance.receivables")) redirect("/finans/alacaklar");
    if (can(u, "earnings.all", "earnings.own")) redirect("/finans/hakedisler");
    redirect("/yetkisiz");
  }
  const { boxes, banks, boxBal, bankBal } = await allBalances();
  const pend = await pendingEarnings();
  const users = await db.user.findMany({ where: { id: { in: pend.map((p) => p.userId!) } }, select: { id: true, name: true } });
  const rec = await receivables();
  const mb = monthBounds(monthKey());
  const [paidThisMonth, openJobs] = await Promise.all([
    db.earning.aggregate({ _sum: { amount: true }, where: { status: "PAID", paidAt: { gte: mb.from, lt: mb.to }, type: { not: "FIRMA_PAYI" } } }),
    db.workOrder.count({ where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } } }),
  ]);
  const sum = (t: string, method?: string) => boxes.filter((b) => b.type === t).reduce((s, b) => s + boxBal(b.id, method), 0);
  const bankTotal = banks.reduce((s, b) => s + bankBal(b.id), 0);
  const pendTotal = pend.reduce((s, p) => s + n(p._sum.amount), 0);
  return (
    <>
      <PageHead title="Muhasebe" sub="Kasa, tahsilat ve hakediş kontrolü.">
        <Link className="btn" href="/finans/kasalar">Kasa detayı</Link>
        {can(u, "finance.receivables", "workorders.collect") ? <Link className="btn primary" href="/finans/alacaklar">Tahsilat al</Link> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans" />
      <div className="grid g3" style={{ marginBottom: 8 }}>
        <Stat color="blue" label="Merkez kasa (nakit)" value={tl(sum("CENTER", "CASH"))} href="/finans/kasalar" />
        <Stat color="aqua" label="Bankalar (kart + havale)" value={tl(bankTotal)} href="/finans/kasalar" />
        <Stat color="green" label="Personel nakit" value={tl(sum("TECHNICIAN", "CASH"))} href="/finans/gunluk-kasa" />
        {FEATURES.partner ? <Stat color="purple" label="Partner kasaları" value={tl(sum("PARTNER"))} href="/finans/kasalar" /> : null}
        <Stat color="yellow" label="Müşteri alacakları" value={tl(rec.total)} href="/finans/alacaklar" />
        <Stat color="orange" label="Bekleyen hakediş" value={tl(pendTotal)} href="/finans/hakedisler?status=PENDING" />
      </div>
      <p className="small muted">Bu ay ödenen hakediş: {tl(paidThisMonth._sum.amount)} · Açık servis: {openJobs}. Açık hesap kasa bakiyesine dahil değildir.</p>
      <div className="grid g2">
        <Card title="Kasalar">
          <Table head={["Kasa", "Tür", "Bakiye"]}>
            {boxes.map((b) => <tr key={b.id}><td><Link href={`/finans/kasalar/${b.id}`}>{b.name}</Link></td><td>{CASHBOX_TYPE[b.type]}</td><td className="r">{tl(boxBal(b.id))}</td></tr>)}
            {banks.map((b) => <tr key={b.id}><td><Link href={`/finans/kasalar/banka/${b.id}`}>{b.name}</Link></td><td>Banka</td><td className="r">{tl(bankBal(b.id))}</td></tr>)}
          </Table>
        </Card>
        <div>
          <Card title="Bekleyen hakedişler" right={<Link className="small" href="/finans/hakedisler?status=PENDING">Tümü</Link>}>
            {pend.length === 0 ? <Empty>Bekleyen hakediş yok.</Empty> : (
              <Table head={["Personel", "Bekleyen"]}>
                {pend.map((p) => <tr key={p.userId}><td>{users.find((x) => x.id === p.userId)?.name}</td><td className="r">{tl(p._sum.amount)}</td></tr>)}
              </Table>
            )}
          </Card>
          <Card title="Müşteri alacakları" right={<Link className="small" href="/finans/alacaklar">Tümü</Link>}>
            {rec.woRows.length === 0 ? <Empty>Alacak yok.</Empty> : (
              <Table head={["Müşteri", "Servis", "Kalan"]}>
                {[...rec.woRows].sort((a, b) => b.remaining - a.remaining).slice(0, 10).map((w) => (
                  <tr key={w.id}><td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td><td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td><td className="r">{tl(w.remaining)}</td></tr>
                ))}
              </Table>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
