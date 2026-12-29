import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, hhmm, isoDate, normPhone, showPhone, tl } from "@/lib/format";
import { technicians, sellers } from "@/lib/wo";
import { PageHead, Card, F, Empty, WO_STATUS } from "@/components/ui";
import { QuickDate, Submit } from "@/components/client";
import { AddressFields, addressLine } from "@/components/address";
import { changeWorkOrderCustomer, reopenWorkOrder, setInvoiceRequired, updateWorkOrder } from "@/app/actions/workorders";
import { issuedInvoiceFor } from "@/lib/invoice";
import { inWarranty } from "@/lib/service-core";
import { FEATURES } from "@/lib/features";
import { AcilToggle, ServiceFields } from "../../fields";
import { KeepForm } from "@/components/keep-form";

export default async function IsEmriDuzenle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ musteri?: string }> }) {
  // [MÜŞTERİ 2026-12-25] "Düzeltme" yalnız burada: tamamlama yetkisi olan (düzenleme yetkisi olmasa da) kapanmış servisi buradan geri açar
  const u = await requirePerm("workorders.edit", "workorders.complete");
  const canEdit = can(u, "workorders.edit");
  const { id } = await params;
  const mq = (await searchParams).musteri?.trim() ?? "";
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: { service: true, customer: { include: { partner: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } }, devices: true, workOrders: { where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } }, select: { id: true } } } }, earnings: true, payments: { where: { reversedAt: null } } },
  });
  if (!wo) notFound();
  const closed = wo.status === "DONE" || wo.status === "COMPLETED";
  const einv = closed && wo.invoiceStatus !== "NONE" ? await issuedInvoiceFor({ workOrderId: wo.id }) : null;
  const [services, techs, sel, contracts] = await Promise.all([db.service.findMany({ where: { active: true }, orderBy: { name: "asc" } }), technicians(), sellers([wo.sellerId]),
    db.maintenanceContract.findMany({ where: { customerId: wo.customerId, OR: [{ status: "AKTIF" }, { id: wo.maintenanceContractId ?? "" }] }, orderBy: { contractNo: "asc" }, select: { id: true, contractNo: true, title: true } })]);
  const c = wo.customer;
  // [MÜŞTERİ 2026-12-25] proje Düzenle'de de değişir; seçenekler Servis aç'taki gibi müşterinin devam eden projeleri (+ şu anki)
  const projects = await db.project.findMany({ where: { customerId: c.id, OR: [{ status: "DEVAM" }, { id: wo.projectId ?? "" }] }, orderBy: { startDate: "desc" }, select: { id: true, code: true, name: true } });
  const projLocked = wo.status === "CANCELLED" ? "İptal edilmiş serviste proje değişmez."
    : wo.status === "COMPLETED" ? "Tamamlanmış serviste proje değişmez; önce servisi yeniden açın."
    : wo.invoiceStatus === "SENT" || wo.invoiceStatus === "ISSUED" ? "Faturası kesilmiş serviste proje değişmez."
    : wo.payments.some((p) => p.method !== "OPEN" && !p.reversedAt) ? "Tahsilatı olan serviste proje değişmez; önce tahsilatı geri alın." : "";
  const open = ["CENTER", "ASSIGNED", "POSTPONED"].includes(wo.status);
  const movable = open && !wo.saleId && !wo.rentalId && !wo.reminderId && wo.payments.length === 0;
  const digits = mq.replace(/\D/g, "");
  const found = movable && mq.length >= 2 ? await db.customer.findMany({
    where: {
      deletedAt: null, id: { not: c.id },
      OR: [
        { name: { contains: mq } },
        ...(normPhone(mq) && digits.length >= 3 ? [{ phone: { contains: digits.replace(/^0/, "") } }] : []),
        ...(/^\d+$/.test(mq) ? [{ customerNo: Number(mq) }] : []),
      ],
    },
    take: 15, include: { partner: { select: { name: true } }, addresses: { where: { isPrimary: true, deletedAt: null }, take: 1 } },
  }) : [];
  const nakil = services.filter((s) => s.needsTargetAddress).map((s) => s.id);
  return (
    <>
      <PageHead title={`#${wo.orderNo} düzenle`} sub={`Durum: ${WO_STATUS[wo.status]}`}><Link className="btn" href={`/is-emirleri/${wo.id}`}>Servise dön</Link></PageHead>
      {closed ? (
        <Card title="Yanlışlıkla bitmiş servisi geri aç">
          <p className="small">Servis yeniden açılır ve personel yeniden bitirir. Alınan tahsilat ({wo.payments.filter((p) => p.method !== "OPEN" && !p.reversedAt).map((p) => tl(p.amount)).join(", ") || "yok"}) kasadan geri alınır, ödenmemiş hakediş ve prim silinir. Kalemler ve depodan düşen ürünler kalır.</p>
          {can(u, "workorders.complete") && (wo.status === "DONE" || u.isSuper) ? (
            <KeepForm action={reopenWorkOrder} className="inline"><input type="hidden" name="id" value={wo.id} /><input name="reason" required placeholder="Örn. fiyat yanlış girilmiş" style={{ minWidth: 300 }} /><Submit className="danger" confirm="Servis yeniden açılsın mı?">Servisi yeniden aç</Submit></KeepForm>
          ) : <p className="small muted">{wo.status === "COMPLETED" ? "Kapanmış servisi yalnız süper admin yeniden açar." : "Yeniden açma yetkiniz yok."}</p>}
        </Card>
      ) : null}
      {/* [MÜŞTERİ 2026-12-25] başka programda kesilen faturanın no'su (servis sayfasından buraya taşındı) */}
      {closed && !einv && can(u, "invoice.manual", "invoice.issue") ? (
        <Card title="Başka yerde kesilen fatura">
          <KeepForm action={setInvoiceRequired} className="inline">
            <input type="hidden" name="id" value={wo.id} /><input type="hidden" name="flag" value="ISSUED" />
            <input name="externalInvoiceNo" placeholder="Fatura no" defaultValue={wo.externalInvoiceNo ?? ""} />
            <Submit className="sm">Faturalandı olarak kaydet</Submit>
          </KeepForm>
        </Card>
      ) : null}
      {canEdit ? <KeepForm action={updateWorkOrder} className="card">
        <input type="hidden" name="id" value={wo.id} />
        <AcilToggle priority={wo.priority} />
        <p><b>{c.name}</b> <span className="muted">{showPhone(c.phone)} · {FEATURES.partner ? <>{c.partner?.name ?? "Kendi müşterimiz"} · </> : null}{c.workOrders.length} açık servis</span>{closed ? <span className="small muted"> · kapanmış serviste müşteri değiştirilemez</span> : null}</p>
        <h2>Gidilecek adres</h2>
        {c.addresses.map((a) => (
          <label key={a.id} className="chk" style={{ display: "flex" }}><input type="radio" name="addressId" value={a.id} defaultChecked={a.id === wo.addressId} /> <b>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</b> {addressLine(a)}</label>
        ))}
        <label className="chk" style={{ display: "flex" }}><input type="radio" name="addressId" value="NEW" /> Yeni adres gir — müşteriye yeni adres ekler ve servisi oraya yönlendirir</label>
        <details style={{ margin: "6px 0 12px" }}><summary className="small">Yeni adres alanları</summary><AddressFields /></details>
        {nakil.length && !closed ? (
          <details style={{ margin: "6px 0 12px" }} open={wo.service.needsTargetAddress}>
            <summary><b>Nakil / devir:</b> yeni montaj adresi (hizmet &quot;Yeni adres istesin&quot; ise zorunlu)</summary>
            {c.addresses.map((a) => (
              <label key={a.id} className="chk" style={{ display: "flex" }}><input type="radio" name="targetAddressId" value={a.id} defaultChecked={a.id === wo.targetAddressId} /> {a.isPrimary ? "Ana adres" : a.label ?? "Adres"} — {addressLine(a)}</label>
            ))}
            <label className="chk" style={{ display: "flex" }}><input type="radio" name="targetAddressId" value="NEW" /> Yeni montaj adresi gir</label>
            <F label="Adres adı"><input name="t_label" placeholder="Yeni ev" /></F>
            <AddressFields prefix="t_" />
          </details>
        ) : null}
        <div className="form-grid">
          <F label="Cihaz"><select name="customerDeviceId" defaultValue={wo.customerDeviceId ?? ""}><option value="">{c.devices.length ? "Seçin" : "Müşteride kayıtlı cihaz yok"}</option>{c.devices.filter((dv) => dv.active || dv.id === wo.customerDeviceId).map((dv) => <option key={dv.id} value={dv.id}>{dv.label}{dv.serialNo ? ` · ${dv.serialNo}` : ""}{FEATURES.cihazGaranti && inWarranty(dv.warrantyEnd) ? " · garantili" : ""}</option>)}</select></F>
          <F label="Servis türü"><select name="serviceId" defaultValue={wo.serviceId}>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
          {projects.length ? <>
            <F label="Proje">
              <select name="projectId" defaultValue={wo.projectId ?? ""} disabled={!!projLocked}>
                <option value="">Projeye bağlı değil</option>
                {projects.map((x) => <option key={x.id} value={x.id}>{x.code ? `${x.code} · ` : ""}{x.name}</option>)}
              </select>
            </F>
            <F label="Projede ücret">
              <select name="projectMode" defaultValue={wo.projectMode ?? "DAHIL"} disabled={!!projLocked}>
                <option value="DAHIL">Proje bedeline dahil</option>
                <option value="UCRETLI">Ayrıca ücretli</option>
              </select>
            </F>
            {projLocked ? <p className="small muted wide">{projLocked}</p> : null}
          </> : null}
          <F label="Personel">
            {closed || !can(u, "workorders.assign") ? <input disabled value={techs.find((t) => t.id === wo.technicianId)?.name ?? "Atanmamış (merkez)"} /> : (
              <select name="technicianId" defaultValue={wo.technicianId ?? ""}><option value="">Atanmamış (merkez)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            )}
          </F>
          <F label="Satıcı (servis başına prim alacak kişi)"><select name="sellerId" defaultValue={wo.sellerId ?? "NONE"}><option value="NONE">Yok</option>{sel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
          <F label="Kayıt tarihi"><input disabled value={dt(wo.createdAt)} /></F>
          <F label="Planlanan tarih"><QuickDate name="scheduledAt" required defaultValue={isoDate(wo.scheduledAt)} /></F>
          <F label="Saat"><input type="time" name="scheduledTime" required defaultValue={wo.appointmentAt ? hhmm(wo.appointmentAt) : ""} /></F>
          <F label="Açıklama" wide><textarea name="description" defaultValue={wo.description ?? ""} placeholder="Kartal, cihaz montajı..." /></F>
          <F label="Notlar (servis kapatılırken yazılan notlar ve iç notlar)" wide><textarea name="notes" defaultValue={wo.notes ?? ""} /></F>
          <F label="Düzenleme sebebi *" wide><input name="reason" required minLength={3} maxLength={500} placeholder="Örn. müşteri adresi değişti" /></F>
        </div>
        <ServiceFields wo={wo} contracts={contracts} />
        <div className="inline" style={{ marginTop: 12 }}><Submit className="primary">Kaydet</Submit><Link className="btn" href={`/is-emirleri/${wo.id}`}>Vazgeç</Link></div>
      </KeepForm> : null}
      {open && canEdit ? (
        <Card title="Müşteriyi değiştir">
          {!movable ? <p className="small muted">{wo.payments.length ? "Bu serviste tahsilat var; önce tahsilatı geri alın." : "Satıştan, kiralamadan ya da periyodik bakımdan açılan servisin müşterisi değiştirilemez; servisi iptal edip yenisini açın."}</p> : (
            <>
              <p className="small muted">Servis yanlış müşteriye açıldıysa doğru müşteriye taşıyın. Adres yeni müşterinin ana adresi olur, cihaz ve nakil adresi boşalır. Kalemler ve personel aynı kalır.</p>
              <form className="inline" method="get"><input name="musteri" defaultValue={mq} placeholder="Ad, telefon ya da müşteri no" style={{ minWidth: 260 }} /><button className="btn">Ara</button></form>
              {mq.length >= 2 ? (found.length === 0 ? <Empty>Müşteri bulunamadı.</Empty> : (
                <div className="tbl-wrap" style={{ marginTop: 10 }}><table>
                  <thead><tr><th>No</th><th>Müşteri</th><th>Telefon</th><th>Adres</th><th></th></tr></thead>
                  <tbody>{found.map((x) => (
                    <tr key={x.id}><td>{x.customerNo ?? ""}</td><td>{x.name}{FEATURES.partner && x.partner ? <span className="small muted"> · {x.partner.name}</span> : null}</td><td>{showPhone(x.phone)}</td><td>{addressLine(x.addresses[0])}</td>
                      <td><KeepForm action={changeWorkOrderCustomer} className="inline"><input type="hidden" name="id" value={wo.id} /><input type="hidden" name="customerId" value={x.id} /><input name="reason" required minLength={3} placeholder="Sebep" style={{ width: 140 }} /><Submit className="sm" confirm={`Servis ${x.name} müşterisine taşınsın mı?`}>Taşı</Submit></KeepForm></td></tr>
                  ))}</tbody>
                </table></div>
              )) : null}
            </>
          )}
        </Card>
      ) : null}
    </>
  );
}
