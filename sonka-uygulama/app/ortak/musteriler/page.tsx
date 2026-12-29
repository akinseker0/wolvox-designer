import Link from "next/link";
import { db } from "@/lib/db";
import { formDraft } from "@/lib/action";
import { requirePartner } from "@/lib/partnerPortal";
import { AddressFields, addressLine } from "@/components/address";
import { PageHead, Card, F, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { partnerCreateCustomer } from "@/app/actions/partnerPortal";
import { KeepForm } from "@/components/keep-form";

export default async function OrtakMusteriler({ searchParams }: { searchParams: Promise<{ q?: string; yeni?: string; back?: string }> }) {
  const { partner } = await requirePartner();
  const sp = await searchParams;
  const q = sp.q?.trim();
  const draft = await formDraft();
  const rows = await db.customer.findMany({
    where: { partnerId: partner.id, deletedAt: null, ...(q ? { OR: [{ name: { contains: q } }, { phone: { contains: q.replace(/\D/g, "") || q } }] } : {}) },
    orderBy: { name: "asc" }, take: 300,
    select: { id: true, customerNo: true, name: true, phone: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" }, take: 1 }, _count: { select: { workOrders: true } } },
  });
  const showForm = sp.yeni === "1" || !!draft;
  return (
    <>
      <PageHead title="Müşteriler" sub="Yalnız sizin firmanızın müşterileri">{showForm ? null : <Link className="btn primary" href="/ortak/musteriler?yeni=1">Yeni müşteri</Link>}</PageHead>
      {showForm ? (
        <Card title="Yeni müşteri">
          <KeepForm action={partnerCreateCustomer}>
            {sp.back === "wo" || draft?.back === "wo" ? <input type="hidden" name="back" value="wo" /> : null}
            <div className="form-grid">
              <F label="Ad soyad / unvan"><input name="name" required defaultValue={draft?.name ?? ""} /></F>
              <F label="Cep telefonu"><input name="phone" inputMode="tel" defaultValue={draft?.phone ?? ""} /></F>
              <F label="E-posta"><input name="email" type="email" defaultValue={draft?.email ?? ""} /></F>
            </div>
            <AddressFields required a={draft ? { city: draft.city, district: draft.district, neighborhood: draft.neighborhood, avenue: draft.avenue, street: draft.street, apartmentName: draft.apartmentName, buildingNo: draft.buildingNo, floor: draft.floor, apartmentNo: draft.apartmentNo, addressNote: draft.addressNote } : null} />
            <div className="actions"><Link className="btn" href="/ortak/musteriler">Vazgeç</Link><Submit className="primary">Müşteriyi kaydet</Submit></div>
          </KeepForm>
        </Card>
      ) : null}
      <Card title={`${rows.length}${rows.length === 300 ? "+" : ""} müşteri`} right={<form className="inline" action="/ortak/musteriler"><input name="q" defaultValue={q} placeholder="Ad ya da telefon" /><button>Ara</button></form>}>
        {rows.length ? (
          <Table head={["No", "Müşteri", "Telefon", "Adres", "Servis", ""]}>
            {rows.map((c) => <tr key={c.id}><td>{c.customerNo}</td><td>{c.name}</td><td>{c.phone ?? ""}</td><td>{addressLine(c.addresses[0])}</td><td>{c._count.workOrders}</td><td><Link className="btn sm" href={`/ortak/isler/yeni?customerId=${c.id}`}>Yeni servis</Link></td></tr>)}
          </Table>
        ) : <Empty>Müşteri bulunamadı.</Empty>}
      </Card>
    </>
  );
}
