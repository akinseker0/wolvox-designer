// [WOLVOX] Atölye servisi: servis kabulü (SERVIS GELIS_*, MUSTERI_ARIZA, EK_PARCALAR, GARANTI_DURUMU), müşteriye teslim (TESLIM_*)
// ve dış servis (SERVIS_DISSRV). Servis sayfasının bir bölümü; kayıt yoksa kapalı gelir, saha işlerini kalabalıklaştırmaz.
import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { can, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, n, tl } from "@/lib/format";
import { Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { CariBulSelect } from "@/components/finder";
import { saveServiceIntake, deliverWorkOrder, saveExternal, deleteExternal } from "@/app/actions/service";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type Wo = {
  id: string; status: string; customerId: string;
  receivedAt: Date | null; receivedFrom: string | null; faultText: string | null; accessories: string | null; underWarranty: boolean;
  deliveredAt: Date | null; deliveredTo: string | null;
  receivedBy: { name: string } | null; deliveredBy: { name: string } | null;
};

/** datetime-local için İstanbul saatiyle "YYYY-MM-DDTHH:MM" */
function local(v: Date | null | undefined) {
  if (!v) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(v).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export async function ServiceSection({ wo, u }: { wo: Wo; u: CurrentUser }) {
  const edit = can(u, "workorders.edit");
  const externals = await db.workOrderExternal.findMany({ where: { workOrderId: wo.id }, orderBy: { sentAt: "asc" }, include: { supplier: { select: { id: true, name: true } }, createdBy: { select: { name: true } } } });
  const used = !!(wo.receivedAt || wo.deliveredAt || wo.faultText || wo.accessories || wo.underWarranty || externals.length);
  if (!used && !edit) return null;
  const suppliers = edit ? await db.customer.findMany({ where: { deletedAt: null, isSupplier: true, id: { not: wo.customerId } }, orderBy: { name: "asc" }, select: { id: true, name: true }, take: 2000 }) : [];
  const away = externals.filter((x) => !x.returnedAt);
  const now = local(new Date());
  const SupplierSelect = ({ value }: { value?: string }) => (
    <label className="f">Dış servis firması
      <span className="finder-row">
        <select name="supplierId" required defaultValue={value ?? ""}><option value="" disabled>Seçin</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><CariBulSelect name="supplierId" tedarikci />
      </span>
    </label>
  );

  const body = (
    <>
      <div className="grid g2">
        <Card title={<>Servis kabulü {FEATURES.cihazGaranti && wo.underWarranty ? <Badge kind="DONE">Garantili</Badge> : null}</>}>
          <div className="kv">
            <div>Geliş</div><div>{wo.receivedAt ? `${dt(wo.receivedAt)}${wo.receivedBy ? ` · teslim alan ${wo.receivedBy.name}` : ""}` : "—"}</div>
            <div>Getiren</div><div>{wo.receivedFrom ?? "—"}</div>
            <div>Müşterinin bildirdiği arıza</div><div style={{ whiteSpace: "pre-wrap" }}>{wo.faultText ?? "—"}</div>
            <div>Ek parçalar</div><div style={{ whiteSpace: "pre-wrap" }}>{wo.accessories ?? "—"}</div>
            {FEATURES.cihazGaranti ? <><div>Garanti</div><div>{wo.underWarranty ? "Garanti kapsamında" : "Garanti dışı"}</div></> : null}
          </div>
          {edit ? (
            <details style={{ marginTop: 8 }}><summary className="small">{wo.receivedAt ? "Kabul bilgilerini düzelt" : "Cihazın gelişini kaydet"}</summary>
              {/* Kayıt değişince form yeniden kurulur: alanlar her zaman kayıttaki değerle dolu açılır (eski değer kalmaz). */}
              <KeepForm key={[wo.receivedAt?.getTime() ?? "", wo.receivedFrom ?? "", wo.faultText ?? "", wo.accessories ?? "", wo.underWarranty].join("|")} action={saveServiceIntake} className="form-grid" style={{ marginTop: 8 }}>
                <input type="hidden" name="workOrderId" value={wo.id} />
                <label className="f">Geliş tarihi ve saati<input type="datetime-local" name="receivedAt" defaultValue={local(wo.receivedAt) || now} /></label>
                <label className="f">Getiren kişi<input name="receivedFrom" defaultValue={wo.receivedFrom ?? ""} placeholder="Müşterinin kendisi ya da getiren" /></label>
                <label className="f wide">Müşterinin bildirdiği arıza<textarea name="faultText" defaultValue={wo.faultText ?? ""} /></label>
                <label className="f wide">Ek parçalar (cihazla gelenler)<input name="accessories" defaultValue={wo.accessories ?? ""} placeholder="Örn. adaptör, hortum, kutu" /></label>
                {FEATURES.cihazGaranti ? <label className="f wide"><span><input type="checkbox" name="underWarranty" defaultChecked={wo.underWarranty} /> Garanti kapsamında</span></label> : null}
                <div className="wide"><Submit className="primary">Kaydet</Submit></div>
              </KeepForm>
            </details>
          ) : null}
        </Card>

        <Card title="Müşteriye teslim">
          {wo.deliveredAt ? (
            <>
              <div className="kv">
                <div>Teslim</div><div>{dt(wo.deliveredAt)}{wo.deliveredBy ? ` · teslim eden ${wo.deliveredBy.name}` : ""}</div>
                <div>Teslim alan</div><div>{wo.deliveredTo ?? "—"}</div>
              </div>
              {edit ? <KeepForm action={deliverWorkOrder} style={{ marginTop: 8 }}><input type="hidden" name="workOrderId" value={wo.id} /><input type="hidden" name="undo" value="1" /><Submit className="sm" confirm="Teslim geri alınsın mı?">Teslimi geri al</Submit></KeepForm> : null}
            </>
          ) : away.length ? (
            <p className="small muted">Cihaz dış serviste ({away.map((x) => x.supplier.name).join(", ")}). Dönüşü kaydedince teslim edebilirsiniz.</p>
          ) : edit && wo.status !== "CANCELLED" ? (
            <KeepForm action={deliverWorkOrder} className="form-grid">
              <input type="hidden" name="workOrderId" value={wo.id} />
              <label className="f">Teslim tarihi ve saati<input type="datetime-local" name="deliveredAt" defaultValue={now} /></label>
              <label className="f">Teslim alan kişi<input name="deliveredTo" placeholder="Müşterinin kendisi ya da teslim alan" /></label>
              <div className="wide"><Submit className="primary" confirm="Cihaz müşteriye teslim edildi olarak kaydedilsin mi?">Teslim edildi</Submit></div>
            </KeepForm>
          ) : <p className="small muted">Teslim edilmedi.</p>}
        </Card>
      </div>

      <Card title={<>Dış servis {away.length ? <Badge kind="POSTPONED">Dış serviste</Badge> : null}</>}>
        {externals.length ? (
          <Table head={["Firma", "Gidiş", "Dönüş", "Ücreti", "Yansıtılan", "Fark", "Açıklama", ""]}>
            {externals.map((x) => {
              const fark = n(x.charge) - n(x.cost);
              return (
                <tr key={x.id}>
                  <td><Link href={`/musteriler/${x.supplier.id}/cari`}>{x.supplier.name}</Link></td>
                  <td>{d(x.sentAt)}{x.sentDocNo ? <div className="small muted">Evrak {x.sentDocNo}</div> : null}</td>
                  <td>{x.returnedAt ? <>{d(x.returnedAt)}{x.returnedDocNo ? <div className="small muted">Evrak {x.returnedDocNo}</div> : null}</> : <Badge kind="POSTPONED">Dönmedi</Badge>}</td>
                  <td className="r">{tl(x.cost)}</td><td className="r">{tl(x.charge)}</td>
                  <td className="r" style={{ color: fark < 0 ? "var(--bad)" : undefined }}>{tl(fark)}</td>
                  <td className="small">{x.note}<div className="muted">{x.createdBy.name}</div></td>
                  <td>
                    {edit ? (
                      <details><summary className="small">{x.returnedAt ? "Düzelt" : "Dönüşü kaydet"}</summary>
                        <KeepForm action={saveExternal} className="form-grid" style={{ marginTop: 6, minWidth: 420 }}>
                          <input type="hidden" name="id" value={x.id} /><input type="hidden" name="workOrderId" value={wo.id} />
                          <SupplierSelect value={x.supplier.id} />
                          <label className="f">Gidiş tarihi<input type="datetime-local" name="sentAt" defaultValue={local(x.sentAt)} required /></label>
                          <label className="f">Gidiş evrak no<input name="sentDocNo" defaultValue={x.sentDocNo ?? ""} /></label>
                          <label className="f">Dönüş tarihi<input type="datetime-local" name="returnedAt" defaultValue={local(x.returnedAt) || now} /></label>
                          <label className="f">Dönüş evrak no<input name="returnedDocNo" defaultValue={x.returnedDocNo ?? ""} /></label>
                          <label className="f">Ücreti (firmaya ödenecek)<NumInput kind="money" name="cost" defaultValue={n(x.cost) || ""} /></label>
                          <label className="f">Müşteriye yansıtılacak<NumInput kind="money" name="charge" defaultValue={n(x.charge) || ""} /></label>
                          <label className="f wide">Açıklama<input name="note" defaultValue={x.note ?? ""} /></label>
                          <div className="wide"><Submit className="primary">Kaydet</Submit></div>
                        </KeepForm>
                        <KeepForm action={deleteExternal} style={{ marginTop: 6 }}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm="Dış servis kaydı silinsin mi? Firmanın hesabındaki satır ve servise yansıtılan kalem de silinir.">Sil</Submit></KeepForm>
                      </details>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : <p className="small muted">Bu servis dış servise gönderilmedi.</p>}
        {edit && !wo.deliveredAt && wo.status !== "CANCELLED" ? (
          <details style={{ marginTop: 8 }}><summary><b>Dış servise gönder</b></summary>
            {suppliers.length ? (
              <KeepForm action={saveExternal} className="form-grid" style={{ marginTop: 8 }}>
                <input type="hidden" name="workOrderId" value={wo.id} />
                <SupplierSelect />
                <label className="f">Gidiş tarihi<input type="datetime-local" name="sentAt" defaultValue={now} required /></label>
                <label className="f">Gidiş evrak no<input name="sentDocNo" placeholder="İrsaliye / servis fişi no" /></label>
                <label className="f">Ücreti (biliniyorsa)<NumInput kind="money" name="cost" /></label>
                <label className="f">Müşteriye yansıtılacak<NumInput kind="money" name="charge" /></label>
                <label className="f wide">Açıklama<input name="note" placeholder="Örn. pompa motoru sargı" /></label>
                <div className="wide"><Submit className="primary">Dış servise gönder</Submit></div>
              </KeepForm>
            ) : <p className="small muted">Önce dış servis firmasını cari olarak ekleyin ve &quot;Tedarikçi&quot; işaretleyin.</p>}
          </details>
        ) : null}
        <p className="small muted" style={{ marginTop: 8 }}>Ücreti firmanın cari hesabına alacak olarak yazılır. Müşteriye yansıtılacak tutar bu servise &quot;Dış servis&quot; kalemi olarak eklenir.</p>
      </Card>
    </>
  );

  return used ? body : (
    <details className="card">
      <summary><b>Atölye servisi</b> · cihaz servise geldiyse kabul, dış servis ve teslim</summary>
      <div style={{ marginTop: 10 }}>{body}</div>
    </details>
  );
}
