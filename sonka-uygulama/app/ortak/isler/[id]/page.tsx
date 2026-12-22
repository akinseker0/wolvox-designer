import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { d, dt, n, tl } from "@/lib/format";
import { requirePartner } from "@/lib/partnerPortal";
import { EVENT } from "@/lib/wo";
import { addressLine } from "@/components/address";
import { PageHead, Card, Table, Empty, WoBadge, PAY_METHOD } from "@/components/ui";

// Firma hakedişi partnere gösterilmez: tamamlama ve hakediş olaylarının açıklaması gizlenir
const HIDE_NOTE = new Set([EVENT.COMPLETED, EVENT.EARNING_FIXED, EVENT.EARNING_REMOVED, EVENT.COLLECTOR]);

export default async function OrtakIs({ params }: { params: Promise<{ id: string }> }) {
  const { partner } = await requirePartner();
  const { id } = await params;
  const wo = await db.workOrder.findFirst({
    where: { id, partnerId: partner.id },
    include: {
      customer: { select: { name: true, phone: true } }, service: { select: { name: true } }, technician: { select: { name: true } }, address: true,
      items: { orderBy: { id: "asc" } },
      payments: { where: { reversedAt: null }, orderBy: { createdAt: "asc" }, select: { id: true, amount: true, method: true, collectedByPartner: true, createdAt: true } },
      history: { orderBy: { createdAt: "asc" }, select: { id: true, type: true, description: true, createdAt: true, user: { select: { name: true } } } },
    },
  });
  if (!wo) notFound();
  const paid = wo.payments.filter((p) => p.method !== "OPEN").reduce((s, p) => s + n(p.amount), 0);
  const remaining = Math.max(0, Math.round((n(wo.totalAmount) - paid) * 100) / 100);
  return (
    <>
      <PageHead title={<>Servis {wo.orderNo} <WoBadge status={wo.status} /></>} sub={`${wo.customer.name} · ${wo.service.name}`}><Link className="btn" href="/ortak/isler">Servislere dön</Link></PageHead>
      <div className="g2">
        <Card title="Bilgiler">
          <div className="kv">
            <div>Müşteri</div><div>{wo.customer.name}{wo.customer.phone ? ` · ${wo.customer.phone}` : ""}</div>
            <div>Adres</div><div>{addressLine(wo.address ?? (wo.addressSnapshot as never))}</div>
            <div>Servis türü</div><div>{wo.service.name}</div>
            <div>Planlanan</div><div>{d(wo.scheduledAt)}</div>
            <div>Personel</div><div>{wo.technician?.name ?? "Atanmamış (firma atayacak)"}</div>
            {wo.doneAt ? <><div>Yapıldı</div><div>{dt(wo.doneAt)}</div></> : null}
            {wo.description ? <><div>Açıklama</div><div>{wo.description}</div></> : null}
          </div>
        </Card>
        <Card title="Tutar">
          <div className="kv">
            <div>Servis tutarı</div><div>{tl(wo.totalAmount)}</div>
            <div>Alınan</div><div>{tl(paid)}</div>
            <div>Kalan</div><div><b>{tl(remaining)}</b>{remaining > 0 && ["DONE", "COMPLETED"].includes(wo.status) && !wo.partnerCollectedAt ? <> · <Link href="/ortak/tahsilat">Tahsilata git</Link></> : null}</div>
          </div>
          {wo.payments.length ? (
            <Table head={["Tarih", "Ödeme", "Alan", "Tutar"]}>
              {wo.payments.map((p) => <tr key={p.id}><td>{d(p.createdAt)}</td><td>{PAY_METHOD[p.method] ?? p.method}</td><td>{p.collectedByPartner ? "Siz" : "Firma"}</td><td className="r">{tl(p.amount)}</td></tr>)}
            </Table>
          ) : null}
        </Card>
      </div>
      <Card title="Kalemler">
        {wo.items.length ? (
          <Table head={["Kalem", "Miktar", "Birim fiyat", "Tutar"]}>
            {wo.items.map((i) => <tr key={i.id}><td>{i.name}</td><td>{n(i.quantity)}</td><td className="r">{tl(i.unitPrice)}</td><td className="r">{tl(n(i.quantity) * n(i.unitPrice))}</td></tr>)}
          </Table>
        ) : <Empty>Henüz kalem yok.</Empty>}
      </Card>
      <Card title="Servis geçmişi">
        <Table head={["Tarih", "İşlem", "Açıklama", "Kişi"]}>
          {wo.history.map((e) => <tr key={e.id}><td>{dt(e.createdAt)}</td><td>{e.type}</td><td>{HIDE_NOTE.has(e.type) ? "" : e.description ?? ""}</td><td>{e.user?.name ?? ""}</td></tr>)}
        </Table>
      </Card>
    </>
  );
}
