import Link from "next/link";
import { mailboxOptions } from "@/lib/einvoice/mailbox";
import { einvStatusTr } from "@/lib/einvoice/statusText";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { money, n, qty, isoDate, showPhone } from "@/lib/format";
import { WAYBILL_TYPE, WAYBILL_STATUS, WAYBILL_BADGE, DELIVERY_METHOD, INVOICE_STATE, INVOICE_TARGET, partyLabel, waybillInvoiceState, wbLineLeft, waybillInclude, type WaybillType } from "@/lib/waybill";
import { updateWaybillShipping, deliverWaybill, addWaybillPhoto, deleteWaybillPhoto, cancelWaybill, sendEDespatch, resendEDespatch, refreshDespatchStatus, logWaybillWhatsApp } from "@/app/actions/waybills";
import { despatchState, despatchCheck, DESPATCH_STATUS } from "@/lib/einvoice/despatchManager";
import { PROVIDER_LABEL } from "@/lib/einvoice/manager";
import { companyInfo } from "@/lib/quoteData";
import { ShippingFields } from "../shipping-fields";
import { KeepForm } from "@/components/keep-form";

export default async function Irsaliye({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("waybills.manage");
  const { id } = await params;
  const w = await db.waybill.findUnique({ where: { id }, include: { ...waybillInclude, vehicle: { select: { plate: true, name: true } } } });
  if (!w) notFound();
  const t = w.type as WaybillType;
  const target = INVOICE_TARGET[t];
  const st = waybillInvoiceState(w);
  const [invLines, vehicles, co, moves] = await Promise.all([
    db.invoiceLine.findMany({ where: { source: { in: w.lines.map((l) => `WB:${l.id}`) } }, select: { invoice: { select: { id: true, invoiceNo: true, docNo: true, status: true, direction: true } } } }),
    db.vehicle.findMany({ where: { OR: [{ isActive: true }, { id: w.vehicleId ?? "" }] }, orderBy: { plate: "asc" }, select: { id: true, plate: true, name: true, driverName: true } }),
    companyInfo(),
    db.stockMovement.count({ where: { refType: "Waybill", refId: w.id } }),
  ]);
  const invs = [...new Map(invLines.map((x) => [x.invoice.id, x.invoice])).values()];
  const live = !w.cancelledAt;
  const canInvoice = live && !!target && w.lines.some((l) => wbLineLeft(l) > 0) && can(me, "invoice.draft", "invoice.issue", "purchase.manage");
  // [2026-12-29] alıcının birden çok e-İrsaliye posta kutusu: gönderimde seçilir, cari için hatırlanır
  const pk = w.customer ? await mailboxOptions("irsaliye", w.customer.taxNumber || w.customer.nationalId || "") : { list: [] as string[], picked: null as string | null };
  const eAllowed = can(me, "waybills.edespatch") && (t === "SATIS" || t === "ALIS_IADE") && !!w.customerId;
  const dst = eAllowed ? await despatchState() : null;
  // Gönderilmemişse eksikleri baştan göster (göndermeden önce düzeltilsin)
  const eProblems = live && dst?.enabled && (!w.einvStatus || w.einvStatus === "RED" || (w.einvStatus === "DENEME" && dst.mode === "AKTIF")) ? await despatchCheck(w) : [];
  const total = w.lines.reduce((a, l) => a + n(l.quantity) * n(l.unitPrice) * (1 - n(l.discountPct) / 100), 0);
  const invHref = target ? (target.side === "sales" ? `/fatura/yeni?irsaliye=${w.id}` : `/fatura/alis/yeni?irsaliye=${w.id}&tur=${target.type}`) : "";
  const wa = w.customer ? `Merhaba ${w.customer.name}, ${co.name} olarak ${w.docNo} numaralı irsaliyeyle malınız ${w.deliveryMethod === "KARGO" && w.cargoCompany ? `${w.cargoCompany} ile ` : ""}yola çıktı.${w.cargoTrackNo ? ` Takip no: ${w.cargoTrackNo}.` : ""}${w.plate ? ` Araç: ${w.plate}${w.driverName ? `, sürücü ${w.driverName}` : ""}.` : ""}` : "";
  return (
    <>
      <PageHead title={`${WAYBILL_TYPE[t] ?? t} ${w.docNo}`} sub={<>{w.customer ? <><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link> · </> : null}<span className={`badge ${WAYBILL_BADGE[w.status] ?? ""}`}>{WAYBILL_STATUS[w.status] ?? w.status}</span>{target && live ? <> · {INVOICE_STATE[st]}</> : null}</>}>
        <Link className="btn" href="/irsaliye">İrsaliyeler</Link>
        <a className="btn" href={`/irsaliye-pdf/${w.id}/indir`}>PDF indir</a>
        {canInvoice ? <Link className="btn primary" href={invHref}>Fatura oluştur</Link> : null}
      </PageHead>
      {w.cancelledAt ? <div className="flash err">İptal edildi ({w.cancelledAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}): {w.cancelReason}. Stok hareketi geri alındı.</div> : null}
      <Card>
        <div className="kv">
          <span>İrsaliye tarihi</span><b>{w.date.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</b>
          {w.customer ? <><span>{partyLabel(t)}</span><b>{w.customer.name}{w.customer.phone ? ` · ${showPhone(w.customer.phone)}` : ""}</b></> : null}
          <span>{t === "TRANSFER" ? "Çıkış deposu" : t === "ALIS" || t === "SATIS_IADE" ? "Giriş deposu" : "Çıkış deposu"}</span><b>{w.warehouse.name}</b>
          {w.toWarehouse ? <><span>Giriş deposu</span><b>{w.toWarehouse.name}</b></> : null}
          {w.salesOrder ? <><span>Sipariş</span><b><Link href={`/siparisler/${w.salesOrder.id}`}>{w.salesOrder.docNo}</Link></b></> : null}
          {w.project ? <><span>Proje</span><b><Link href={`/projeler/${w.project.id}`}>{w.project.name}</Link> (stok projede düştü)</b></> : null}
          {w.supplierDocNo ? <><span>Tedarikçi irsaliye no</span><b>{w.supplierDocNo}</b></> : null}
          <span>Teslimat</span><b>{[w.deliveryMethod ? DELIVERY_METHOD[w.deliveryMethod] : null, w.shipDate ? `sevk ${w.shipDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : null].filter(Boolean).join(" · ") || "—"}</b>
          {w.plate || w.driverName ? <><span>Araç / sürücü</span><b>{[w.plate, w.trailerPlate ? `dorse ${w.trailerPlate}` : null, w.vehicle?.name, w.driverName, showPhone(w.driverPhone)].filter(Boolean).join(" · ")}</b></> : null}
          {w.cargoCompany || w.cargoTrackNo ? <><span>Kargo</span><b>{[w.cargoCompany, w.cargoTrackNo ? `takip no ${w.cargoTrackNo}` : null].filter(Boolean).join(" · ")}</b></> : null}
          {w.shipAddress ? <><span>Sevk adresi</span><b>{w.shipAddress}</b></> : null}
          {w.deliveredAt ? <><span>Teslim</span><b>{w.deliveredAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} · {w.receivedBy}{w.receivedNote ? ` · ${w.receivedNote}` : ""}</b></> : null}
          {w.einvStatus ? <><span>e-İrsaliye</span><b>{w.einvNo ?? "numara bekleniyor"} · {DESPATCH_STATUS[w.einvStatus] ?? w.einvStatus}{w.einvEnv === "TEST" && w.einvStatus !== "DENEME" ? " (test ortamı)" : ""}</b></> : null}
          {invs.length ? <><span>Faturalar</span><b>{invs.map((i) => <Link key={i.id} href={i.direction === "GELEN" ? `/fatura/alis/${i.id}` : `/fatura/${i.id}`} style={{ marginRight: 6 }}>{i.invoiceNo ?? i.docNo ?? "taslak"}{i.status === "DRAFT" ? " (taslak)" : i.status === "CANCELLED" ? " (iptal)" : ""}</Link>)}</b></> : null}
          {w.note ? <><span>Not</span><b>{w.note}</b></> : null}
        </div>
      </Card>
      <Card title="Satırlar">
        <Table head={["Ürün", "Miktar", "Faturalanan", t === "TRANSFER" ? "" : "Birim fiyat (KDV hariç)", "Seri / lot"].filter(Boolean)}>
          {w.lines.map((l) => (
            <tr key={l.id}>
              <td>{l.productId ? <Link href={`/urunler?id=${l.productId}`}>{l.name}</Link> : l.name}</td>
              <td className="r">{qty(n(l.quantity))} {l.unit ?? ""}</td>
              <td className="r">{target && !l.projectItemId ? qty(n(l.invoicedQty)) : "—"}</td>
              {t === "TRANSFER" ? null : <td className="r">{money(n(l.unitPrice), w.currency)}{n(l.discountPct) ? ` (−%${n(l.discountPct)})` : ""}</td>}
              <td className="small">{l.serials ?? "—"}</td>
            </tr>
          ))}
        </Table>
        {t !== "TRANSFER" ? <p className="r"><b>Ara toplam (KDV hariç): {money(total, w.currency)}</b></p> : null}
        <p className="small muted">{moves ? `Bu irsaliye ${moves} stok hareketi yazdı.` : "Bu irsaliye stoğa dokunmadı."}</p>
      </Card>
      <div className="quote-view">
        <div>
          {live ? (
            <Card title={w.status === "TESLIM" ? "Teslim kaydı" : "Teslim edildi olarak işaretle"}>
              {w.status === "TESLIM" ? (
                <KeepForm action={deliverWaybill}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="undo" value="1" /><Submit confirm="Teslim kaydı geri alınsın mı?">Teslim kaydını geri al</Submit></KeepForm>
              ) : (
                <KeepForm action={deliverWaybill} className="form-grid">
                  <input type="hidden" name="id" value={w.id} />
                  <F label="Teslim tarihi"><input type="date" name="deliveredAt" required defaultValue={isoDate(new Date())} /></F>
                  <F label="Teslim alan"><input name="receivedBy" required maxLength={120} /></F>
                  <F label="Not" wide><input name="receivedNote" maxLength={500} /></F>
                  <F label="İmzalı irsaliye fotoğrafı (isteğe bağlı)" wide><input type="file" name="photo" accept="image/*,application/pdf" capture="environment" /></F>
                  <div className="wide"><Submit>Teslimi kaydet</Submit></div>
                </KeepForm>
              )}
            </Card>
          ) : null}
          <Card title="Belgeler ve fotoğraflar">
            {w.photos.length ? (
              <div className="inline" style={{ flexWrap: "wrap", gap: 8 }}>
                {w.photos.map((p) => (
                  <div key={p.id} className="small">
                    {p.url.toLowerCase().endsWith(".pdf") ? <a href={p.url} target="_blank" rel="noreferrer">PDF</a> : <a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt={p.note ?? "Belge"} style={{ width: 110, height: 110, objectFit: "cover", borderRadius: 6 }} /></a>}
                    <div>{p.note ?? ""}</div>
                    <KeepForm action={deleteWaybillPhoto}><input type="hidden" name="id" value={p.id} /><Submit className="sm" confirm="Belge silinsin mi?">Sil</Submit></KeepForm>
                  </div>
                ))}
              </div>
            ) : <p className="muted small">Henüz belge yok.</p>}
            <KeepForm action={addWaybillPhoto} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={w.id} />
              <input type="file" name="photo" accept="image/*,application/pdf" required />
              <input name="note" placeholder="Açıklama" maxLength={200} />
              <Submit>Ekle</Submit>
            </KeepForm>
          </Card>
          {live && w.customer && t === "SATIS" ? (
            <Card title="WhatsApp ile bildir">
              <DocWhatsApp phone={w.customer.phone} text={wa} log={logWaybillWhatsApp.bind(null, w.id)} />
            </Card>
          ) : null}
        </div>
        <div>
          {live && w.einvStatus === "GONDERILDI" ? <Card title="Sevk bilgisi"><p className="small muted">e-İrsaliye olarak gönderildi; sevk bilgisi resmi belgede değişmez.</p></Card> : null}
          {live && w.einvStatus !== "GONDERILDI" ? (
            <Card title="Sevk bilgisi">
              <KeepForm action={updateWaybillShipping}>
                <input type="hidden" name="id" value={w.id} />
                <ShippingFields vehicles={vehicles} w={w} supplierDoc={t === "ALIS" || t === "ALIS_IADE"} />
                <div className="row-actions"><Submit>Kaydet</Submit></div>
              </KeepForm>
            </Card>
          ) : null}
          {eAllowed && dst && (dst.enabled || w.einvStatus) ? (
            <Card title="e-İrsaliye">
              {w.einvStatus ? (
                <div className="kv small">
                  <span>Durum</span><b>{DESPATCH_STATUS[w.einvStatus] ?? w.einvStatus}</b>
                  {w.einvNo ? <><span>e-İrsaliye no</span><b>{w.einvNo}</b></> : null}
                  {w.einvUuid ? <><span>ETTN</span><b style={{ wordBreak: "break-all" }}>{w.einvUuid}</b></> : null}
                  {w.einvProvider ? <><span>Entegratör</span><b>{PROVIDER_LABEL[w.einvProvider] ?? w.einvProvider}{w.einvEnv === "TEST" && w.einvProvider !== "SIMULASYON" ? " (test ortamı)" : ""}</b></> : null}
                  {w.einvAlias ? <><span>Alıcı posta kutusu</span><b style={{ wordBreak: "break-all" }}>{w.einvAlias}</b></> : null}
                  {w.einvSentAt ? <><span>Düzenleme</span><b>{w.einvSentAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</b></> : null}
                  {w.einvGibStatus ? <><span>GİB / alıcı durumu</span><b>{einvStatusTr(w.einvGibStatus)}</b></> : null}
                  {w.einvError ? <><span>Hata</span><b className="err">{w.einvError}</b></> : null}
                </div>
              ) : <p className="small muted">{dst.mode === "AKTIF" ? `Gönderince ${PROVIDER_LABEL[dst.provider]}${dst.env === "TEST" ? " test ortamına" : "'ya"} gider; alıcı e-İrsaliye kullanıcısı değilse belge GİB'e gider, malla birlikte kâğıt çıktısı verilir.` : "Kesim deneme modunda: Sonka'da deneme kaydı oluşur, entegratöre gitmez (resmi değil)."}</p>}
              {eProblems.length ? <ul className="small err">{eProblems.map((p) => <li key={p}>{p}</li>)}</ul> : null}
              <div className="inline" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                <a className="btn sm" href={`/irsaliye-pdf/${w.id}/indir?goster`} target="_blank" rel="noreferrer">Önizleme</a>
                <a className="btn sm" href={`/irsaliye-pdf/${w.id}/e-irsaliye?tur=ubl`}>UBL (kontrol)</a>
                {w.einvStatus === "GONDERILDI" ? <><a className="btn sm" href={`/irsaliye-pdf/${w.id}/e-irsaliye?tur=pdf`}>Resmi PDF</a><a className="btn sm" href={`/irsaliye-pdf/${w.id}/e-irsaliye?tur=xml`}>Resmi XML</a></> : null}
              </div>
              {live && dst.enabled && !eProblems.length && (!w.einvStatus || w.einvStatus === "RED" || (w.einvStatus === "DENEME" && dst.mode === "AKTIF")) ? (
                <KeepForm action={sendEDespatch} className="inline" style={{ marginTop: 8, flexWrap: "wrap" }}>
                  <input type="hidden" name="id" value={w.id} />
                  {dst.mode !== "AKTIF" ? null : pk.list.length > 1 ? (
                    <select name="alias" defaultValue={pk.picked ?? ""} required style={{ minWidth: 240 }} aria-label="Alıcının posta kutusu">
                      {pk.picked ? null : <option value="" disabled>Posta kutusu seçin ({pk.list.length} kutu var)</option>}
                      {pk.list.map((a) => <option key={a} value={a}>{a.replace(/^urn:mail:/i, "")}</option>)}
                    </select>
                  ) : <input name="alias" placeholder="Alıcı posta kutusu (boşsa sorulur)" maxLength={200} style={{ minWidth: 240 }} />}
                  <Submit className="primary" confirm={dst.mode === "AKTIF" ? `e-İrsaliye ${PROVIDER_LABEL[dst.provider]}${dst.env === "TEST" ? " test ortamına" : " üzerinden GİB'e"} gönderilsin mi? Gönderilen e-İrsaliye geri alınamaz.` : "e-İrsaliye deneme kaydı oluşturulsun mu?"}>{dst.mode === "AKTIF" ? "e-İrsaliye gönder" : "e-İrsaliye (deneme)"}</Submit>
                </KeepForm>
              ) : null}
              {live && w.einvStatus === "HATA" ? (
                <KeepForm action={resendEDespatch} style={{ marginTop: 8 }}><input type="hidden" name="id" value={w.id} /><Submit className="primary" confirm="Aynı ETTN ile yeniden gönderilsin mi?">Yeniden gönder</Submit></KeepForm>
              ) : null}
              {live && w.einvProvider && w.einvProvider !== "SIMULASYON" && w.einvStatus !== "RED" ? (
                <KeepForm action={refreshDespatchStatus} style={{ marginTop: 8 }}><input type="hidden" name="id" value={w.id} /><Submit>Durum sor</Submit></KeepForm>
              ) : null}
            </Card>
          ) : null}
          {live && can(me, "waybills.cancel") ? (
            <Card title="İrsaliyeyi iptal et">
              <KeepForm action={cancelWaybill} className="inline">
                <input type="hidden" name="id" value={w.id} />
                <input name="reason" placeholder="İptal nedeni" required maxLength={300} style={{ minWidth: 220 }} />
                <Submit className="danger" confirm="İrsaliye iptal edilsin mi? Stok hareketi geri alınır.">İptal et</Submit>
              </KeepForm>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
