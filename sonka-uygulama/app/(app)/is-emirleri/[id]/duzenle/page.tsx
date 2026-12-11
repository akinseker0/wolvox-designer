import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, isoDate, showPhone, tl } from "@/lib/format";
import { technicians, sellers } from "@/lib/wo";
import { PageHead, Card, F, WO_STATUS } from "@/components/ui";
import { QuickDate, Submit } from "@/components/client";
import { AddressFields, addressLine } from "@/components/address";
import { reopenWorkOrder, updateWorkOrder } from "@/app/actions/workorders";

export default async function IsEmriDuzenle({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("workorders.edit");
  const { id } = await params;
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: { customer: { include: { partner: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } }, devices: true, workOrders: { where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } }, select: { id: true } } } }, earnings: true, payments: { where: { reversedAt: null } } },
  });
  if (!wo) notFound();
  const closed = wo.status === "DONE" || wo.status === "COMPLETED";
  const [services, techs, sel] = await Promise.all([db.service.findMany({ where: { active: true }, orderBy: { name: "asc" } }), technicians(), sellers([wo.sellerId])]);
  const c = wo.customer;
  return (
    <>
      <PageHead title={`#${wo.orderNo} düzenle`} sub={`Durum: ${WO_STATUS[wo.status]}`}><Link className="btn" href={`/is-emirleri/${wo.id}`}>İş emrine dön</Link></PageHead>
      {closed ? (
        <Card title="Kapanmış işi düzelt">
          <p className="small">Kalemler, fiyatlar, tahsilat ve teknisyen kilitli. Düzeltmek için iş yeniden açılır, sonra normal şekilde tekrar kapatılır. Yeniden açınca:</p>
          <ul className="small">
            <li>Tahsilat ilgili kasadan geri alınır ({wo.payments.filter((p) => p.method !== "OPEN").map((p) => tl(p.amount)).join(", ") || "tahsilat yok"}).</li>
            <li>Ödenmemiş teknisyen hakedişi (ve satıcı primi) kaldırılır.</li>
            <li>Araçtan düşülen parçalar kalemlerde kalır; kalem değişirse stok farkı işlenir.</li>
            <li>Yapılanlar iş geçmişine yazılır.</li>
          </ul>
          {can(u, "workorders.complete") && (wo.status === "DONE" || u.isSuper) ? (
            <form action={reopenWorkOrder} className="inline"><input type="hidden" name="id" value={wo.id} /><input name="reason" required placeholder="Örn. fiyat yanlış girilmiş" style={{ minWidth: 300 }} /><Submit className="danger" confirm="İş yeniden açılsın mı?">İşi yeniden aç</Submit></form>
          ) : <p className="small muted">{wo.status === "COMPLETED" ? "Tamamlanan işi yalnız süper admin yeniden açar." : "Yeniden açma yetkiniz yok."}</p>}
        </Card>
      ) : null}
      <form action={updateWorkOrder} className="card">
        <input type="hidden" name="id" value={wo.id} />
        <p><b>{c.name}</b> <span className="muted">{showPhone(c.phone)} · {c.partner?.name ?? "Kendi müşterimiz"} · {c.workOrders.length} açık iş emri</span>{closed ? <span className="small muted"> · kapanmış işte müşteri değiştirilemez</span> : null}</p>
        <h2>Gidilecek adres</h2>
        {c.addresses.map((a) => (
          <label key={a.id} className="chk" style={{ display: "flex" }}><input type="radio" name="addressId" value={a.id} defaultChecked={a.id === wo.addressId} /> <b>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</b> {addressLine(a)}</label>
        ))}
        <label className="chk" style={{ display: "flex" }}><input type="radio" name="addressId" value="NEW" /> Yeni adres gir — müşteriye yeni adres ekler ve işi oraya yönlendirir</label>
        <details style={{ margin: "6px 0 12px" }}><summary className="small">Yeni adres alanları</summary><AddressFields /></details>
        <div className="form-grid">
          <F label="Cihaz"><select name="customerDeviceId" defaultValue={wo.customerDeviceId ?? ""}><option value="">{c.devices.length ? "Seçin" : "Müşteride kayıtlı cihaz yok"}</option>{c.devices.map((dv) => <option key={dv.id} value={dv.id}>{dv.label}{dv.serialNo ? ` · ${dv.serialNo}` : ""}</option>)}</select></F>
          <F label="Hizmet"><select name="serviceId" defaultValue={wo.serviceId}>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
          <F label="Teknisyen">
            {closed || !can(u, "workorders.assign") ? <input disabled value={techs.find((t) => t.id === wo.technicianId)?.name ?? "Atanmamış (merkez)"} /> : (
              <select name="technicianId" defaultValue={wo.technicianId ?? ""}><option value="">Atanmamış (merkez)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            )}
          </F>
          <F label="Satıcı (iş başına prim alacak kişi)"><select name="sellerId" defaultValue={wo.sellerId ?? "NONE"}><option value="NONE">Yok</option>{sel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
          <F label="Kayıt tarihi"><input disabled value={dt(wo.createdAt)} /></F>
          <F label="Planlanan tarih"><QuickDate name="scheduledAt" required defaultValue={isoDate(wo.scheduledAt)} /></F>
          <F label="Açıklama" wide><textarea name="description" defaultValue={wo.description ?? ""} placeholder="Kartal, cihaz montajı..." /></F>
          <F label="Notlar (iş kapatılırken yazılan notlar ve iç notlar)" wide><textarea name="notes" defaultValue={wo.notes ?? ""} /></F>
          <F label="Düzenleme sebebi *" wide><input name="reason" required minLength={3} maxLength={500} placeholder="Örn. müşteri adresi değişti" /></F>
        </div>
        <div className="inline" style={{ marginTop: 12 }}><Submit className="primary">Kaydet</Submit><Link className="btn" href={`/is-emirleri/${wo.id}`}>Vazgeç</Link></div>
      </form>
    </>
  );
}
