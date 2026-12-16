import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { money, n, qty, isoDate, showPhone } from "@/lib/format";
import { WAYBILL_TYPE, WAYBILL_STATUS, WAYBILL_BADGE, DELIVERY_METHOD, INVOICE_STATE, INVOICE_TARGET, partyLabel, waybillInvoiceState, wbLineLeft, waybillInclude, type WaybillType } from "@/lib/waybill";
import { updateWaybillShipping, deliverWaybill, addWaybillPhoto, deleteWaybillPhoto, cancelWaybill, sendEDespatch, logWaybillWhatsApp } from "@/app/actions/waybills";
import { companyInfo } from "@/lib/quoteData";
import { ShippingFields } from "../shipping-fields";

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
  const outgoing = t === "SATIS" || t === "ALIS_IADE" || t === "TRANSFER";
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
      {w.cancelledAt ? <div className="flash err">İptal edildi ({w.cancelledAt.toLocaleDateString("tr-TR")}): {w.cancelReason}. Stok hareketi geri alındı.</div> : null}
      <Card>
        <div className="kv">
          <span>İrsaliye tarihi</span><b>{w.date.toLocaleDateString("tr-TR")}</b>
          {w.customer ? <><span>{partyLabel(t)}</span><b>{w.customer.name}{w.customer.phone ? ` · ${showPhone(w.customer.phone)}` : ""}</b></> : null}
          <span>{t === "TRANSFER" ? "Çıkış deposu" : t === "ALIS" || t === "SATIS_IADE" ? "Giriş deposu" : "Çıkış deposu"}</span><b>{w.warehouse.name}</b>
          {w.toWarehouse ? <><span>Giriş deposu</span><b>{w.toWarehouse.name}</b></> : null}
          {w.salesOrder ? <><span>Sipariş</span><b><Link href={`/siparisler/${w.salesOrder.id}`}>{w.salesOrder.docNo}</Link></b></> : null}
          {w.project ? <><span>Proje</span><b><Link href={`/projeler/${w.project.id}`}>{w.project.name}</Link> (stok projede düştü)</b></> : null}
          {w.supplierDocNo ? <><span>Tedarikçi irsaliye no</span><b>{w.supplierDocNo}</b></> : null}
          <span>Teslimat</span><b>{[w.deliveryMethod ? DELIVERY_METHOD[w.deliveryMethod] : null, w.shipDate ? `sevk ${w.shipDate.toLocaleDateString("tr-TR")}` : null].filter(Boolean).join(" · ") || "—"}</b>
          {w.plate || w.driverName ? <><span>Araç / sürücü</span><b>{[w.plate, w.trailerPlate ? `dorse ${w.trailerPlate}` : null, w.vehicle?.name, w.driverName, showPhone(w.driverPhone)].filter(Boolean).join(" · ")}</b></> : null}
          {w.cargoCompany || w.cargoTrackNo ? <><span>Kargo</span><b>{[w.cargoCompany, w.cargoTrackNo ? `takip no ${w.cargoTrackNo}` : null].filter(Boolean).join(" · ")}</b></> : null}
          {w.shipAddress ? <><span>Sevk adresi</span><b>{w.shipAddress}</b></> : null}
          {w.deliveredAt ? <><span>Teslim</span><b>{w.deliveredAt.toLocaleDateString("tr-TR")} · {w.receivedBy}{w.receivedNote ? ` · ${w.receivedNote}` : ""}</b></> : null}
          {w.einvStatus ? <><span>e-İrsaliye</span><b>{w.einvStatus === "DENEME" ? `Deneme kaydı ${w.einvNo} (resmi değil)` : `${w.einvStatus} ${w.einvNo ?? ""}`}</b></> : null}
          {invs.length ? <><span>Faturalar</span><b>{invs.map((i) => <Link key={i.id} href={i.direction === "GELEN" ? `/fatura/alis/${i.id}` : `/fatura/${i.id}`} style={{ marginRight: 6 }}>{i.invoiceNo ?? i.docNo ?? "taslak"}{i.status === "DRAFT" ? " (taslak)" : i.status === "CANCELLED" ? " (iptal)" : ""}</Link>)}</b></> : null}
          {w.note ? <><span>Not</span><b>{w.note}</b></> : null}
        </div>
      </Card>
      <Card title="Satırlar">
        <Table head={["Ürün", "Miktar", "Faturalanan", t === "TRANSFER" ? "" : "Birim fiyat (KDV hariç)", "Seri / lot"].filter(Boolean)}>
          {w.lines.map((l) => (
            <tr key={l.id}>
              <td>{l.productId ? <Link href={`/urunler/${l.productId}`}>{l.name}</Link> : l.name}</td>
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
                <form action={deliverWaybill}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="undo" value="1" /><Submit confirm="Teslim kaydı geri alınsın mı?">Teslim kaydını geri al</Submit></form>
              ) : (
                <form action={deliverWaybill} className="form-grid">
                  <input type="hidden" name="id" value={w.id} />
                  <F label="Teslim tarihi"><input type="date" name="deliveredAt" required defaultValue={isoDate(new Date())} /></F>
                  <F label="Teslim alan"><input name="receivedBy" required maxLength={120} /></F>
                  <F label="Not" wide><input name="receivedNote" maxLength={500} /></F>
                  <F label="İmzalı irsaliye fotoğrafı (isteğe bağlı)" wide><input type="file" name="photo" accept="image/*,application/pdf" capture="environment" /></F>
                  <div className="wide"><Submit>Teslimi kaydet</Submit></div>
                </form>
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
                    <form action={deleteWaybillPhoto}><input type="hidden" name="id" value={p.id} /><Submit className="sm" confirm="Belge silinsin mi?">Sil</Submit></form>
                  </div>
                ))}
              </div>
            ) : <p className="muted small">Henüz belge yok.</p>}
            <form action={addWaybillPhoto} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={w.id} />
              <input type="file" name="photo" accept="image/*,application/pdf" required />
              <input name="note" placeholder="Açıklama" maxLength={200} />
              <Submit>Ekle</Submit>
            </form>
          </Card>
          {live && w.customer && t === "SATIS" ? (
            <Card title="WhatsApp ile bildir">
              <DocWhatsApp phone={w.customer.phone} text={wa} log={logWaybillWhatsApp.bind(null, w.id)} />
            </Card>
          ) : null}
        </div>
        <div>
          {live ? (
            <Card title="Sevk bilgisi">
              <form action={updateWaybillShipping}>
                <input type="hidden" name="id" value={w.id} />
                <ShippingFields vehicles={vehicles} w={w} supplierDoc={t === "ALIS" || t === "ALIS_IADE"} />
                <div className="row-actions"><Submit>Kaydet</Submit></div>
              </form>
            </Card>
          ) : null}
          {live && outgoing && t !== "TRANSFER" && !w.einvStatus ? (
            <Card title="e-İrsaliye">
              <p className="small muted">Canlı gönderim için entegratör hesabı gerekir; şimdilik deneme kaydı oluşturur.</p>
              <form action={sendEDespatch}><input type="hidden" name="id" value={w.id} /><Submit confirm="e-İrsaliye deneme kaydı oluşturulsun mu?">e-İrsaliye (deneme)</Submit></form>
            </Card>
          ) : null}
          {live && can(me, "waybills.cancel") ? (
            <Card title="İrsaliyeyi iptal et">
              <form action={cancelWaybill} className="inline">
                <input type="hidden" name="id" value={w.id} />
                <input name="reason" placeholder="İptal nedeni" required maxLength={300} style={{ minWidth: 220 }} />
                <Submit className="danger" confirm="İrsaliye iptal edilsin mi? Stok hareketi geri alınır.">İptal et</Submit>
              </form>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
