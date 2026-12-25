import Link from "next/link";
import { InstallmentSelect } from "@/components/installments";
import { UrunBulSelect } from "@/components/finder";
import { RefundForm, refundLeft } from "@/components/refund-form";
import { notFound } from "next/navigation";
import { requireUser, can } from "@/lib/auth";
import { payBanks } from "@/lib/bank";
import { db } from "@/lib/db";
import { issuedInvoiceFor } from "@/lib/invoice";
import { d, dt, hhmm, isoDate, n, qty, showPhone, tl } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { canSee, isOwnOpen, OPEN, technicians, sellers } from "@/lib/wo";
import { PageHead, Card, Table, WoBadge, Empty, Badge, PAY_METHOD, PHOTO_TYPE, INVOICE_FLAG } from "@/components/ui";
import { GpsFields, Submit, BackToWoList, SelectSearch, AddRowButton, CopyButton } from "@/components/client";
import { isDone, ratingFor } from "@/lib/rating";
import { RevokeDocLinks } from "@/components/revoke-links";
import { addressLine } from "@/components/address";
import { MapView, type MapPoint } from "@/components/map";
import { PbxCall } from "@/components/pbxCall";
import { ServiceSection } from "./servis";
import { addCustomerNote } from "@/app/actions/customers";
import { CustomerNoteRow } from "@/components/customer-note";
import { createPaymentLink } from "@/app/actions/pay";
import { enabledProviders } from "@/lib/pay/core";
import {
  addWorkOrderItem, assignCollector, assignWorkOrder, collectReceivable, completeWorkOrder, deleteWorkOrder, deleteWorkOrderPhoto, markPartnerCollected,
  markWorkDone, removeWorkOrderFees, removeWorkOrderItem, reopenWorkOrder, returnWorkOrderToCenter, saveWorkOrderLocation, setInvoiceRequired,
  setPaymentPromise, setWorkOrderStatus, updateWorkOrderFees, updateWorkOrderItem, uploadWorkOrderPhoto,
  startWork, saveDiagnosis, saveSignature, clearSignature, setItemWarranty, logWorkOrderWhatsApp, setWorkOrderPriority } from "@/app/actions/workorders";
import { COST_TYPE, REQUEST_TYPE, costTotals, isAcil, warrantyDays } from "@/lib/service-core";
import { SignaturePad } from "@/components/signature-pad";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { docShareToken, SEND_STATUS } from "@/lib/docSend";
import { appBaseUrl } from "@/lib/pay/core";
import { activeServiceXslt } from "@/lib/serviceDocData";
import { BankPick } from "@/components/bank-pick";
import { jsonHas } from "@/lib/jsonList";

type Addr = { city?: string | null; district?: string | null; lat?: number | null; lng?: number | null } & Record<string, unknown>;

