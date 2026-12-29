import Link from "next/link";
import { db } from "@/lib/db";
import { isoDate } from "@/lib/format";
import { requirePartner } from "@/lib/partnerPortal";
import { addressLine } from "@/components/address";
import { PageHead, Card, F, Empty } from "@/components/ui";
import { AutoSubmitSelect, QuickDate, Submit } from "@/components/client";
import { partnerCreateWorkOrder } from "@/app/actions/partnerPortal";
import { KeepForm } from "@/components/keep-form";

export default async function OrtakYeniIs({ searchParams }: { searchParams: Promise<{ customerId?: string }> }) {
  const { partner } = await requirePartner();
  const sp = await searchParams;
  const [customers, services] = await Promise.all([
    db.customer.findMany({ where: { partnerId: partner.id, deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, phone: true }, take: 3000 }),
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const customer = sp.customerId ? customers.find((c) => c.id === sp.customerId) : undefined;
  const addresses = customer ? await db.customerAddress.findMany({ where: { customerId: customer.id, deletedAt: null }, orderBy: { isPrimary: "desc" } }) : [];
  return (
    <>
      <PageHead title="Yeni servis" sub="Servis merkeze düşer, personeli firma atar." />
      <Card title="1. Müşteri" right={<Link className="btn sm" href="/ortak/musteriler?yeni=1&back=wo">Yeni müşteri</Link>}>
        {customers.length ? (
          <form action="/ortak/isler/yeni" className="inline">
            <AutoSubmitSelect name="customerId" defaultValue={customer?.id ?? ""}><option value="" disabled>Müşteri seçin</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ""}</option>)}</AutoSubmitSelect>
            <noscript><button>Seç</button></noscript>
          </form>
        ) : <Empty>Henüz müşteriniz yok. Önce yeni müşteri ekleyin.</Empty>}
      </Card>
      {customer ? (
        <Card title="2. Servis bilgileri">
          <KeepForm action={partnerCreateWorkOrder}>
            <input type="hidden" name="customerId" value={customer.id} />
            <div className="form-grid">
              <F label="Adres">{addresses.length ? <select name="addressId" defaultValue={addresses[0].id}>{addresses.map((a) => <option key={a.id} value={a.id}>{a.label ? `${a.label}: ` : ""}{addressLine(a)}</option>)}</select> : <span className="small muted">Müşterinin adresi yok</span>}</F>
              <F label="Servis türü"><select name="serviceId" required defaultValue=""><option value="" disabled>Seçin</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
              <F label="İstenen tarih"><QuickDate name="scheduledAt" defaultValue={isoDate(new Date())} required /></F>
              <F label="Açıklama" wide><textarea name="description" placeholder="Arıza, cihaz, müşterinin uygun saati vb." /></F>
            </div>
            <div className="actions"><Submit className="primary">Servisi kaydet</Submit></div>
          </KeepForm>
        </Card>
      ) : null}
    </>
  );
}
