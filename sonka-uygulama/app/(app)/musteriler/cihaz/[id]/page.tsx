// [MÜŞTERİ 10a] Cihaz / su arıtma sistemi kartı: bilgiler, garanti, filtre aşamaları ve değişim tarihleri, arıza geçmişi, bakım sözleşmeleri, dosyalar.
import { UrunBulSelect } from "@/components/finder";
import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dayStart, isoDate } from "@/lib/format";
import { PageHead, Card, Table, Empty, Badge, F, WoBadge } from "@/components/ui";
import { Submit } from "@/components/client";
import { addressLine } from "@/components/address";
import { Attachments } from "@/components/attachments";
import { CONTRACT_BADGE, CONTRACT_STATUS, DEVICE_KIND, REQUEST_TYPE, warrantyDays } from "@/lib/service-core";
import { addComponentsFromProduct, addDeviceComponent, deleteDeviceComponent, markComponentChanged, updateCustomerDevice, updateDeviceComponent } from "@/app/actions/devices";
import { deleteCustomerDevice } from "@/app/actions/customers";
import { KeepForm } from "@/components/keep-form";

export default async function CihazKarti({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("customers.view");
  const { id } = await params;
  const dv = await db.customerDevice.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, deletedAt: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } } } },
      components: { orderBy: [{ active: "desc" }, { sort: "asc" }] },
      reminders: { where: { status: "OPEN" }, orderBy: { dueDate: "asc" } },
      contracts: { include: { contract: { select: { id: true, contractNo: true, title: true, status: true, nextDueAt: true, endDate: true } } } },
      workOrders: { orderBy: { createdAt: "desc" }, take: 50, select: { id: true, orderNo: true, status: true, createdAt: true, doneAt: true, requestType: true, faultText: true, diagnosis: true, description: true, underWarranty: true, service: { select: { name: true } } } },
    },
  });
  if (!dv || dv.customer.deletedAt) notFound();
  const edit = can(u, "customers.edit");
  const [products, product] = await Promise.all([
    edit ? db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 }) : [],
    dv.productId ? db.product.findUnique({ where: { id: dv.productId }, select: { id: true, name: true, recipe: { select: { id: true, active: true } } } }) : null,
  ]);
  const wd = warrantyDays(dv.warrantyEnd);
  const addr = dv.customer.addresses.find((a) => a.id === dv.addressId) ?? null;
  const today = dayStart();
  const dueSoon = (x: Date | null) => (x ? Math.floor((+x - +today) / 86400000) : null);
  const repairs = dv.workOrders.filter((w) => w.requestType === "ARIZA" || w.faultText);
  return (
    <>
      <PageHead title={<>{dv.label} <span className="muted">{DEVICE_KIND[dv.kind] ?? dv.kind}</span></>}
        sub={<><Link href={`/musteriler/${dv.customer.id}#cihazlar`}>{dv.customer.name}</Link>{dv.serialNo ? ` · seri no ${dv.serialNo}` : ""}{FEATURES.cihazGaranti && wd != null ? <> · <Badge kind={wd >= 0 ? "COMPLETED" : undefined}>{wd >= 0 ? `Garantide, ${wd} gün kaldı` : `Garanti ${d(dv.warrantyEnd)} tarihinde bitti`}</Badge></> : null}{!dv.active ? <> · <Badge>Pasif</Badge></> : null}</>}>
        <Link className="btn" href={`/musteriler/${dv.customer.id}#cihazlar`}>Müşteri</Link>
        {can(u, "workorders.create") ? <Link className="btn primary" href={`/is-emirleri/yeni?customerId=${dv.customer.id}&cihaz=${dv.id}&tur=ARIZA`}>Arıza kaydı aç</Link> : null}
        {can(u, "workorders.create") ? <Link className="btn" href={`/is-emirleri/yeni?customerId=${dv.customer.id}&cihaz=${dv.id}&tur=BAKIM`}>Bakım servisi aç</Link> : null}
      </PageHead>

      <div className="grid g2">
        <Card title="Cihaz bilgileri">
          {edit ? (
            <KeepForm action={updateCustomerDevice} className="form-grid">
              <input type="hidden" name="id" value={dv.id} />
              <F label="Cihaz adı *"><input name="label" required defaultValue={dv.label} /></F>
              <F label="Tür"><select name="kind" defaultValue={dv.kind}>{Object.entries(DEVICE_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
              <F label="Marka"><input name="brand" defaultValue={dv.brand ?? ""} /></F>
              <F label="Model"><input name="model" defaultValue={dv.model ?? ""} /></F>
              <F label="Seri numarası"><input name="serialNo" defaultValue={dv.serialNo ?? ""} /></F>
              <F label="Kapasite"><input name="capacity" defaultValue={dv.capacity ?? ""} placeholder="Ör. 400 GPD, 5 aşamalı" /></F>
              <F label="Kurulum tarihi"><input type="date" name="installedAt" defaultValue={isoDate(dv.installedAt)} /></F>
              <F label="Devreye alma"><input type="date" name="commissionedAt" defaultValue={isoDate(dv.commissionedAt)} /></F>
              {FEATURES.cihazGaranti ? <>
              <F label="Garanti başlangıcı"><input type="date" name="warrantyStart" defaultValue={isoDate(dv.warrantyStart)} /></F>
              <F label="Garanti bitişi"><input type="date" name="warrantyEnd" defaultValue={isoDate(dv.warrantyEnd)} /></F>
              <F label="ya da garanti süresi (ay)"><input type="number" name="warrantyMonths" list="dl-garanti" min={1} max={240} placeholder="Bitiş boşsa hesaplanır" /><datalist id="dl-garanti"><option value="12">1 yıl</option><option value="24">2 yıl</option><option value="36">3 yıl</option></datalist></F>
              </> : null}
              <F label="Genel bakım periyodu (ay)"><input type="number" name="maintenanceMonths" min={1} max={120} defaultValue={dv.maintenanceMonths ?? ""} placeholder="Boşsa hizmetin periyodu" /></F>
              <F label="Kurulu olduğu adres" wide>
                <select name="addressId" defaultValue={dv.addressId ?? ""}><option value="">Belirtilmedi</option>{dv.customer.addresses.map((a) => <option key={a.id} value={a.id}>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"} · {addressLine(a)}</option>)}</select>
              </F>
              <F label="Teknik özellikler" wide><textarea name="specs" defaultValue={dv.specs ?? ""} /></F>
              <F label="Not" wide><textarea name="note" defaultValue={dv.note ?? ""} /></F>
              <label className="chk wide"><input type="checkbox" name="active" defaultChecked={dv.active} /> Kullanımda (pasif cihaz yeni servislerde listelenmez)</label>
              <div className="wide inline"><Submit className="primary">Kaydet</Submit></div>
            </KeepForm>
          ) : (
            <div className="kv">
              <div>Marka / model</div><div>{[dv.brand, dv.model].filter(Boolean).join(" ") || "—"}</div>
              <div>Kapasite</div><div>{dv.capacity ?? "—"}</div>
              <div>Kurulum</div><div>{d(dv.installedAt)}</div>
              {FEATURES.cihazGaranti ? <><div>Garanti</div><div>{d(dv.warrantyStart)} – {d(dv.warrantyEnd)}</div></> : null}
              <div>Adres</div><div>{addr ? addressLine(addr) : "—"}</div>
              <div>Teknik özellikler</div><div>{dv.specs ?? "—"}</div>
            </div>
          )}
          {product ? <p className="small muted" style={{ marginTop: 8 }}>Katalog ürünü: {product.name}</p> : null}
          {dv.saleId ? <p className="small muted">Satıştan eklendi.</p> : null}
        </Card>

        <Card title="Filtreler ve değişen parçalar" right={<span className="small muted">Bu ürünler bir serviste kullanılınca son değişim kendiliğinden güncellenir</span>}>
          {dv.components.length === 0 ? <Empty>Parça tanımlı değil.</Empty> : (
            <Table head={["Parça", "Periyot", "Son değişim", "Sonraki", ""]}>
              {dv.components.map((c) => {
                const left = dueSoon(c.nextDueAt);
                return (
                  <tr key={c.id} style={{ opacity: c.active ? 1 : 0.55 }}>
                    <td>{c.name}{!c.active ? " (pasif)" : ""}</td>
                    <td>{c.periodMonths ? `${c.periodMonths} ay` : "—"}</td>
                    <td>{d(c.lastChangedAt)}{c.lastWorkOrderId ? <> · <Link href={`/is-emirleri/${c.lastWorkOrderId}`}>servis</Link></> : null}</td>
                    <td>{c.nextDueAt ? <>{d(c.nextDueAt)} {left != null && c.active ? <Badge kind={left < 0 ? "CANCELLED" : left <= 30 ? "POSTPONED" : undefined}>{left < 0 ? `${-left} gün geçti` : `${left} gün`}</Badge> : null}</> : "—"}</td>
                    <td>
                      {edit ? (
                        <details><summary className="btn sm">Düzenle</summary>
                          <KeepForm action={updateDeviceComponent} className="form-grid" style={{ marginTop: 6 }}>
                            <input type="hidden" name="id" value={c.id} />
                            <F label="Ad"><input name="name" defaultValue={c.name} /></F>
                            <F label="Periyot (ay)"><input type="number" name="periodMonths" min={1} max={120} defaultValue={c.periodMonths ?? ""} /></F>
                            <F label="Son değişim"><input type="date" name="lastChangedAt" defaultValue={isoDate(c.lastChangedAt)} /></F>
                            <F label="Sonraki (boşsa hesaplanır)"><input type="date" name="nextDueAt" /></F>
                            <label className="chk"><input type="checkbox" name="active" defaultChecked={c.active} /> Kullanımda</label>
                            <div className="inline"><Submit className="sm">Kaydet</Submit></div>
                          </KeepForm>
                          <div className="inline" style={{ marginTop: 6 }}>
                            <KeepForm action={markComponentChanged}><input type="hidden" name="id" value={c.id} /><Submit className="sm">Bugün değiştirildi</Submit></KeepForm>
                            <KeepForm action={deleteDeviceComponent}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm={`${c.name} silinsin mi?`}>Sil</Submit></KeepForm>
                          </div>
                        </details>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </Table>
          )}
          {edit ? (
            <>
              <KeepForm action={addDeviceComponent} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="deviceId" value={dv.id} />
                <F label="Stok ürünü (önerilir)"><span className="finder-row"><select name="productId" defaultValue=""><option value="">Seçin (ya da yanda ad yazın)</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.code ? ` (${p.code})` : ""}</option>)}</select><UrunBulSelect name="productId" /></span></F>
                <F label="Ya da parça adı"><input name="name" placeholder="Ör. 1. aşama sediment filtre" /></F>
                <F label="Değişim periyodu (ay)"><input type="number" name="periodMonths" min={1} max={120} placeholder="Boşsa stok kartından" /></F>
                <F label="Son değişim"><input type="date" name="lastChangedAt" defaultValue={isoDate(dv.installedAt)} /></F>
                <div className="wide"><Submit>Parça ekle</Submit></div>
              </KeepForm>
              {product?.recipe?.active ? <KeepForm action={addComponentsFromProduct} style={{ marginTop: 6 }}><input type="hidden" name="deviceId" value={dv.id} /><Submit className="sm">Ürün reçetesindeki parçaları ekle</Submit></KeepForm> : null}
            </>
          ) : null}
        </Card>
      </div>

      <div className="grid g2">
        <Card title={`Servis ve arıza geçmişi (${dv.workOrders.length})`}>
          {dv.workOrders.length === 0 ? <Empty>Bu cihaza servis açılmamış.</Empty> : (
            <Table head={["Servis", "Tür", "Tarih", "Arıza / tespit", "Durum"]}>
              {dv.workOrders.map((w) => (
                <tr key={w.id}>
                  <td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link> {w.service.name}</td>
                  <td>{REQUEST_TYPE[w.requestType] ?? w.requestType}{FEATURES.cihazGaranti && w.underWarranty ? " · garantili" : ""}</td>
                  <td>{d(w.doneAt ?? w.createdAt)}</td>
                  <td className="small">{[w.faultText, w.diagnosis].filter(Boolean).join(" → ") || w.description || "—"}</td>
                  <td><WoBadge status={w.status} /></td>
                </tr>
              ))}
            </Table>
          )}
          {repairs.length ? <p className="small muted" style={{ marginTop: 6 }}>{repairs.length} arıza kaydı.</p> : null}
        </Card>
        <div>
          <Card title="Periyodik servis bakım">
            {dv.reminders.length === 0 ? <Empty>Açık hatırlatma yok.</Empty> : dv.reminders.map((r) => (
              <div key={r.id} className="small">{d(r.dueDate)} · {r.note ?? "Periyodik bakım"} · <Link href="/periyodik-bakim">Periyodik servis bakım</Link></div>
            ))}
          </Card>
          <Card title="Bakım sözleşmeleri">
            {dv.contracts.length === 0 ? <Empty>Sözleşme yok.</Empty> : dv.contracts.map(({ contract: k }) => (
              <div key={k.id} className="small">
                {can(u, "maintenance.manage") ? <Link href={`/periyodik-bakim/sozlesmeler/${k.id}`}>{k.contractNo}</Link> : k.contractNo}{k.title ? ` · ${k.title}` : ""} · <Badge kind={CONTRACT_BADGE[k.status] || undefined}>{CONTRACT_STATUS[k.status] ?? k.status}</Badge>{k.nextDueAt ? ` · sonraki bakım ${d(k.nextDueAt)}` : ""}{k.endDate ? ` · bitiş ${d(k.endDate)}` : ""}
              </div>
            ))}
            {can(u, "maintenance.manage") ? <Link className="btn sm" style={{ marginTop: 8 }} href={`/periyodik-bakim/sozlesmeler/yeni?customerId=${dv.customer.id}&cihaz=${dv.id}`}>Sözleşme yap</Link> : null}
          </Card>
        </div>
      </div>

      <Attachments type="CustomerDevice" id={dv.id} user={u} title={FEATURES.cihazGaranti ? "Teknik dokümanlar, garanti belgeleri ve görseller" : "Teknik dokümanlar ve görseller"} />

      {can(u, "customers.deleteSub") ? (
        <details className="card">
          <summary><b>Cihazı sil</b></summary>
          <p className="small">Cihaz silinirse servisler cihazsız kalır; parçaları ve sözleşme bağlantısı silinir. Kullanılmayan cihazı silmek yerine pasif yapabilirsiniz.</p>
          <KeepForm action={deleteCustomerDevice}><input type="hidden" name="id" value={dv.id} /><Submit className="danger" confirm="Cihaz kalıcı olarak silinsin mi?">Cihazı sil</Submit></KeepForm>
        </details>
      ) : null}
    </>
  );
}