export default async function IsEmriDetay({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: {
      customer: { include: { partner: true, notes: { orderBy: { createdAt: "desc" }, include: { author: true } } } },
      address: true, customerDevice: true, service: true, maintenanceContract: { select: { id: true, contractNo: true, title: true, amount: true } }, technician: true, seller: true, createdBy: true, partner: true,
      receivedBy: { select: { name: true } }, deliveredBy: { select: { name: true } },
      items: { orderBy: { id: "asc" } }, photos: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "asc" }, include: { createdBy: true } },
      earnings: { include: { user: true, lines: true }, orderBy: { createdAt: "asc" } },
      history: { orderBy: { createdAt: "asc" }, include: { user: true } },
    },
  });
  if (!wo || !canSee(u, wo)) notFound();
  const canDial = can(u, "pbx.clickToCall") && (await db.pbxSetting.count({ where: { isActive: true } })) > 0;
  const [company, target, others, services, products, techs, sel, banks, uploaderNames, maxPhotos, sendLogs, base, xsltForm] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    wo.targetAddressId ? db.customerAddress.findUnique({ where: { id: wo.targetAddressId } }) : null,
    db.workOrder.findMany({ where: { customerId: wo.customerId, id: { not: wo.id } }, orderBy: { createdAt: "desc" }, take: 10, include: { service: true } }),
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, salePrice: true, code: true, trackMode: true }, take: 5000 }),
    technicians(), sellers([wo.sellerId, ...wo.earnings.filter((e) => e.type === "SATICI_PRIMI").map((e) => e.userId)]),
    payBanks(),
    db.user.findMany({ where: { id: { in: [...new Set(wo.photos.map((p) => p.uploadedById))] } }, select: { id: true, name: true } }),
    getSetting<number>("woMaxPhotos", 4),
    db.docSendLog.findMany({ where: { refType: "WorkOrder", refId: wo.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    appBaseUrl(),
    activeServiceXslt().then((x) => !!x),
  ]);
  const trackOf = new Map(products.map((p) => [p.id, p.trackMode]));
  const photoMax = Math.min(20, Math.max(1, Number(maxPhotos) || 4));
  const dev = wo.customerDevice;
  const wDays = warrantyDays(dev?.warrantyEnd);
  const sub = costTotals(wo.items);
  const canWork = open0(wo.status) && (isOwnOpen(u, wo) || can(u, "workorders.edit"));
  const canSign = wo.status !== "CANCELLED" && wo.status !== "COMPLETED" && (isOwnOpen(u, wo) || can(u, "workorders.edit") || (wo.technicianId === u.id && wo.status === "DONE"));
  const hm = (v: Date | null) => (v ? v.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }) : "");
  const shareLink = `${base}/belge/${await docShareToken("servis", wo.id, 30)}`;
  const shareText = `Merhaba ${wo.customer.name}, ${company} servis formunuz (servis no ${wo.orderNo}): ${shareLink}`;
  // [MÜŞTERİ 2026-12-25] servis bitince müşteri değerlendirmesi: bağlantı WhatsApp ile gönderilir, sonuç burada görünür
  const rating = isDone(wo.status) ? await ratingFor(wo.id) : null;
  const ratingLink = rating ? `${base}/degerlendirme/${rating.token}` : "";
  const ratingText = `Merhaba ${wo.customer.name}, ${company} olarak servisimizi değerlendirmeniz bizim için önemli. 1 dakikanızı ayırır mısınız? ${ratingLink}`;
  const addr = (wo.address ?? (wo.addressSnapshot as Addr | null)) as Addr | null;
  const open = OPEN.includes(wo.status);
  const closed = wo.status === "DONE" || wo.status === "COMPLETED";
  const own = isOwnOpen(u, wo);
  const canRefund = can(u, "finance.receivables", "finance.allCash");
  const paid = wo.payments.filter((p) => !p.reversedAt && p.method !== "OPEN").reduce((s, p) => s + n(p.amount), 0);
  const total = n(wo.totalAmount);
  const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
  // Satış montajı: bağlı satışın kalan borcu İşi Bitir'de alınabilir
  const linkedSale = open && wo.saleId ? await db.sale.findUnique({ where: { id: wo.saleId }, select: { saleNo: true, total: true, cancelledAt: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } }) : null;
  const saleDue = linkedSale && !linkedSale.cancelledAt ? Math.max(0, Math.round((n(linkedSale.total) - linkedSale.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100) : 0;
  const finishMax = Math.round((remaining + saleDue) * 100) / 100;
  const einv = wo.invoiceStatus === "NONE" ? null : await issuedInvoiceFor({ workOrderId: wo.id });
  // [Müşteri isteği, 2026-12-17] Biten işte "Fatura kes" doğrudan taslağı açar (varsa mevcut taslağı)
  const canInvDraft = closed && !einv && wo.invoiceStatus !== "ISSUED" && total > 0 && can(u, "invoice.draft", "invoice.issue");
  const invDraft = canInvDraft ? await db.invoice.findFirst({ where: { status: "DRAFT", docType: null, workOrderIds: jsonHas(wo.id) }, select: { id: true } }) : null;
  const invHref = invDraft ? `/fatura/${invDraft.id}` : `/fatura/yeni?is=${wo.id}`;
  const canCollectHere = remaining > 0 && !wo.partnerCollectedAt && (can(u, "workorders.collect", "finance.receivables") || wo.technicianId === u.id);
  // Partner modülü kapalıyken eski partner kayıtları da kendi işimiz gibi davranır
  const pw = FEATURES.partner && !!wo.partnerId;
  const payProviders = can(u, "finance.payLink") && !pw && !(FEATURES.partner && wo.customer.partnerId) ? await enabledProviders() : [];
  const payLinkOn = payProviders.length > 0;
  const itemsEditable = wo.status !== "CANCELLED" && (wo.status !== "COMPLETED" || u.isSuper) && (can(u, "workorders.items") || own);
  const step = wo.status === "COMPLETED" ? 3 : wo.status === "DONE" ? 2 : 1;
  const mapUrl = addr?.lat && addr?.lng ? `https://www.google.com/maps/dir/?api=1&destination=${addr.lat},${addr.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine(addr as never))}`;
  const miniMap: MapPoint[] = [
    ...(addr?.lat && addr?.lng ? [{ lat: Number(addr.lat), lng: Number(addr.lng), label: "Gidilecek adres" }] : []),
    ...(target?.lat && target?.lng ? [{ lat: target.lat, lng: target.lng, label: "Yeni montaj adresi", color: "#dc2626" }] : []),
  ];
  const earnTech = wo.earnings.filter((e) => e.type === "IS_EMRI");
  const earnSeller = wo.earnings.find((e) => e.type === "SATICI_PRIMI");
  const earnFirm = wo.earnings.find((e) => e.type === "FIRMA_PAYI");
  const anyPaidEarning = wo.earnings.some((e) => e.status === "PAID");
  const upName = (uid: string) => uploaderNames.find((x) => x.id === uid)?.name ?? "—";

  const itemsCard = (
  <Card title="Servis kalemleri">
    {closed ? <div className="warnbox small">Kapanmış serviste kalem ekleme/düzeltme/kaldırma "düzeltme" olarak servis geçmişine yazılır; tutar farkı müşteri alacağına yansır, ürünler depodan düşer/geri döner; personel hakedişi değişmez.</div> : null}
    {wo.items.length === 0 ? <Empty>Kalem yok.</Empty> : (
      <Table head={["Ürün / Hizmet", "Tür", "Birim fiyat", "Miktar", "Toplam", ""]} foot={<>{(["PARCA", "ISCILIK", "ULASIM", "DIGER"] as const).filter((k) => sub[k]).map((k) => <span key={k} className="small muted">{COST_TYPE[k]}: {tl(sub[k])} · </span>)}Genel toplam: <b>{tl(total)}</b></>}>
        {wo.items.map((i) => (
          <tr key={i.id}>
            <td>{i.name}{i.fromSale ? <span className="small muted"> · satıştan</span> : null}{i.serials ? <span className="small muted"> · No: {i.serials.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).join(", ")}</span> : null}{FEATURES.cihazGaranti && i.warranty ? <> <Badge kind="COMPLETED">Garantili{i.listPrice ? ` · liste ${tl(i.listPrice)}` : ""}</Badge></> : null}
              {FEATURES.cihazGaranti && itemsEditable && !i.fromSale ? <form action={setItemWarranty} style={{ display: "inline" }}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="on" value={i.warranty ? "0" : "1"} /> <Submit className="sm">{i.warranty ? "Garantiyi kaldır" : "Garantili (ücretsiz)"}</Submit></form> : null}
            </td>
            <td>{COST_TYPE[i.costType ?? (i.kind === "PRODUCT" ? "PARCA" : "DIGER")]}</td>
            {itemsEditable && !i.fromSale ? (
              <>
                <td colSpan={3}>
                  <form action={updateWorkOrderItem} className="inline">
                    <input type="hidden" name="id" value={i.id} />
                    <input name="unitPrice" type="number" step="0.01" min="0" defaultValue={n(i.unitPrice)} style={{ width: 100 }} />
                    × <input name="quantity" type="number" step="0.001" min="0.001" defaultValue={n(i.quantity)} style={{ width: 70 }} />
                    = {tl(n(i.unitPrice) * n(i.quantity))}
                    {i.kind === "PRODUCT" && trackOf.get(i.catalogId ?? "") ? <input name="serials" defaultValue={i.serials ?? ""} placeholder={trackOf.get(i.catalogId ?? "") === "SERI" ? "Seri no" : "Lot no"} style={{ width: 160 }} /> : null}
                    <Submit className="sm">Kaydet</Submit>
                  </form>
                </td>
                <td><form action={removeWorkOrderItem}><input type="hidden" name="id" value={i.id} /><Submit className="sm danger" confirm={`${i.name} kaldırılsın mı?`}>Kaldır</Submit></form></td>
              </>
            ) : (
              <><td className="r">{tl(i.unitPrice)}</td><td className="r">{qty(i.quantity)}</td><td className="r">{tl(n(i.unitPrice) * n(i.quantity))}</td><td></td></>
            )}
          </tr>
        ))}
      </Table>
    )}
    {itemsEditable ? (
      <form action={addWorkOrderItem} className="inline" style={{ marginTop: 10 }}>
        <input type="hidden" name="workOrderId" value={wo.id} />
        <SelectSearch placeholder="Ürün / hizmet ara" />
        <select name="ref" required defaultValue="">
          <option value="" disabled>Ürün / Hizmet seçin</option>
          <optgroup label="Hizmetler">{services.map((s) => <option key={s.id} value={`SERVICE:${s.id}`}>{s.name}{s.defaultPrice ? ` · ${tl(s.defaultPrice)}` : ""}</option>)}</optgroup>
          <optgroup label="Ürünler (depodan düşer)">{products.map((p) => <option key={p.id} value={`PRODUCT:${p.id}`}>{p.name}{p.code ? ` (${p.code})` : ""}{p.salePrice ? ` · ${tl(p.salePrice)}` : ""}{p.trackMode ? " · seri / lot sorulur" : ""}</option>)}</optgroup>
        </select>
        <UrunBulSelect name="ref" prefix="PRODUCT:" />
        <input name="unitPrice" type="number" step="0.01" min="0" placeholder="Birim fiyat (boş = katalog)" style={{ width: 170 }} />
        <input name="quantity" type="number" step="0.001" min="0.001" defaultValue={1} style={{ width: 70 }} />
        <input name="serials" placeholder="Seri / lot no (izlenen üründe)" style={{ width: 200 }} />
        <Submit>Ürün / Hizmet ekle</Submit>
      </form>
    ) : null}
  </Card>
  );
  const invoiceCard = (
  <Card title="Fatura" right={<Badge kind={wo.invoiceStatus === "ISSUED" ? "COMPLETED" : wo.invoiceStatus === "NONE" ? undefined : "POSTPONED"}>{wo.invoiceStatus === "NONE" ? "Faturalanmayacak" : INVOICE_FLAG[wo.invoiceStatus]}{wo.externalInvoiceNo ? ` · ${wo.externalInvoiceNo}` : ""}</Badge>}>
    {einv ? (
      <p className="small">Kesilmiş e-Fatura: <Link href={`/fatura/${einv.id}`}>{einv.invoiceNo ?? "fatura"}</Link>. Fatura durumunu değiştirmek için önce faturayı iptal edin.</p>
    ) : can(u, "invoice.mark", "invoice.manual", "invoice.issue") ? (
      <div className="inline">
        {canInvDraft ? <Link className="btn sm primary" href={invHref}>{invDraft ? "Fatura taslağını aç" : "Fatura kes"}</Link> : null}
        {wo.invoiceStatus !== "NONE" ? <form action={setInvoiceRequired}><input type="hidden" name="id" value={wo.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Bu servis faturalanmayacak</Submit></form> : null}
        {can(u, "invoice.manual", "invoice.issue") ? (
          <form action={setInvoiceRequired} className="inline"><input type="hidden" name="id" value={wo.id} /><input type="hidden" name="flag" value="ISSUED" /><input name="externalInvoiceNo" placeholder="Harici fatura no" defaultValue={wo.externalInvoiceNo ?? ""} /><Submit className="sm">Faturalandı</Submit></form>
        ) : null}
        {!closed && can(u, "invoice.issue") && wo.invoiceStatus !== "ISSUED" ? <Link className="btn sm" href={`/fatura/yeni?is=${wo.id}`}>e-Fatura kes</Link> : null}
      </div>
    ) : null}
  </Card>
  );

  return (
    <>
      <PageHead title={<>{isAcil(wo.priority) ? <><Badge kind="CANCELLED">Acil</Badge> </> : null}{wo.service.name} <span className="muted">#{wo.orderNo}</span></>} sub={<>Kayıt {dt(wo.createdAt)} · Atanan {wo.technician?.name ?? "Merkez"} · <WoBadge status={wo.status} /></>}>
        <BackToWoList>Servisler</BackToWoList>
        {can(u, "audit.view") ? <Link className="btn" href={`/ayarlar/islem-gecmisi?is=${wo.id}`}>İşlem geçmişi</Link> : null}
        {canInvDraft ? <Link className="btn primary" href={invHref}>{invDraft ? "Fatura taslağını aç" : "Fatura kes"}</Link> : null}
        {closed && canCollectHere ? <Link className="btn primary" href="#tahsilat">Tahsilat al</Link> : null}
        <Link className="btn" href={`/servis-formu/${wo.id}`} target="_blank">Servis formu</Link>
        {can(u, "workorders.edit") && open ? <form action={setWorkOrderPriority}><input type="hidden" name="id" value={wo.id} /><input type="hidden" name="priority" value={isAcil(wo.priority) ? "NORMAL" : "ACIL"} /><Submit className={isAcil(wo.priority) ? undefined : "danger"}>{isAcil(wo.priority) ? "Acil değil" : "Acil yap"}</Submit></form> : null}
        {can(u, "workorders.edit") ? <Link className="btn" href={`/is-emirleri/${wo.id}/duzenle`}>Düzenle</Link> : null}
      </PageHead>
      <div className="wo-view">

      <div className="steps">
        {["Planlandı", "Bitti", "Kapandı"].map((s, i) => <span key={s} className={i + 1 <= step ? "on" : ""}>{i + 1} {s}</span>)}
        {wo.status === "POSTPONED" ? <Badge kind="POSTPONED">Ertelendi{wo.statusNote ? ` · ${wo.statusNote}` : ""}</Badge> : null}
        {wo.status === "CANCELLED" ? <Badge kind="CANCELLED">İptal{wo.cancelReason ? ` · ${wo.cancelReason}` : ""}</Badge> : null}
      </div>

      {/* ───── Üstte yalnız: müşteri, atama, servisi bitir, tahsilat ve fatura ───── */}
      <div className="grid g2">
        <Card title="Müşteri ve servis">
          <div className="kv">
            <div>Müşteri</div><div><b>{wo.customer.name}</b>{FEATURES.partner ? <> · {wo.partner?.name ?? company}</> : null}</div>
            <div>Telefon</div><div>{wo.customer.phone ? <a href={`tel:0${wo.customer.phone}`}>{showPhone(wo.customer.phone)}</a> : "—"}</div>
            <div>Adres</div><div>{addressLine(addr as never)}{addr && "addressNote" in addr && addr.addressNote ? <div className="small muted">{String(addr.addressNote)}</div> : null}</div>
            {target ? <><div>Yeni montaj adresi</div><div><Badge kind="CANCELLED">Nakil</Badge> {addressLine(target)} · <a target="_blank" rel="noreferrer" href={target.lat && target.lng ? `https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine(target))}`}>Yeni adrese yol tarifi</a></div></> : null}
            <div>Servis</div><div>{REQUEST_TYPE[wo.requestType] ?? wo.requestType} · {wo.description ?? "açıklama yok"}{wo.faultText ? <div className="small muted">Arıza: {wo.faultText}</div> : null}</div>
            <div>Planlanan</div><div>{d(wo.scheduledAt)}{wo.appointmentAt ? ` · saat ${hm(wo.appointmentAt)}${wo.appointmentEnd ? `–${hm(wo.appointmentEnd)}` : ""}` : ""} · <b>{tl(total)}</b>{closed ? <span className="small muted"> · kalan {tl(remaining)}</span> : null}</div>
            <div>Cihaz</div><div>{dev ? <>{can(u, "customers.view") ? <Link href={`/musteriler/cihaz/${dev.id}`}>{dev.label}</Link> : dev.label}{[dev.brand, dev.model].filter(Boolean).length ? ` · ${[dev.brand, dev.model].filter(Boolean).join(" ")}` : ""}{dev.serialNo ? ` · ${dev.serialNo}` : ""}{FEATURES.cihazGaranti && wDays != null ? <> <Badge kind={wDays >= 0 ? "COMPLETED" : undefined}>{wDays >= 0 ? `Garantide · ${wDays} gün` : `Garanti bitti · ${d(dev.warrantyEnd)}`}</Badge></> : null}</> : "—"}</div>
          </div>
          <div className="actions" style={{ marginTop: 10 }}>
            <a className="btn" target="_blank" rel="noreferrer" href={mapUrl}>{addr?.lat ? "Yol tarifi" : "Haritada aç"}</a>
            {wo.customer.phone ? <a className="btn" href={`tel:0${wo.customer.phone}`}>Ara</a> : null}
            {canDial ? <PbxCall phones={[wo.customer.phone, wo.customer.phone2]} customerId={wo.customer.id} workOrderId={wo.id} /> : null}
            {wo.customer.phone ? <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/90${wo.customer.phone}?text=${encodeURIComponent("Merhaba, servis için yola çıktım.")}`}>WhatsApp</a> : null}
            {can(u, "customers.view") ? <Link className="btn" href={`/musteriler/${wo.customerId}`}>Müşteri detayı</Link> : null}
            {canWork ? <form action={startWork}><input type="hidden" name="id" value={wo.id} />{wo.startedAt ? <input type="hidden" name="undo" value="1" /> : null}<Submit>{wo.startedAt ? `İşe başlama (${hm(wo.startedAt)}) geri al` : "İşe başladım"}</Submit></form> : null}
          </div>
          {miniMap.length ? <div style={{ marginTop: 10 }}><MapView points={miniMap} height={200} /></div> : null}
          {open && (own || can(u, "workorders.edit")) && wo.addressId ? (
            <form action={saveWorkOrderLocation} className="inline small" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={wo.id} />
              <GpsFields label="Konumumu al" />
              <Submit className="sm">Buradayım, konumu kaydet</Submit>
            </form>
          ) : null}
        </Card>
        {open && (can(u, "workorders.assign") || own) ? (
            <Card title="Atama" right={<span className="small muted">{wo.technician?.name ?? "Atanmamış (merkez)"}</span>}>
              <form action={assignWorkOrder} className="inline">
                <input type="hidden" name="id" value={wo.id} />
                <select name="technicianId" defaultValue={wo.technicianId ?? ""}>
                  {can(u, "workorders.assign") ? <option value="">Atanmamış (merkez)</option> : null}
                  {techs.filter((t) => can(u, "workorders.assign") || t.id !== u.id).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <Submit>{can(u, "workorders.assign") ? "Ata" : "Devret"}</Submit>
              </form>
              {can(u, "workorders.assign") && wo.technicianId ? <form action={returnWorkOrderToCenter} style={{ marginTop: 6 }}><input type="hidden" name="id" value={wo.id} /><Submit className="sm">Merkeze geri al</Submit></form> : null}
            </Card>
        ) : null}
      </div>

      {open && (own || can(u, "workorders.complete")) ? (
        <Card title="İŞİ BİTİR">
          <form action={markWorkDone} className="form-grid" data-offline="woDone" data-offline-summary={`#${wo.orderNo} ${wo.customer.name}`} data-offline-next={can(u, "workorders.viewAll") ? undefined : "/"}>
            <input type="hidden" name="id" value={wo.id} />
            <label className="f">Alınan nakit tutar (en çok {tl(finishMax)}{saleDue ? `, ${tl(saleDue)} satış #${linkedSale!.saleNo} borcu dahil` : ""})<input name="collectedAmount" type="number" step="0.01" min="0" max={finishMax} defaultValue={finishMax || 0} /></label>
            <label className="f">Kalan ödeme
              {pw ? <input disabled value="Partner servisinde kalanı partner tahsil eder" /> : (
                <select name="remainderMethod" defaultValue=""><option value="">Kalan yoksa boş bırakın</option><option value="TRANSFER">Havale</option><option value="CARD">Kredi kartı</option><option value="OPEN">Açık hesap</option></select>
              )}
            </label>
            {wo.photos.length < photoMax ? (
              <>
                <label className="f">Fotoğraf{wo.photos.length ? ` (${wo.photos.length} eklendi, isterseniz daha ekleyin)` : " (en az 1 gerekli)"}<input type="file" name="photo" accept="image/*" multiple required={wo.photos.length === 0} /></label>
                <label className="f">Fotoğraf türü<select name="photoType" defaultValue={wo.service.maintenanceMonths ? "FILTER" : "INSTALL"}>{Object.entries(PHOTO_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              </>
            ) : <div className="f wide small muted">{wo.photos.length} fotoğraf eklendi.</div>}
            <label className="f wide">Tespit / yapılan servis<textarea name="diagnosis" defaultValue={wo.diagnosis ?? ""} placeholder="Ör. membran değişti, pompa basıncı ayarlandı" /></label>
            <label className="f wide">Not<textarea name="closeNote" /></label>
            {can(u, "workorders.complete") && !pw ? (
              <div className="wide">
                <label className="chk"><input type="checkbox" name="complete" defaultChecked /> <b>Bitirince tamamla</b> (Bitti ve Kapandı tek adımda; aşağıdaki personel hakedişi yazılır, sonra Diğer &gt; Personel hakedişi &gt; Düzelt ile değişir)</label>
                <FeeFields services={services} sellers={sel} defaultServiceId={wo.serviceId} defaultSellerId={wo.sellerId} partner={false} single />
              </div>
            ) : null}
            <div className="wide inline"><GpsFields label="Müşterinin yanındayım, konumu al" /><label className="chk"><input type="checkbox" name="saveToCustomer" defaultChecked /> Konumu müşteri adresine kaydet</label></div>
            <div className="wide"><Submit className="primary">İŞİ BİTİR</Submit></div>
          </form>
        </Card>
      ) : null}

      {wo.status === "DONE" && can(u, "workorders.complete") ? (
        <Card title="Tamamla — personel hakedişi">
          <FeeForm action={completeWorkOrder} woId={wo.id} services={services} sellers={sel} defaultServiceId={wo.serviceId} defaultSellerId={wo.sellerId} partner={pw} submit="Tamamlandı olarak işaretle" />
        </Card>
      ) : null}

      {/* ───── Müşteriden alınacak ───── */}
      {closed ? (
        <Card title="Müşteriden alınacak" id="tahsilat">
          <div className="grid g3">
            <div className="stat"><div className="v">{tl(total)}</div><div className="l">Servis tutarı</div></div>
            <div className="stat"><div className="v">{tl(paid)}</div><div className="l">Tahsil edilen</div></div>
            <div className="stat"><div className="v">{tl(remaining)}</div><div className="l">Kalan alacak{wo.remainderMethod ? ` · ${PAY_METHOD[wo.remainderMethod]}` : ""}</div></div>
          </div>
          {wo.payments.map((p) => (
            <div key={p.id} className="small" style={{ textDecoration: p.reversedAt ? "line-through" : undefined }}>
              {tl(p.amount)} · {PAY_METHOD[p.method]} · {dt(p.createdAt)} · {p.note ?? ""} · {p.createdBy.name}{p.reversedAt ? " (geri alındı)" : ""}
              {canRefund ? <> <RefundForm p={p} left={refundLeft(wo.payments).get(p.id) ?? 0} back={`/is-emirleri/${wo.id}`} online={!!p.note?.toLowerCase().includes("online")} /></> : null}
            </div>
          ))}
          {pw && (remaining > 0 || wo.partnerCollectedAt) ? (
            <form action={markPartnerCollected} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={wo.id} />
              <span className="small">{wo.partnerCollectedAt ? `Partner tahsil etti · ${d(wo.partnerCollectedAt)}` : "Partner servisi: kart, havale ve açık hesap partner kasasına yazılır; kalanı partner tahsil eder."}</span>
              {can(u, "workorders.collect", "partners.manage") ? (
                <>
                  {!wo.partnerCollectedAt ? <select name="paymentMethod" defaultValue={wo.remainderMethod === "CARD" ? "CARD" : "TRANSFER"} style={{ width: "auto" }}><option value="TRANSFER">Havale / EFT</option><option value="CARD">Kredi kartı</option><option value="CASH">Nakit</option></select> : null}
                  <Submit className="sm">{wo.partnerCollectedAt ? "Geri al" : "Partner tahsil etti"}</Submit>
                </>
              ) : null}
            </form>
          ) : null}
          {remaining > 0 && !pw && can(u, "finance.receivables") ? (
            <form action={assignCollector} className="inline" style={{ marginTop: 10 }}>
              <input type="hidden" name="ids" value={wo.id} />
              <label className="inline">Parayı kim alacak
                <select name="collectorId" defaultValue={wo.collectorId ?? ""} style={{ width: "auto" }}><option value="">Merkez (ofis)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
              </label>
              <Submit className="sm">Kaydet</Submit>
              <span className="small muted">Seçilen personel servisi ana sayfasındaki &quot;Tahsilat bekleyenler&quot;de görür.</span>
            </form>
          ) : remaining > 0 && wo.collectorId ? <div className="small muted" style={{ marginTop: 8 }}>Parayı alacak: {techs.find((t) => t.id === wo.collectorId)?.name ?? "Personel"}</div> : null}
          {canCollectHere ? (
            <form action={collectReceivable} className="form-grid" style={{ marginTop: 10 }} data-offline="woCollect" data-offline-summary={`#${wo.orderNo} ${wo.customer.name}`}>
              <input type="hidden" name="id" value={wo.id} />
              <label className="f">Alınan tutar<input name="amount" type="number" step="0.01" min="0.01" max={remaining} defaultValue={remaining} required /></label>
              <label className="f">Ödeme<select name="paymentMethod" defaultValue="CASH"><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
              {pw ? (
                <span className="small muted wide">Kart ve havale partner kasasına yazılır; nakit kasanıza düşer ve partnere borç olarak görünür.</span>
              ) : (
                <>
                  <BankPick banks={banks} canAdd={can(u, "settings.bankPos")} /><InstallmentSelect />
                </>
              )}
              <label className="f wide">Açıklama (slip / dekont)<input name="note" /></label>
              <div className="wide inline"><Submit className="primary">Tahsilatı kaydet</Submit></div>
            </form>
          ) : null}
          {remaining > 0 && payLinkOn && !pw && ["DONE", "COMPLETED"].includes(wo.status) ? (
            <form action={createPaymentLink} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="workOrderId" value={wo.id} />
              {payProviders.length > 1 ? <select name="provider" defaultValue={(payProviders.find((p) => p.isDefault) ?? payProviders[0]).provider} style={{ width: "auto" }}>{payProviders.map((p) => <option key={p.provider} value={p.provider}>{p.label}</option>)}</select> : null}
              <Submit className="sm">Müşteriye online ödeme linki gönder</Submit>
              <span className="small muted">Müşteri kartla öder; ödeme doğrulanınca kalan alacaktan kendiliğinden düşer.</span>
            </form>
          ) : null}
          {remaining > 0 && can(u, "workorders.collect", "finance.receivables") ? (
            <form action={setPaymentPromise} className="inline small" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={wo.id} />
              Ödeme sözü: <input type="date" name="date" defaultValue={isoDate(wo.paymentPromiseDate)} /> <Submit className="sm">Kaydet</Submit>
            </form>
          ) : null}
        </Card>
      ) : null}

      {closed ? (
        invoiceCard
      ) : null}

      {/* ───── Açık serviste kalemler üstte (personel parça ekler, tutar buradan çıkar) ───── */}
      {open ? (
        itemsCard
      ) : null}

      {/* [MÜŞTERİ 2026-12-25] biten serviste müşteri değerlendirmesi (kapalı bölümün dışında) */}
      {rating ? (
        <Card title="Müşteri değerlendirmesi">
          {rating.stars != null ? (
            <>
              <div className="rating-show" aria-label={`${rating.stars} yıldız`}>{"★".repeat(rating.stars)}<span className="muted">{"★".repeat(5 - rating.stars)}</span> <b>{rating.stars} / 5</b></div>
              {rating.comment ? <p style={{ whiteSpace: "pre-wrap" }}>{rating.comment}</p> : <p className="small muted">Yorum yazılmadı.</p>}
              <p className="small muted">{dt(rating.ratedAt)}</p>
            </>
          ) : (
            <>
              <p className="small">Müşteri henüz değerlendirmedi. Bağlantı giriş istemez, yalnız firma adı, hizmet ve tarihi gösterir; bir kez değerlendirilir.</p>
              <div className="actions">
                {wo.customer.phone ? <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/90${wo.customer.phone}?text=${encodeURIComponent(ratingText)}`}>WhatsApp ile gönder</a> : null}
                <CopyButton text={ratingLink} label="Bağlantıyı kopyala" />
              </div>
            </>
          )}
        </Card>
      ) : null}

      {/* ───── Diğer: ayrıntılar kapalı bölümde ───── */}
      <details className="card wo-more">
        <summary><b>Diğer</b> <span className="small muted">{[open ? "erteleme / iptal" : "kalemler", "servis detayları", "fotoğraflar", "imza", "servis formu", "notlar", "servis geçmişi", ...(closed ? [] : ["fatura"])].join(", ")}</span></summary>
        <div style={{ marginTop: 12 }}>
          <Card title="Servis detayları">
            <div className="kv">
              <div>Talep türü</div><div>{REQUEST_TYPE[wo.requestType] ?? wo.requestType}{isAcil(wo.priority) ? <> · <Badge kind="CANCELLED">Acil</Badge></> : null}{FEATURES.cihazGaranti && wo.underWarranty ? <> <Badge kind="COMPLETED">Garanti kapsamında</Badge></> : null}</div>
              <div>Servis açıklaması</div><div>{wo.description ?? "—"}</div>
              {wo.faultText ? <><div>Bildirilen arıza</div><div>{wo.faultText}</div></> : null}
              {wo.maintenanceContract ? <><div>Bakım sözleşmesi</div><div>{can(u, "maintenance.manage") ? <Link href={`/periyodik-bakim/sozlesmeler/${wo.maintenanceContract.id}`}>{wo.maintenanceContract.contractNo}</Link> : wo.maintenanceContract.contractNo}{wo.maintenanceContract.title ? ` · ${wo.maintenanceContract.title}` : ""}{Number(wo.maintenanceContract.amount) > 0 ? <div className="small muted">Sözleşme bedeli cariye sözleşmeden yazılır; sözleşmeye dahil bakım için bu servise ayrıca ücret girmeyin, yalnız sözleşme dışı parça / işçiliği ekleyin.</div> : null}</div></> : null}
              <div>Personel</div><div>{wo.technician?.name ?? "Atanmamış (merkez)"}</div>
              <div>Satıcı</div><div>{wo.seller ? `${wo.seller.name}${wo.sellerFee ? ` · prim ${tl(wo.sellerFee)}` : ""}` : "—"}</div>
              <div>Kaydı açan</div><div>{wo.createdBy.name} · {d(wo.createdAt)}</div>
              <div>Planlanan</div><div>{d(wo.scheduledAt)}{wo.appointmentAt ? ` · saat ${hm(wo.appointmentAt)}${wo.appointmentEnd ? `–${hm(wo.appointmentEnd)}` : ""}` : ""}</div>
              <div>İşe başladı</div><div>{wo.startedAt ? dt(wo.startedAt) : "—"}{canWork ? <form action={startWork} className="inline" style={{ display: "inline-flex", marginLeft: 8 }}><input type="hidden" name="id" value={wo.id} />{wo.startedAt ? <input type="hidden" name="undo" value="1" /> : null}<Submit className="sm">{wo.startedAt ? "Geri al" : "İşe başladım"}</Submit></form> : null}</div>
              <div>Servisi bitirdi</div><div>{dt(wo.doneAt)}{wo.startedAt && wo.doneAt ? <span className="small muted"> · süre {dur(wo.startedAt, wo.doneAt)}</span> : null}</div>
              {wo.closeNote ? <><div>Personel notu</div><div>{wo.closeNote}</div></> : null}
              {wo.notes ? <><div>Notlar</div><div>{wo.notes}</div></> : null}
            </div>
            <div className="grid g3" style={{ marginTop: 10 }}>
              <div className="stat"><div className="v">{tl(total)}</div><div className="l">Servis tutarı</div></div>
              <div className="stat"><div className="v">{tl(paid)}</div><div className="l">Alınan</div></div>
              <div className="stat"><div className="v">{tl(closed ? remaining : 0)}</div><div className="l">Kalan</div></div>
            </div>
          </Card>

        {wo.diagnosis || canWork ? (
          <Card title="Tespit (arıza teşhisi)">
            {canWork ? (
              <form action={saveDiagnosis} className="form-grid">
                <input type="hidden" name="id" value={wo.id} />
                <label className="f wide"><textarea name="diagnosis" defaultValue={wo.diagnosis ?? ""} placeholder="Ör. membran tıkalı, pompa basıncı düşük" /></label>
                <div className="wide"><Submit className="sm">Tespiti kaydet</Submit></div>
              </form>
            ) : <p>{wo.diagnosis}</p>}
          </Card>
        ) : null}

        {/* ───── Atölye servisi: kabul, dış servis, teslim (Wolvox SERVIS) ───── */}
        <ServiceSection wo={wo} u={u} />

        {open ? (
            <Card title="Erteleme / iptal">
              {wo.status === "POSTPONED" ? <form action={setWorkOrderStatus} style={{ marginBottom: 8 }}><input type="hidden" name="id" value={wo.id} /><input type="hidden" name="status" value="ASSIGNED" /><input type="hidden" name="statusNote" value="Erteleme kaldırıldı" /><Submit className="sm">Ertelemeyi kaldır</Submit></form> : null}
              {(can(u, "workorders.assign") || own) ? (
                <form action={setWorkOrderStatus} className="inline">
                  <input type="hidden" name="id" value={wo.id} /><input type="hidden" name="status" value="POSTPONED" />
                  <input name="statusNote" placeholder="Neden" required />
                  <input type="date" name="scheduledAt" required defaultValue={isoDate(new Date(Date.now() + 86400000))} aria-label="Yeni tarih" />
                  <input type="time" name="scheduledTime" required defaultValue={wo.appointmentAt ? hhmm(wo.appointmentAt) : ""} aria-label="Saat" />
                  <Submit>Ertele</Submit>
                </form>
              ) : null}
              {can(u, "workorders.assign") ? (
                <form action={setWorkOrderStatus} className="inline" style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={wo.id} /><input type="hidden" name="status" value="CANCELLED" />
                  <input name="statusNote" placeholder="İptal sebebi" required />
                  <Submit className="danger" confirm="Servis iptal edilsin mi? İptal edilen servis tekrar açılmaz.">İptal et</Submit>
                </form>
              ) : null}
            </Card>
        ) : null}

        {closed && can(u, "workorders.complete") && (wo.status === "DONE" || u.isSuper) ? (
          <details className="card">
            <summary><b>Düzeltme</b> — servisi yeniden aç</summary>
            {anyPaidEarning ? <div className="warnbox">Hakedişi ödenmiş servis yeniden açılamaz.</div> : (
              <>
                <ul className="small">
                  <li>Geri alınacak tahsilatlar: {wo.payments.filter((p) => !p.reversedAt && p.method !== "OPEN").map((p) => `${tl(p.amount)} ${PAY_METHOD[p.method]}`).join(", ") || "yok"}</li>
                  <li>Kaldırılacak hakediş: {wo.earnings.map((e) => tl(e.amount)).join(", ") || "yok"}</li>
                  <li>Depodan düşülen parçalar kalemlerde kalır; servis {wo.technicianId ? "Atanan" : "Atanmamış"} durumuna döner.</li>
                </ul>
                <form action={reopenWorkOrder} className="inline"><input type="hidden" name="id" value={wo.id} /><input name="reason" required placeholder="Sebep (örn. fiyat yanlış girilmiş)" style={{ minWidth: 300 }} /><Submit className="danger" confirm="Servis yeniden açılsın mı?">Servisi yeniden aç</Submit></form>
              </>
            )}
          </details>
        ) : null}

        {!open ? (
          itemsCard
        ) : null}

        {/* ───── Fotoğraflar ───── */}
        <Card title={`Fotoğraflar (${wo.photos.length}/${photoMax})`}>
          <div className="photos">
            {wo.photos.map((p) => (
              <figure key={p.id}>
                <a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt={PHOTO_TYPE[p.type]} /></a>
                <figcaption><Badge>{PHOTO_TYPE[p.type]}</Badge> <span className="small muted">{upName(p.uploadedById)} · {dt(p.createdAt)}</span></figcaption>
                {(can(u, "workorders.deletePhoto") || (own && p.uploadedById === u.id)) && wo.status !== "COMPLETED" ? <form action={deleteWorkOrderPhoto}><input type="hidden" name="id" value={p.id} /><Submit className="sm danger" confirm="Fotoğraf silinsin mi?">Fotoğrafı sil</Submit></form> : null}
              </figure>
            ))}
          </div>
          {wo.photos.length < photoMax && !["CANCELLED", "COMPLETED"].includes(wo.status) && (own || can(u, "workorders.edit")) ? (
            <form action={uploadWorkOrderPhoto} className="inline" style={{ marginTop: 10 }} data-offline="woPhoto" data-offline-summary={`#${wo.orderNo} ${wo.customer.name}`}>
              <input type="hidden" name="workOrderId" value={wo.id} />
              <label className="f">Fotoğraf türü<select name="type" defaultValue={wo.service.maintenanceMonths ? "FILTER" : "INSTALL"}>{Object.entries(PHOTO_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <input type="file" name="photo" accept="image/*" multiple required />
              <Submit>Fotoğraf yükle</Submit>
            </form>
          ) : null}
        </Card>

        {/* ───── Müşteri imzası ve servis formu paylaşımı ───── */}
        <div className="grid g2">
          <Card title="Müşteri imzası">
            {wo.signatureUrl ? (
              <>
                <img src={wo.signatureUrl} alt="Müşteri imzası" style={{ maxWidth: "100%", maxHeight: 140, background: "#fff", border: "1px solid var(--line, #ddd)", borderRadius: 6 }} />
                <div className="small">{wo.signedName} · {dt(wo.signedAt)}</div>
                {can(u, "workorders.edit") && wo.status !== "COMPLETED" ? <form action={clearSignature} style={{ marginTop: 6 }}><input type="hidden" name="id" value={wo.id} /><Submit className="sm danger" confirm="İmza silinsin mi?">İmzayı sil</Submit></form> : null}
              </>
            ) : canSign ? (
              <form action={saveSignature} className="form-grid">
                <input type="hidden" name="id" value={wo.id} />
                <label className="f wide">İmzalayanın adı soyadı<input name="signedName" required minLength={2} maxLength={120} defaultValue={wo.customer.name} /></label>
                <div className="wide"><SignaturePad /></div>
                <div className="wide"><Submit className="primary">İmzayı kaydet</Submit></div>
              </form>
            ) : <Empty>İmza alınmadı.</Empty>}
          </Card>
          <Card title="Servis formunu paylaş">
            <div className="actions" style={{ marginBottom: 8 }}>
              {xsltForm ? (
                // [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyor: PDF o tasarımla (sunucuda tarayıcı yoksa yazdırma sayfası açılır)
                <><a className="btn" href={`/servis-pdf/${wo.id}/indir`}>PDF indir (tasarımla)</a>
                <a className="btn" href={`/servis-pdf/${wo.id}/indir?goster=1`} target="_blank" rel="noreferrer">PDF'i aç</a>
                <a className="btn" href={`/servis-pdf/${wo.id}/indir?hazir=1`}>Hazır şablonla PDF indir</a></>
              ) : <>
                <a className="btn" href={`/servis-pdf/${wo.id}/indir`}>PDF indir</a>
                <a className="btn" href={`/servis-pdf/${wo.id}/indir?goster=1`} target="_blank" rel="noreferrer">PDF'i aç</a>
              </>}
            </div>
            {xsltForm ? <p className="small muted">WhatsApp ile paylaşılan bağlantı da servis formunu tasarımla verir.</p> : null}
            <DocWhatsApp phone={wo.customer.phone} text={shareText} log={logWorkOrderWhatsApp.bind(null, wo.id)} />
            <p className="small muted">Bağlantı 30 gün geçerlidir; giriş istemez, yalnız bu servis formunu gösterir.</p>
            <RevokeDocLinks kind="servis" id={wo.id} />
            {sendLogs.length ? <div className="small" style={{ marginTop: 6 }}>{sendLogs.map((l) => <div key={l.id}>{dt(l.createdAt)} · {l.channel === "WHATSAPP" ? "WhatsApp" : "E-posta"} · {l.to ?? "—"} · {SEND_STATUS[l.status] ?? l.status}</div>)}</div> : null}
          </Card>
        </div>

        {/* ───── Hakediş ───── */}
        {wo.status === "COMPLETED" && (can(u, "workorders.complete", "earnings.all") || wo.earnings.some((e) => e.userId === u.id)) ? (
          <Card title="Personel hakedişi">
            {earnTech.flatMap((e) => e.lines).map((l) => <div key={l.id}>{l.label} <b>{tl(l.amount)}</b></div>)}
            <div>Toplam hakediş: <b>{tl(earnTech.reduce((s, e) => s + n(e.amount), 0))}</b>{earnTech.some((e) => e.status === "PAID") ? <> <Badge kind="COMPLETED">Ödendi</Badge></> : null}</div>
            {earnSeller ? <div>Satıcı primi ({earnSeller.user?.name}): <b>{tl(earnSeller.amount)}</b></div> : null}
            {FEATURES.partner && earnFirm ? <div>Partnerden alınacak pay: <b>{tl(earnFirm.amount)}</b></div> : null}
            {can(u, "workorders.fixEarnings") && !anyPaidEarning ? (
              <div className="inline" style={{ marginTop: 8 }}>
                <details><summary className="btn sm">Düzelt</summary>
                  <FeeForm action={updateWorkOrderFees} woId={wo.id} services={services} sellers={sel} defaultServiceId={wo.serviceId} defaultSellerId={earnSeller?.userId ?? wo.sellerId}
                    partner={pw} submit="Düzeltmeyi kaydet" initial={earnTech.flatMap((e) => e.lines).map((l) => ({ serviceId: l.serviceId, label: l.label, amount: n(l.amount) }))} sellerFee={earnSeller ? n(earnSeller.amount) : undefined} companyShare={earnFirm ? n(earnFirm.amount) : undefined} />
                </details>
                <form action={removeWorkOrderFees}><input type="hidden" name="id" value={wo.id} /><Submit className="sm danger" confirm="Hakediş silinsin mi? Servis Bitti durumuna döner.">Sil</Submit></form>
              </div>
            ) : null}
          </Card>
        ) : null}

        <div className="grid g2">
          <Card title="Müşteri notları">
            <form action={addCustomerNote} className="inline" style={{ marginBottom: 8 }} data-offline="customerNote" data-offline-summary={wo.customer.name}>
              <input type="hidden" name="customerId" value={wo.customerId} />
              <input name="text" required placeholder="Bu müşteri hakkında kısa not (ör. çok titiz, randevuya mutlaka önceden arayın)" style={{ minWidth: 300 }} />
              <Submit>Not ekle</Submit>
            </form>
            {wo.customer.notes.length === 0 ? <Empty>Henüz not yok.</Empty> : wo.customer.notes.map((nt) => (
              <CustomerNoteRow key={nt.id} nt={nt} canManage={u.isSuper} small />
            ))}
          </Card>
          <Card title="Müşterinin geçmiş servisleri">
            {others.length === 0 ? <Empty>Bu müşteriye daha önce yapılmış servis yok.</Empty> : others.map((o) => (
              <div key={o.id} className="small"><Link href={`/is-emirleri/${o.id}`}>#{o.orderNo}</Link> · {o.service.name} · {d(o.doneAt ?? o.createdAt)} · <WoBadge status={o.status} /></div>
            ))}
          </Card>
        </div>

        {!closed ? (
          invoiceCard
        ) : null}

        <Card title="Servis geçmişi">
          <Table head={["Değişiklik tarihi", "Planlanan tarih", "İşlem", "Açıklama", "İşlemi yapan"]}>
            {wo.history.map((h) => <tr key={h.id}><td>{dt(h.createdAt)}</td><td>{d(h.plannedAt)}</td><td>{h.type}</td><td>{h.description ?? ""}</td><td>{h.user?.name ?? "Sistem"}</td></tr>)}
          </Table>
        </Card>

        {can(u, "workorders.delete") && !closed ? (
          <details className="card">
            <summary><b>Servisi sil</b></summary>
            <form action={deleteWorkOrder} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={wo.id} />
              <input name="reason" required placeholder="Silme sebebi" style={{ minWidth: 300 }} />
              <Submit className="danger" confirm="Servis kalıcı olarak silinsin mi?">Kalıcı olarak sil</Submit>
            </form>
          </details>
        ) : null}
        </div>
      </details>
      </div>
    </>
  );
}

function FeeForm({ action, woId, services, sellers, defaultServiceId, defaultSellerId, partner, submit, initial, sellerFee, companyShare }: {
  action: (fd: FormData) => Promise<void>; woId: string; services: { id: string; name: string }[]; sellers: { id: string; name: string }[];
  defaultServiceId: string; defaultSellerId: string | null; partner: boolean; submit: string;
  initial?: { serviceId: string | null; label: string; amount: number }[]; sellerFee?: number; companyShare?: number;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={woId} />
      <FeeFields services={services} sellers={sellers} defaultServiceId={defaultServiceId} defaultSellerId={defaultSellerId} partner={partner} initial={initial} sellerFee={sellerFee} companyShare={companyShare} />
      <div className="form-grid" style={{ marginTop: 10 }}>
        <label className="f wide">Kapanış notu<input name="closeNote" /></label>
      </div>
      <div style={{ marginTop: 10 }}><Submit className="primary">{submit}</Submit></div>
    </form>
  );
}

/** Hakediş satırları + satıcı primi (Tamamla, hakediş düzelt ve İşi bitir + tamamla aynı alanları kullanır) */
function FeeFields({ services, sellers, defaultServiceId, defaultSellerId, partner, initial, sellerFee, companyShare, single }: {
  services: { id: string; name: string }[]; sellers: { id: string; name: string }[]; defaultServiceId: string; defaultSellerId: string | null; partner: boolean;
  initial?: { serviceId: string | null; label: string; amount: number }[]; sellerFee?: number; companyShare?: number;
  /** Tek hakediş satırı (İşi bitir formu): aynı adla tek alan olur, internetsizken de sıraya girer; fazlası sonra "Düzelt"ten eklenir */
  single?: boolean;
}) {
  const rows = initial && initial.length ? [...initial] : [{ serviceId: defaultServiceId, label: "", amount: 0 }];
  while (!single && rows.length < 2) rows.push({ serviceId: null, label: "", amount: 0 });
  return (
    <>
      <table className="stack">
        <thead><tr><th>Hizmet / özel alan</th><th>Açıklama (özel alan: yol, fazla mesai)</th><th>Hakediş (TL)</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td data-label="Hizmet"><select name="feeServiceId" defaultValue={r.serviceId ?? (i === 0 ? defaultServiceId : "CUSTOM")}><option value="CUSTOM">Özel alan</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></td>
              <td data-label="Açıklama"><input name="feeName" defaultValue={r.serviceId ? "" : r.label} placeholder="Yol, fazla mesai…" /></td>
              <td data-label="Hakediş (TL)"><input name="feeAmount" type="number" step="0.01" min="0" defaultValue={r.amount || ""} style={{ width: 110 }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {single ? null : <div style={{ marginTop: 6 }}><AddRowButton resetSelect="CUSTOM">+ Hizmet / özel alan ekle</AddRowButton></div>}
      <div className="form-grid" style={{ marginTop: 10 }}>
        {partner ? <label className="f">Partnerden alınacak pay (TL) *<input name="companyShare" type="number" step="0.01" min="0" required defaultValue={companyShare ?? ""} /></label> : null}
        <label className="f">Satıcı<select name="sellerId" defaultValue={defaultSellerId ?? ""}><option value="">Yok</option>{sellers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label className="f">Prim (TL)<input name="sellerFee" type="number" step="0.01" min="0" defaultValue={sellerFee ?? ""} /></label>
      </div>
    </>
  );
}

const open0 = (st: string) => ["CENTER", "ASSIGNED", "POSTPONED"].includes(st);
function dur(a: Date, b: Date) {
  const m = Math.max(0, Math.round((+b - +a) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`;
}
