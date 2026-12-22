import Link from "next/link";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { monthBounds, monthKey } from "@/lib/finance";
import { partnerDue, requirePartner } from "@/lib/partnerPortal";
import { partnerStatement } from "@/lib/partnerStatement";
import { OPEN } from "@/lib/wo";
import { PageHead, Card, Stat, Table, Empty, WoBadge } from "@/components/ui";

export default async function OrtakOzet() {
  const { partner } = await requirePartner();
  const month = monthKey();
  const b = monthBounds(month);
  const [open, doneMonth, due, st, recent] = await Promise.all([
    db.workOrder.count({ where: { partnerId: partner.id, status: { in: OPEN } } }),
    db.workOrder.count({ where: { partnerId: partner.id, status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: b.from, lt: b.to } } }),
    partnerDue(partner.id),
    partnerStatement(partner.id, month),
    db.workOrder.findMany({ where: { partnerId: partner.id }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, orderNo: true, status: true, scheduledAt: true, customer: { select: { name: true } }, service: { select: { name: true } }, technician: { select: { name: true } } } }),
  ]);
  const dueTotal = due.reduce((s, w) => s + w.remaining, 0);
  const bal = st?.balance ?? 0;
  return (
    <>
      <PageHead title="Özet" sub={`${partner.name} için servisler, tahsilat ve cari durum`} />
      <div className="g4" style={{ marginBottom: 12 }}>
        <Stat label="Açık servis" value={open} href="/ortak/isler?durum=acik" />
        <Stat color="green" label="Bu ay yapılan" value={doneMonth} href="/ortak/isler?durum=yapilan" />
        <Stat color="orange" label="Tahsil etmeniz gereken" value={tl(dueTotal)} href="/ortak/tahsilat" />
        <Stat color={bal > 0 ? "aqua" : "red"} label={Math.abs(bal) < 0.005 ? "Cari hesap" : bal > 0 ? "Firmanın size borcu" : "Firmaya borcunuz"} value={Math.abs(bal) < 0.005 ? "Kapalı" : tl(Math.abs(bal))} href="/ortak/cari" />
      </div>
      <Card title="Son servisler" right={<Link className="btn sm" href="/ortak/isler/yeni">Yeni servis</Link>}>
        {recent.length ? (
          <Table head={["Servis no", "Müşteri", "Servis türü", "Plan", "Personel", "Durum"]}>
            {recent.map((w) => <tr key={w.id}><td><Link href={`/ortak/isler/${w.id}`}>{w.orderNo}</Link></td><td>{w.customer.name}</td><td>{w.service.name}</td><td>{d(w.scheduledAt)}</td><td>{w.technician?.name ?? "Merkez"}</td><td><WoBadge status={w.status} /></td></tr>)}
          </Table>
        ) : <Empty>Henüz servis yok. Yeni servis ekleyebilirsiniz.</Empty>}
      </Card>
    </>
  );
}
