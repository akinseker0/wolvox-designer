import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, normPhone, showPhone } from "@/lib/format";
import { technicians, sellers } from "@/lib/wo";
import { PageHead, Card, F, Empty } from "@/components/ui";
import { QuickDate, Submit } from "@/components/client";
import { AddressFields, addressLine } from "@/components/address";
import { createWorkOrder } from "@/app/actions/workorders";
import { inWarranty } from "@/lib/service-core";
import { FEATURES } from "@/lib/features";
import { AcilToggle, ServiceFields } from "../fields";
import { LiveCustomerSearch } from "@/components/customer-live";
import { CariBul } from "@/components/finder";
import { KeepForm } from "@/components/keep-form";

type SP = { q?: string; proje?: string; customerId?: string; serviceId?: string; saleId?: string; rentalId?: string; reminderId?: string; sozlesme?: string; tur?: string; cihaz?: string };

export default async function YeniIsEmri({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("workorders.create");
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const found = q.length >= 2 && !sp.customerId ? await db.customer.findMany({
    where: {
      deletedAt: null,
      OR: [
        { name: { contains: q } },
        ...(normPhone(q) && q.replace(/\D/g, "").length >= 3 ? [{ phone: { contains: q.replace(/\D/g, "").replace(/^0/, "") } }] : []),
        ...(/^\d+$/.test(q) ? [{ customerNo: Number(q) }] : []),
      ],
    },
    take: 20, include: { addresses: { where: { isPrimary: true }, take: 1 } },
  }) : [];
  const c = sp.customerId ? await db.customer.findUnique({
    where: { id: sp.customerId },
    include: { partner: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } }, devices: true, workOrders: { where: { status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } }, select: { id: true } } },
  }) : null;
  const [services, techs, sel, reminder, contracts] = await Promise.all([
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    technicians(), sellers(),
    sp.reminderId ? db.maintenanceReminder.findUnique({ where: { id: sp.reminderId } }) : null,
    c ? db.maintenanceContract.findMany({ where: { customerId: c.id, status: "AKTIF" }, orderBy: { contractNo: "asc" }, select: { id: true, contractNo: true, title: true } }) : [],
  ]);
  // [MÜŞTERİ 2026-12-25] müşterinin devam eden projesi varsa servis projeye bağlanabilir
  const projects = c ? await db.project.findMany({ where: { customerId: c.id, status: "DEVAM" }, orderBy: { startDate: "desc" }, select: { id: true, code: true, name: true } }) : [];
  const defDevice = sp.cihaz ?? reminder?.deviceId ?? "";
  const warrantyDevs = c && FEATURES.cihazGaranti ? c.devices.filter((dv) => inWarranty(dv.warrantyEnd)).map((dv) => dv.label) : [];
  const defaultService = services.find((s) => s.id === sp.serviceId) ?? (reminder ? services.find((s) => s.maintenanceMonths) : undefined);
  const nakil = services.filter((s) => s.needsTargetAddress).map((s) => s.id);
  // Müşteri seçilirken satıştan, bakımdan, sözleşmeden gelen bilgiler kaybolmasın
  const keep = (["serviceId", "saleId", "rentalId", "reminderId", "sozlesme", "tur", "cihaz", "proje"] as const).flatMap((k) => (sp[k] ? [[k, sp[k]!] as [string, string]] : []));
  const moreOpen = !!(reminder || sp.tur || sp.sozlesme || warrantyDevs.length);
  return (
    <>
      <PageHead title="Servis aç" sub="Müşterinin adını yazıp seçin, servis türünü seçip oluşturun. Personel seçilmezse servis atanmamış olarak bekler; kalemleri personel yerinde ekler.">
        <Link className="btn" href="/is-emirleri/tum">Servisler</Link>
      </PageHead>
      <Card title="Müşteri *">
        {c ? (
          <div className="inline">
            <b>{c.name}</b> <span className="muted">{showPhone(c.phone)} · {FEATURES.partner ? <>{c.partner?.name ?? "Kendi müşterimiz"} · </> : null}{c.workOrders.length} açık servis</span>
            <Link className="btn sm" href={`/is-emirleri/yeni?${new URLSearchParams(keep).toString()}`}>Değiştir</Link>
          </div>
        ) : (
          <>
            <div className="inline" style={{ alignItems: "flex-start" }}>
              <LiveCustomerSearch path="/is-emirleri/yeni" qName="q" defaultValue={q} keep={keep} autoFocus extra={<CariBul path="/is-emirleri/yeni" keep={keep} />} />
              {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/yeni?back=wo">Yeni müşteri ekle</Link> : null}
            </div>
            {q.length >= 2 ? (found.length === 0 ? <Empty>Müşteri bulunamadı. <Link href="/musteriler/yeni?back=wo">Yeni müşteri ekleyin</Link>.</Empty> : (
              <div className="tscroll"><table style={{ marginTop: 8 }}><tbody>
                {found.map((x) => <tr key={x.id}><td>{x.customerNo ?? ""}</td><td>{x.name}</td><td>{showPhone(x.phone)}</td><td>{addressLine(x.addresses[0])}</td><td><Link className="btn sm primary" href={`/is-emirleri/yeni?${new URLSearchParams([...keep, ["customerId", x.id]]).toString()}`}>Seç</Link></td></tr>)}
              </tbody></table></div>
            )) : null}
          </>
        )}
      </Card>
      {c ? (
        <KeepForm action={createWorkOrder} className="card" data-offline="workOrder" data-offline-summary={c.name}>
          <input type="hidden" name="customerId" value={c.id} />
          <AcilToggle />
          {sp.saleId ? <input type="hidden" name="saleId" value={sp.saleId} /> : null}
          {sp.rentalId ? <input type="hidden" name="rentalId" value={sp.rentalId} /> : null}
          {reminder ? <input type="hidden" name="reminderId" value={reminder.id} /> : null}
          <h2>Gidilecek adres</h2>
          {c.addresses.map((a, i) => (
            <label key={a.id} className="chk" style={{ display: "flex" }}>
              <input type="radio" name="addressId" value={a.id} defaultChecked={reminder?.addressId ? reminder.addressId === a.id : i === 0} />
              <b>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"}</b> {addressLine(a)}
            </label>
          ))}
          <label className="chk" style={{ display: "flex" }}><input type="radio" name="addressId" value="NEW" defaultChecked={c.addresses.length === 0} /> Yeni adres gir</label>
          <div className="wo-addr-new" style={{ margin: "6px 0 12px" }}><AddressFields /></div>

          <div className="form-grid">
            <F label="Servis türü *">
              <select name="serviceId" required defaultValue={defaultService?.id ?? ""}>
                <option value="">Seçin</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}{s.needsTargetAddress ? " (nakil / devir)" : ""}</option>)}
              </select>
            </F>
            {projects.length ? <>
              <F label="Proje">
                <select name="projectId" defaultValue={projects.some((x) => x.id === sp.proje) ? sp.proje : ""}>
                  <option value="">Projeye bağlı değil</option>
                  {projects.map((x) => <option key={x.id} value={x.id}>{x.code ? `${x.code} · ` : ""}{x.name}</option>)}
                </select>
              </F>
              <F label="Projede ücret">
                <select name="projectMode" defaultValue="DAHIL">
                  <option value="DAHIL">Proje bedeline dahil</option>
                  <option value="UCRETLI">Ayrıca ücretli</option>
                </select>
              </F>
            </> : null}
            <F label="Personel">
              <select name="technicianId" defaultValue="" disabled={!can(u, "workorders.assign")}>
                <option value="">Atanmamış (merkez)</option>
                {techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </F>
            <F label="Planlanan tarih"><QuickDate name="scheduledAt" required defaultValue={reminder ? isoDate(reminder.dueDate) : isoDate(new Date(Date.now() + 86400000))} /></F>
            <F label="Saat"><input type="time" name="scheduledTime" required /></F>
            <F label="Cihaz">
              <select name="customerDeviceId" defaultValue={defDevice}>
                <option value="">{c.devices.length ? "Seçin" : "Müşteride kayıtlı cihaz yok"}</option>
                {c.devices.filter((dv) => dv.active || dv.id === defDevice).map((dv) => <option key={dv.id} value={dv.id}>{dv.label}{dv.serialNo ? ` · ${dv.serialNo}` : ""}{FEATURES.cihazGaranti && inWarranty(dv.warrantyEnd) ? " · garantili" : ""}</option>)}
              </select>
            </F>
            <F label="Açıklama" wide><textarea name="description" placeholder="Arıza, istek, randevu notu" defaultValue={reminder?.note ?? ""} /></F>
          </div>
          <details style={{ marginTop: 8 }} open={moreOpen}>
            <summary className="small">Diğer bilgiler (talep türü, bitiş saati{FEATURES.cihazGaranti ? ", garanti" : ""}, satıcı)</summary>
            <div className="form-grid">
              <F label="Satıcı (servis başına prim alacak kişi)">
                <select name="sellerId" defaultValue={sel.some((s) => s.id === u.id) ? u.id : "NONE"}>
                  <option value="NONE">Yok</option>
                  {sel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </F>
            </div>
            <ServiceFields contracts={contracts} defType={sp.tur ?? (reminder ? "BAKIM" : undefined)} defContract={sp.sozlesme ?? reminder?.contractId ?? null} warrantyHint={warrantyDevs.length ? `garantisi süren cihaz: ${warrantyDevs.join(", ")}` : null} />
            <label className="chk"><input type="checkbox" name="addServiceItem" defaultChecked /> Hizmetin tanımlı fiyatı varsa ilk kalem olarak ekle</label>
          </details>

          {nakil.length ? (
            <details style={{ marginTop: 12 }}>
              <summary><b>Nakil / devir:</b> yeni montaj adresi (hizmet "Yeni adres istesin" ise zorunlu)</summary>
              {c.addresses.map((a) => (
                <label key={a.id} className="chk" style={{ display: "flex" }}><input type="radio" name="targetAddressId" value={a.id} /> {a.isPrimary ? "Ana adres" : a.label ?? "Adres"} — {addressLine(a)}</label>
              ))}
              <label className="chk" style={{ display: "flex" }}><input type="radio" name="targetAddressId" value="NEW" /> Yeni montaj adresi gir</label>
              <F label="Adres adı"><input name="t_label" placeholder="Yeni ev" /></F>
              <AddressFields prefix="t_" />
            </details>
          ) : null}
          <div style={{ marginTop: 14 }}><Submit className="primary">Servis oluştur</Submit></div>
        </KeepForm>
      ) : null}
    </>
  );
}
