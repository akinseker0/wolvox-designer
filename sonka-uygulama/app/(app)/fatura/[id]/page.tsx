import Link from "next/link";
import { einvStatusTr } from "@/lib/einvoice/statusText";
import { invoicePays } from "@/lib/invoicePay";
import { unsoldReturnCodes } from "@/lib/stockExtra";
import { asSaleInfo, internetRows } from "@/lib/saleInfo";
import { notFound, redirect } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { RevokeDocLinks } from "@/components/revoke-links";
import { tl, n } from "@/lib/format";
import { fracText } from "@/lib/invoiceCalc";
import { splitDue } from "@/lib/duePlan";
import { asLines, invTotals, discOf, totalsOf, turkcell, INVOICE_STATUS, INVOICE_BADGE, INVOICE_TYPE, INVOICE_KIND } from "@/lib/invoice";
import { fmtDate } from "@/lib/rental";
import { issueInvoice, cancelInvoice, deleteInvoiceDraft, makeKurFarki, saveObjection } from "@/app/actions/invoices";
import { rateOf } from "@/lib/fx";
import { resendInvoice, refreshInvoiceStatus } from "@/app/actions/efatura";
import { EINV_STATUS, PROVIDER_LABEL, PROVIDER_TO, viaIntegrator } from "@/lib/einvoice/manager";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { docShareToken, SEND_STATUS } from "@/lib/docSend";
import { appBaseUrl } from "@/lib/pay/core";
import { logInvoiceWhatsApp } from "@/app/actions/invoices";
import { getSetting } from "@/lib/settings";
import { addInvoiceEarning, removeInvoiceEarning } from "@/app/actions/finance";
import { jl } from "@/lib/jsonList";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";
import { mailboxOptions } from "@/lib/einvoice/mailbox";

export default async function FaturaDetay({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id }, include: { customer: { select: { id: true, name: true, phone: true } } } });
  if (!inv) notFound();
  if (inv.docType) redirect(`/fatura/alis/${inv.id}`); // alış / masraf belgeleri kendi sayfasında
  const lines = asLines(inv.lines);
  const t = invTotals(lines, discOf(inv));
  const fx = inv.currency !== "TRY";
  const m = (v: number) => (fx ? v.toLocaleString("tr-TR", { style: "currency", currency: inv.currency, minimumFractionDigits: 2 }) : tl(v));
  const [tc, gib, wh, wos, prj, cc, kf, kfOf, nowRate] = await Promise.all([
    turkcell(),
    inv.buyerTaxNo ? db.gibTaxpayer.findUnique({ where: { vkn: inv.buyerTaxNo } }) : null,
    inv.warehouseId ? db.warehouse.findUnique({ where: { id: inv.warehouseId }, select: { name: true } }) : null,
    db.workOrder.findMany({ where: { id: { in: jl(inv.workOrderIds) } }, select: { id: true, orderNo: true } }),
    inv.projectId ? db.project.findUnique({ where: { id: inv.projectId }, select: { id: true, name: true } }) : null,
    inv.costCenterId ? db.costCenter.findUnique({ where: { id: inv.costCenterId }, select: { name: true } }) : null,
    fx ? db.invoice.findFirst({ where: { kurFarkiOfId: inv.id, status: { not: "CANCELLED" } }, select: { id: true, docType: true, docNo: true, invoiceNo: true } }) : null,
    inv.kurFarkiOfId ? db.invoice.findUnique({ where: { id: inv.kurFarkiOfId }, select: { id: true, invoiceNo: true, docNo: true, docType: true } }) : null,
    fx ? rateOf(inv.currency) : null,
  ]);
  const saleIds = [...new Set(lines.map((l) => l.source ?? "").filter((s) => s.startsWith("SALE:")).map((s) => s.slice(5)))];
  const sales = saleIds.length ? await db.sale.findMany({ where: { id: { in: saleIds } }, select: { id: true, saleNo: true } }) : [];
  const returns = inv.type !== "IADE" ? await db.invoice.findMany({ where: { refInvoiceId: inv.id, type: "IADE", status: { not: "CANCELLED" } }, select: { id: true, invoiceNo: true, status: true, totals: true }, orderBy: { createdAt: "asc" } }) : [];
  const draft = inv.status === "DRAFT";
  // [MÜŞTERİ REVİZE 2026-12-17] satış faturasına elle personel hakedişi
  const seeEarn = inv.direction === "GIDEN" && can(me, "earnings.all", "earnings.pay");
  const editEarn = seeEarn && can(me, "earnings.pay") && (inv.status === "DRAFT" || inv.status === "SENT");
  const [earns, staff] = await Promise.all([
    seeEarn ? db.earning.findMany({ where: { invoiceId: inv.id }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "asc" } }) : [],
    editEarn ? db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : [],
  ]);
  const kind = draft ? (gib?.isTaxpayer ? "EFATURA" : "EARSIV") : inv.kind;
  // [2026-12-29] alıcının birden çok e-Fatura posta kutusu: kesimde hangisine gideceği seçilir, cari için hatırlanır
  const pk = draft && inv.buyerTaxNo ? await mailboxOptions("fatura", inv.buyerTaxNo) : { list: [], picked: null };
  const sentOut = inv.direction === "GIDEN" && viaIntegrator(inv.einvProvider);
  // [MÜŞTERİ 2026-12-28] Wolvox / GİB portalında kesilmiş, Sonka'da yalnız kaydedilen fatura
  const harici = inv.einvProvider === "HARICI";
  const day = (v: Date) => v.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
  const issue = can(me, "invoice.issue");
  // [MÜŞTERİ 2026-12-28] fatura kapama: ödenen ve kalan (TL)
  const pay = (await invoicePays(db, [inv])).get(inv.id) ?? null;
  const unsold = inv.status === "DRAFT" && inv.type === "IADE" ? await unsoldReturnCodes(db, asLines(inv.lines)) : []; // [MÜŞTERİ 2026-12-28] yalnız uyarı
  // [MÜŞTERİ 10b.18] Kesilmiş faturayı WhatsApp'la paylaş (süreli, salt-okunur PDF bağlantısı; resmi e-Fatura belgesi entegratörden gider)
  const shareable = inv.status === "SENT" && !!inv.invoiceNo && inv.direction === "GIDEN";
  const [shareLink, shareLogs, company] = shareable ? await Promise.all([
    appBaseUrl().then(async (b) => `${b}/belge/${await docShareToken("fatura", inv.id, 30)}`),
    db.docSendLog.findMany({ where: { refType: "Invoice", refId: inv.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    getSetting<string>("companyName", "Firma"),
  ]) : [null, [], ""];
  return (
    <>
      <PageHead title={draft ? "Taslak fatura" : `Fatura ${inv.invoiceNo ?? ""}`} sub={<>{inv.buyerName} · <span className={`badge ${INVOICE_BADGE[inv.status]}`}>{INVOICE_STATUS[inv.status]}</span>{inv.environment === "TEST" ? <> <span className="badge b-POSTPONED">TEST</span></> : null}{kind ? ` · ${INVOICE_KIND[kind]}` : ""}</>}>
        <a className="btn" href={`/fatura-pdf/${inv.id}`} target="_blank" rel="noreferrer">{draft ? "Önizleme" : "Görüntüle"}</a>
        <a className="btn" href={`/fatura-pdf/${inv.id}/indir`}>PDF indir</a>
        {draft && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn" href={`/fatura/yeni?id=${inv.id}`}>Düzenle</Link> : null}
        {inv.status === "SENT" && inv.type !== "IADE" && inv.direction === "GIDEN" && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn" href={`/fatura/yeni?iade=${inv.id}`}>İade faturası oluştur</Link> : null}
        <Link className="btn" href={draft ? "/fatura/taslaklar" : inv.kind === "EFATURA" ? "/fatura/giden" : "/fatura/e-arsiv"}>Listeye dön</Link>
      </PageHead>
      <div className="quote-view qv-side">
        <div>
          <Card title="Alıcı">
            <div className="grid g2 small">
              <div>Ad / unvan: <b>{inv.buyerName}</b>{inv.customer ? <> · <Link href={`/musteriler/${inv.customer.id}`}>müşteri kartı</Link></> : null}</div>
              <div>Vergi / TC no: <b>{inv.buyerTaxNo ?? "—"}</b>{inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}</div>
              <div style={{ gridColumn: "1 / -1" }}>Adres: <b>{inv.buyerAddress}</b></div>
              <div>Fatura tipi: <b>{INVOICE_TYPE[inv.type]}</b></div>
              <div>Depo: <b>{wh?.name ?? "—"}</b></div>
              <div>Belge no: <b>{inv.docNo ?? (draft ? "kesimde verilir" : "—")}</b></div>
              <div>Vade: <b>{inv.dueDate ? inv.dueDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"}</b></div>
              {inv.installmentCount > 1 ? <div style={{ gridColumn: "1 / -1" }}>Taksitler ({inv.installmentCount}, {inv.installmentMonths} ay arayla): {splitDue(t.payable, inv.dueDate, inv.installmentCount, inv.installmentMonths).map((p) => `${p.dueDate ? p.dueDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"} ${m(p.amount)}`).join(" · ")}</div> : null}
              {fx ? <div>Para birimi: <b>{inv.currency}</b> · kur <b>{n(inv.fxRate)}</b></div> : null}
              {prj ? <div>Proje: <b><Link href={`/projeler/${prj.id}`}>{prj.name}</Link></b></div> : null}
              {cc ? <div>Masraf merkezi: <b>{cc.name}</b></div> : null}
              {(() => { const si = asSaleInfo(inv.saleInfo); if (!si) return null; return <div style={{ gridColumn: "1 / -1" }}>{si.internet ? <>İnternet satışı: <b>{si.internet.web}</b> · {internetRows(si.internet).slice(1).map(([k, v]) => `${k}: ${v}`).join(" · ")}</> : <>e-Arşiv gönderim şekli: <b>{si.send === "ELEKTRONIK" ? "Elektronik" : "Kâğıt"}</b></>}</div>; })()}
              {inv.type === "IHRACAT" && inv.exportInfo ? <div style={{ gridColumn: "1 / -1" }}>İhracat: <b>{(inv.exportInfo as { incoterm?: string }).incoterm}</b> · {(inv.exportInfo as { country?: string }).country}</div> : null}
              {kfOf ? <div style={{ gridColumn: "1 / -1" }}>Kur farkı faturası: <Link href={kfOf.docType ? `/fatura/alis/${kfOf.id}` : `/fatura/${kfOf.id}`}>{kfOf.invoiceNo ?? kfOf.docNo ?? "fatura"}</Link> için</div> : null}
              {inv.note ? <div style={{ gridColumn: "1 / -1" }}>Açıklama: <b>{inv.note}</b></div> : null}
              {inv.type === "IADE" ? <div style={{ gridColumn: "1 / -1" }}>İade edilen fatura: <b>{inv.refInvoiceId ? <Link href={`/fatura/${inv.refInvoiceId}`}>{inv.refInvoiceNo ?? "fatura"}</Link> : inv.refInvoiceNo ?? "—"}</b>{inv.refInvoiceDate ? ` · ${inv.refInvoiceDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}</div> : null}
              {returns.length ? <div style={{ gridColumn: "1 / -1" }}>İade faturaları: {returns.map((r) => <Link key={r.id} href={`/fatura/${r.id}`} style={{ marginRight: 8 }}>{r.invoiceNo ?? "taslak"} ({m(totalsOf(r.totals).total)})</Link>)}</div> : null}
              {inv.issuedAt && !(draft && harici) ? <div>{harici || draft ? <>Fatura tarihi: <b>{day(inv.issuedAt)}</b></> : <>Kesim: <b>{inv.issuedAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</b></>}</div> : null}
              {inv.uuid ? <div>ETTN: <b className="small">{inv.uuid}</b></div> : null}
              {wos.length || sales.length ? <div style={{ gridColumn: "1 / -1" }}>Bağlı kayıt: {wos.map((w) => <Link key={w.id} href={`/is-emirleri/${w.id}`} style={{ marginRight: 8 }}>Servis #{w.orderNo}</Link>)}{sales.map((s) => <Link key={s.id} href={`/satis/${s.id}`} style={{ marginRight: 8 }}>Satış #{s.saleNo}</Link>)}</div> : null}
            </div>
          </Card>
          <Card title="Mal / hizmet">
            <Table head={["Mal / hizmet", "Miktar", "Birim fiyat", "KDV %", "İnd. %", "KDV", "Tutar"]} foot={<>
              <tr><th colSpan={6} className="r">Ara toplam</th><th className="r">{m(t.subtotal)}</th></tr>
              {t.discount ? <tr><th colSpan={6} className="r">Genel iskonto</th><th className="r">−{m(t.discount)}</th></tr> : null}
              <tr><th colSpan={6} className="r">KDV</th><th className="r">{m(t.vat)}</th></tr>
              <tr><th colSpan={6} className="r">Genel toplam</th><th className="r">{m(t.total)}</th></tr>
              {t.withholding ? <tr><th colSpan={6} className="r">Tevkifat (alıcı öder)</th><th className="r">−{m(t.withholding)}</th></tr> : null}
              {t.withholding ? <tr><th colSpan={6} className="r">Ödenecek</th><th className="r">{m(t.payable)}</th></tr> : null}
              {fx ? <tr><th colSpan={6} className="r">TL karşılığı</th><th className="r">{tl(t.payable * n(inv.fxRate))}</th></tr> : null}
              {pay ? <tr><th colSpan={6} className="r">Ödenen{pay.rest > 0.009 && inv.customerId && can(me, "cari.manage") ? <> · <Link href={`/musteriler/${inv.customerId}/cari?fatura=${inv.id}#tahsilat`}>Tahsilat al</Link></> : null}</th><th className="r">{m(pay.paid)}</th></tr> : null}
              {pay ? <tr><th colSpan={6} className="r">Kalan</th><th className="r">{pay.rest > 0.009 ? m(pay.rest) : "Kapandı"}</th></tr> : null}
            </>}>
              {lines.map((l, i) => { const c = t.rows[i]; const extra = [l.exemptionCode ? `istisna ${l.exemptionCode}` : "", l.withholdingCode ? `tevkifat ${l.withholdingCode} (${fracText(l.withholdingRate)}) ${m(c.withholding)}` : "", l.gtip ? `GTİP ${l.gtip}` : "", l.serials ? `Seri / lot: ${l.serials.replace(/\s*[\n,;]+\s*/g, ", ")}` : ""].filter(Boolean).join(" · "); return <tr key={i}><td>{l.name}{extra ? <div className="small muted">{extra}</div> : null}</td><td className="r">{l.quantity.toLocaleString("tr-TR")}{l.qty2 && l.unit2 ? <div className="small muted">{l.qty2.toLocaleString("tr-TR")} {l.unit2}</div> : null}</td><td className="r">{m(l.unitPrice)}</td><td className="r">{l.vatRate}</td><td className="r">{l.discountText ? <span title={`%${(Math.round(l.discountPct * 100) / 100).toLocaleString("tr-TR")}`}>{l.discountText}</span> : l.discountPct ? (Math.round(l.discountPct * 100) / 100).toLocaleString("tr-TR") : ""}</td><td className="r">{m(c.vat)}</td><td className="r">{m(c.gross)}</td></tr>; })}
            </Table>
          </Card>
        </div>
        <div>
          {draft && issue ? (
            <Card title={harici ? "Faturayı kaydet" : "Faturayı kes"}>
              {unsold.length ? <div className="warnbox">{unsold.join("; ")} numarası Sonka&apos;da satılanlar arasında yok (Wolvox döneminde satılmış olabilir). Kesilince stoğa girer.</div> : null}
              {harici ? (
                <KeepForm action={issueInvoice} className="form-grid">
                  <input type="hidden" name="id" value={inv.id} />
                  <p className="small wide">Başka yerde kesildi: <b>{inv.invoiceNo}</b>{inv.issuedAt ? <> · <b>{day(inv.issuedAt)}</b></> : null}. Entegratöre gönderilmez; kaydedilince cari ve stoğa bu tarihle işlenir. Numarayı ya da tarihi değiştirmek için Düzenle.</p>
                  <label className="f wide"><span><input type="checkbox" name="ack" required /> Alıcı bilgilerini ve tutarları kontrol ettim</span></label>
                  <div className="wide"><Submit className="primary">Faturayı kaydet</Submit></div>
                </KeepForm>
              ) : !tc.active ? <div className="flash err">e-Fatura / e-Arşiv kapalı; fatura kesilemez. <a href="/ayarlar/entegrasyonlar/e-fatura">Ayarlar → e-Fatura / e-Arşiv</a></div> : (
                <KeepForm action={issueInvoice} className="form-grid">
                  <input type="hidden" name="id" value={inv.id} />
                  {tc.mode === "AKTIF" ? (
                    <p className="small wide">Kesimde alıcının e-Fatura mükellefiyeti {PROVIDER_TO[tc.provider]} sorulur: mükellefse e-Fatura, değilse e-Arşiv kesilir{gib ? ` (son sorgu: ${gib.isTaxpayer ? "e-Fatura" : "e-Arşiv"})` : ""}. Fatura Sonka&apos;da kesilip {PROVIDER_TO[tc.provider]} gönderilir; gönderim hatası kaydı geri almaz. Ortam: <b>{tc.env === "LIVE" ? "CANLI (resmi fatura)" : "entegratörün test ortamı (resmi değil)"}</b>.</p>
                  ) : (
                    <p className="small wide">{gib?.isTaxpayer ? "Alıcı e-Fatura mükellefi listesinde: e-Fatura kesilir." : "Alıcı e-Fatura mükellefi listesinde değil: e-Arşiv kesilir."} <b>Deneme kesimi</b>: entegratöre gitmez, resmi değildir; cari ve stok kaydı yapılır.</p>
                  )}
                  {tc.mode === "AKTIF" && pk.list.length > 1 ? (
                    <label className="f wide"><span>Alıcının posta kutusu ({pk.list.length} kutu var)</span>
                      <select name="pkAlias" defaultValue={pk.picked ?? ""} required>
                        {pk.picked ? null : <option value="" disabled>Seçin</option>}
                        {pk.list.map((a) => <option key={a} value={a}>{a.replace(/^urn:mail:/i, "")}</option>)}
                      </select>
                    </label>
                  ) : null}
                  <label className="f wide"><span><input type="checkbox" name="ack" required /> Alıcı bilgilerini ve tutarları kontrol ettim</span></label>
                  <div className="wide"><Submit className="primary">{kind === "EFATURA" ? "Faturayı kes (e-Fatura)" : "Faturayı kes (e-Arşiv)"}</Submit></div>
                </KeepForm>
              )}
              <KeepForm action={deleteInvoiceDraft} style={{ marginTop: 10 }}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></KeepForm>
            </Card>
          ) : draft && can(me, "invoice.draft") ? (
            <Card title="Taslak">
              <p className="small muted">Faturayı kesme yetkisi olan kişi bu taslağı keser.</p>
              <KeepForm action={deleteInvoiceDraft}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></KeepForm>
            </Card>
          ) : null}
          {inv.status === "SENT" && issue ? (
            <Card title={inv.kind === "EARSIV" && !harici ? "e-Arşiv iptal" : "İptal"}>
              <KeepForm action={cancelInvoice} className="form-grid">
                {pay && pay.linked > 0.009 ? <div className="warnbox wide">Bu faturaya bağlı {m(pay.linked)} {"tahsilat"} var. Fatura iptal edilince bu para carinin hesabında kalır.</div> : null}
                <input type="hidden" name="id" value={inv.id} />
                {harici ? (
                  <>
                    <p className="small wide">Bu fatura başka yerde kesildi: orada (Wolvox, GİB portalı) iptal edin, sonra burada kaydı iptal edin. Cari ve stok geri alınır.</p>
                    <label className="f wide"><span><input type="checkbox" name="ack" required /> Bu faturanın kaydını iptal etmek istiyorum</span></label>
                    <div className="wide"><Submit className="danger" confirm="Fatura kaydı iptal edilsin mi?">Kaydı iptal et</Submit></div>
                  </>
                ) : inv.kind === "EARSIV" ? (
                  <>
                    {sentOut && inv.einvStatus === "GONDERILDI" && inv.environment === "LIVE" ? (
                      <>
                        <p className="small wide">Bu fatura {PROVIDER_TO[inv.einvProvider!] ?? "Entegratöre"} gönderildi. Sonka entegratörde iptal yapmaz: önce {tc.portalUrl ? <a href={tc.portalUrl} target="_blank" rel="noreferrer">{PROVIDER_LABEL[inv.einvProvider!]} portalından</a> : `${PROVIDER_LABEL[inv.einvProvider!]} portalından`} iptal edin, sonra burada kaydı iptal edin.</p>
                        <label className="f wide"><span><input type="checkbox" name="portalAck" required /> Portaldan iptal ettim</span></label>
                      </>
                    ) : null}
                    <label className="f wide"><span><input type="checkbox" name="ack" required /> Bu e-Arşiv faturasını iptal etmek istiyorum</span></label>
                    <div className="wide"><Submit className="danger" confirm="e-Arşiv iptal edilsin mi?">e-Arşiv iptal et</Submit></div>
                  </>
                ) : (
                  <>
                    <p className="small wide">e-Fatura sistemden iptal edilemez: alıcı reddetmeli ya da GİB iptal portalından iptal edilmeli. Sonra burada işaretleyin.</p>
                    <label className="f wide"><span><input type="checkbox" name="ack" required /> Fatura alıcı tarafından reddedildi ya da GİB portalından iptal edildi</span></label>
                    {sentOut && inv.einvStatus === "GONDERILDI" && inv.environment === "LIVE" ? <input type="hidden" name="portalAck" value="on" /> : null}
                    <div className="wide"><Submit className="danger" confirm="İptal olarak işaretlensin mi?">İptal olarak işaretle</Submit></div>
                  </>
                )}
                <p className="small muted wide">Bağlı servisler ve satışlar yeniden Bekleyenler sayfasındaki &quot;Faturası kesilmeyenler&quot; listesine döner.</p>
              </KeepForm>
            </Card>
          ) : null}
          {inv.status === "ERROR" && issue ? (
            <Card title="Hatalı fatura">
              {inv.errorMessage ? <p className="small">{inv.errorMessage}</p> : null}
              <KeepForm action={cancelInvoice}><input type="hidden" name="id" value={inv.id} /><input type="hidden" name="ack" value="on" /><Submit>Kapat</Submit></KeepForm>
            </Card>
          ) : null}
          {sentOut && inv.status !== "DRAFT" ? (
            <Card title="e-Fatura gönderimi">
              <div className="small">
                <div>Entegratör: <b>{PROVIDER_LABEL[inv.einvProvider!]}</b>{inv.environment === "TEST" ? " · test ortamı (resmi değil)" : ""}</div>
                <div>Gönderim: <span className={`badge ${inv.einvStatus === "GONDERILDI" ? "b-COMPLETED" : inv.einvStatus === "HATA" ? "b-POSTPONED" : "b-CENTER"}`}>{EINV_STATUS[inv.einvStatus ?? "BEKLIYOR"]}</span>{inv.einvSentAt ? ` · ${inv.einvSentAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}</div>
                {inv.einvGibStatus ? <div>Entegratördeki durum: <b>{einvStatusTr(inv.einvGibStatus)}</b></div> : null}
                {inv.kind === "EFATURA" && inv.scenario ? <div>Senaryo: <b>{inv.scenario === "TICARI" ? "Ticari" : "Temel"}</b></div> : null}
                {inv.einvStatus === "HATA" && inv.errorMessage ? <div className="flash err" style={{ marginTop: 6 }}>{inv.errorMessage}</div> : null}
              </div>
              <div className="inline" style={{ marginTop: 8 }}>
                {issue && inv.status === "SENT" && inv.einvStatus !== "GONDERILDI" ? <KeepForm action={resendInvoice}><input type="hidden" name="id" value={inv.id} /><Submit className="primary">Yeniden gönder</Submit></KeepForm> : null}
                {issue ? <KeepForm action={refreshInvoiceStatus}><input type="hidden" name="id" value={inv.id} /><Submit>Durumu sorgula</Submit></KeepForm> : null}
                {inv.einvStatus === "GONDERILDI" ? <><a className="btn" href={`/fatura-pdf/${inv.id}/entegrator?tur=pdf`}>Resmi PDF</a><a className="btn" href={`/fatura-pdf/${inv.id}/entegrator?tur=xml`}>UBL XML</a></> : null}
              </div>
              {inv.einvStatus !== "GONDERILDI" ? <p className="small muted" style={{ marginTop: 6 }}>Yeniden gönderim aynı ETTN ile yapılır; önce entegratöre sorulur, fatura ulaşmışsa ikinci kez gönderilmez.</p> : null}
            </Card>
          ) : !draft && inv.status !== "CANCELLED" && inv.einvProvider === "SIMULASYON" ? <Stub>Bu fatura deneme kesimiyle kesildi; entegratöre gönderilmedi, resmi değildir.</Stub>
            : !draft && harici ? <Stub>Başka yerde kesildi (Wolvox, GİB portalı). Sonka&apos;da yalnız kaydedildi; entegratöre gönderilmedi, resmi belge kesildiği yerdedir.</Stub> : null}
          {fx && inv.status === "SENT" && can(me, "invoice.draft", "invoice.issue") ? (
            <Card title="Kur farkı">
              {kf ? <p className="small">Kur farkı faturası açıldı: <Link href={kf.docType ? `/fatura/alis/${kf.id}` : `/fatura/${kf.id}`}>{kf.invoiceNo ?? kf.docNo ?? "taslak"}</Link></p> : (
                <KeepForm action={makeKurFarki} className="form-grid">
                  <input type="hidden" name="id" value={inv.id} />
                  <label className="f">Tahsilat günü kuru (1 {inv.currency})<NumInput kind="rate" name="rate" defaultValue={nowRate ? String(nowRate) : ""} required /></label>
                  <p className="small muted wide">Fatura kuru {n(inv.fxRate)}. Fark kur yükselişindeyse müşteriye satış faturası, düşüşteyse müşterinin keseceği fatura için masraf taslağı açılır (fark KDV dahil, %20).</p>
                  <div className="wide"><Submit>Kur farkı taslağı aç</Submit></div>
                </KeepForm>
              )}
            </Card>
          ) : null}
          {inv.status === "SENT" && issue ? (
            <Card title="İtiraz">
              {inv.objectionStatus ? <p className="small">Durum: <b>{{ ACIK: "Açık", KABUL: "Kabul edildi", RED: "Reddedildi" }[inv.objectionStatus] ?? inv.objectionStatus}</b>{inv.objectionAt ? ` · ${fmtDate(inv.objectionAt)}` : ""}{inv.objectionNote ? ` · ${inv.objectionNote}` : ""}</p> : null}
              <KeepForm action={saveObjection} className="form-grid">
                <input type="hidden" name="id" value={inv.id} />
                <label className="f">Durum<select name="status" defaultValue={inv.objectionStatus ?? "ACIK"}><option value="ACIK">Açık</option><option value="KABUL">Kabul edildi</option><option value="RED">Reddedildi</option><option value="">İtiraz yok (kaldır)</option></select></label>
                <label className="f wide">Açıklama<input name="note" defaultValue={inv.objectionNote ?? ""} placeholder="Alıcının itirazı ve sonucu" /></label>
                <div className="wide"><Submit>İtirazı kaydet</Submit></div>
              </KeepForm>
            </Card>
          ) : null}
          {shareable && shareLink ? (
            <Card title="WhatsApp ile paylaş">
              <DocWhatsApp phone={inv.customer?.phone ?? null} text={`Merhaba ${inv.buyerName}, ${company} faturanız (${inv.invoiceNo}): ${shareLink}`} log={logInvoiceWhatsApp.bind(null, inv.id)} />
              <p className="small muted">Bağlantı 30 gün geçerlidir; yalnız bu faturanın çıktısını gösterir.</p>
              <RevokeDocLinks kind="fatura" id={inv.id} />
              {shareLogs.length ? <div className="small">{shareLogs.map((l) => <div key={l.id}>{l.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })} · {l.to ?? "—"} · {SEND_STATUS[l.status] ?? l.status}</div>)}</div> : null}
            </Card>
          ) : null}
          {seeEarn && (earns.length || editEarn) ? (
            <Card title="Personel hakedişi">
              {earns.length ? (
                <div className="small" style={{ marginBottom: 8 }}>
                  {earns.map((e) => (
                    <div key={e.id} className="inline" style={{ justifyContent: "space-between", marginBottom: 4 }}>
                      <span><b>{e.user?.name ?? "—"}</b> · {tl(e.amount)} · {e.status === "PAID" ? "ödendi" : "bekliyor"}{e.note ? <span className="muted"> · {e.note}</span> : null}</span>
                      {editEarn && e.status === "PENDING" ? <KeepForm action={removeInvoiceEarning}><input type="hidden" name="id" value={e.id} /><Submit className="sm danger" confirm="Hakediş silinsin mi?">Sil</Submit></KeepForm> : null}
                    </div>
                  ))}
                  <div>Toplam: <b>{tl(earns.reduce((a, e) => a + n(e.amount), 0))}</b> · <Link href="/finans/hakedisler">Hakedişler</Link></div>
                </div>
              ) : null}
              {editEarn ? (
                <KeepForm action={addInvoiceEarning} className="form-grid">
                  <input type="hidden" name="invoiceId" value={inv.id} />
                  <label className="f">Personel<select name="userId" required defaultValue=""><option value="" disabled>Seçin</option>{staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
                  <label className="f">Tutar (TL)<NumInput kind="money" name="amount" required /></label>
                  <label className="f wide">Açıklama<input name="note" maxLength={200} placeholder="Boş bırakılırsa fatura no ve alıcı yazılır" /></label>
                  <div className="wide"><Submit>Hakediş ekle</Submit></div>
                  <p className="small muted wide">Hakediş o kişinin Hakedişler listesinde bekler, ödemesi oradan yapılır. Taslak silinir ya da fatura iptal edilirse bekleyen hakediş de silinir.</p>
                </KeepForm>
              ) : null}
            </Card>
          ) : null}
          {inv.status === "CANCELLED" && inv.cancelledAt ? <p className="small muted">İptal: {fmtDate(inv.cancelledAt)}</p> : null}
        </div>
      </div>
    </>
  );
}
