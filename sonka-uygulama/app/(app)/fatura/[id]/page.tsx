import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n } from "@/lib/format";
import { lineCalc } from "@/lib/quoteCalc";
import { asLines, invTotals, turkcell, INVOICE_STATUS, INVOICE_BADGE, INVOICE_TYPE, INVOICE_KIND } from "@/lib/invoice";
import { fmtDate } from "@/lib/rental";
import { issueInvoice, cancelInvoice, deleteInvoiceDraft } from "@/app/actions/invoices";

export default async function FaturaDetay({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id }, include: { customer: { select: { id: true, name: true } } } });
  if (!inv) notFound();
  if (inv.docType) redirect(`/fatura/alis/${inv.id}`); // alış / masraf belgeleri kendi sayfasında
  const lines = asLines(inv.lines);
  const t = invTotals(lines);
  const [tc, gib, wh, wos] = await Promise.all([
    turkcell(),
    inv.buyerTaxNo ? db.gibTaxpayer.findUnique({ where: { vkn: inv.buyerTaxNo } }) : null,
    inv.warehouseId ? db.warehouse.findUnique({ where: { id: inv.warehouseId }, select: { name: true } }) : null,
    db.workOrder.findMany({ where: { id: { in: inv.workOrderIds } }, select: { id: true, orderNo: true } }),
  ]);
  const saleIds = [...new Set(lines.map((l) => l.source ?? "").filter((s) => s.startsWith("SALE:")).map((s) => s.slice(5)))];
  const sales = saleIds.length ? await db.sale.findMany({ where: { id: { in: saleIds } }, select: { id: true, saleNo: true } }) : [];
  const returns = inv.type !== "IADE" ? await db.invoice.findMany({ where: { refInvoiceId: inv.id, type: "IADE", status: { not: "CANCELLED" } }, select: { id: true, invoiceNo: true, status: true, totals: true }, orderBy: { createdAt: "asc" } }) : [];
  const draft = inv.status === "DRAFT";
  const kind = draft ? (gib ? "EFATURA" : "EARSIV") : inv.kind;
  const issue = can(me, "invoice.issue");
  return (
    <>
      <PageHead title={draft ? "Taslak fatura" : `Fatura ${inv.invoiceNo ?? ""}`} sub={<>{inv.buyerName} · <span className={`badge ${INVOICE_BADGE[inv.status]}`}>{INVOICE_STATUS[inv.status]}</span>{inv.environment === "TEST" ? <> <span className="badge b-POSTPONED">TEST</span></> : null}{kind ? ` · ${INVOICE_KIND[kind]}` : ""}</>}>
        <a className="btn" href={`/fatura-pdf/${inv.id}`} target="_blank" rel="noreferrer">{draft ? "Önizleme" : "Görüntüle"}</a>
        <a className="btn" href={`/fatura-pdf/${inv.id}/indir`}>PDF indir</a>
        {draft && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn" href={`/fatura/yeni?id=${inv.id}`}>Düzenle</Link> : null}
        {inv.status === "SENT" && inv.type !== "IADE" && inv.direction === "GIDEN" && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn" href={`/fatura/yeni?iade=${inv.id}`}>İade faturası oluştur</Link> : null}
        <Link className="btn" href={draft ? "/fatura/taslaklar" : inv.kind === "EFATURA" ? "/fatura/giden" : "/fatura/e-arsiv"}>Listeye dön</Link>
      </PageHead>
      <div className="quote-view" style={{ gridTemplateColumns: "1fr minmax(280px, 380px)" }}>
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
              {inv.note ? <div style={{ gridColumn: "1 / -1" }}>Açıklama: <b>{inv.note}</b></div> : null}
              {inv.type === "IADE" ? <div style={{ gridColumn: "1 / -1" }}>İade edilen fatura: <b>{inv.refInvoiceId ? <Link href={`/fatura/${inv.refInvoiceId}`}>{inv.refInvoiceNo ?? "fatura"}</Link> : inv.refInvoiceNo ?? "—"}</b>{inv.refInvoiceDate ? ` · ${inv.refInvoiceDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}</div> : null}
              {returns.length ? <div style={{ gridColumn: "1 / -1" }}>İade faturaları: {returns.map((r) => <Link key={r.id} href={`/fatura/${r.id}`} style={{ marginRight: 8 }}>{r.invoiceNo ?? "taslak"} ({tl(n((r.totals as { total?: number } | null)?.total ?? 0))})</Link>)}</div> : null}
              {inv.issuedAt ? <div>Kesim: <b>{inv.issuedAt.toLocaleString("tr-TR")}</b></div> : null}
              {inv.uuid ? <div>ETTN: <b className="small">{inv.uuid}</b></div> : null}
              {wos.length || sales.length ? <div style={{ gridColumn: "1 / -1" }}>Bağlı kayıt: {wos.map((w) => <Link key={w.id} href={`/is-emirleri/${w.id}`} style={{ marginRight: 8 }}>İş #{w.orderNo}</Link>)}{sales.map((s) => <Link key={s.id} href={`/satis/${s.id}`} style={{ marginRight: 8 }}>Satış #{s.saleNo}</Link>)}</div> : null}
            </div>
          </Card>
          <Card title="Mal / hizmet">
            <Table head={["Mal / hizmet", "Miktar", "Birim fiyat", "KDV %", "İnd. %", "KDV", "Tutar"]} foot={<>
              <tr><th colSpan={6} className="r">Ara toplam</th><th className="r">{tl(t.subtotal)}</th></tr>
              <tr><th colSpan={6} className="r">KDV</th><th className="r">{tl(t.vat)}</th></tr>
              <tr><th colSpan={6} className="r">Genel toplam</th><th className="r">{tl(t.total)}</th></tr>
            </>}>
              {lines.map((l, i) => { const c = lineCalc(l, false); return <tr key={i}><td>{l.name}</td><td className="r">{l.quantity.toLocaleString("tr-TR")}</td><td className="r">{tl(l.unitPrice)}</td><td className="r">{l.vatRate}</td><td className="r">{l.discountPct || ""}</td><td className="r">{tl(c.vat)}</td><td className="r">{tl(c.gross)}</td></tr>; })}
            </Table>
          </Card>
        </div>
        <div>
          {draft && issue ? (
            <Card title="Faturayı kes">
              {!tc.active ? <div className="flash err">Turkcell e-Fatura bağlantısı pasif; fatura kesilemez.</div> : (
                <form action={issueInvoice} className="form-grid">
                  <input type="hidden" name="id" value={inv.id} />
                  <p className="small wide">{gib ? "Alıcı GİB e-Fatura listesinde: e-Fatura kesilir." : "Alıcı GİB e-Fatura listesinde değil: e-Arşiv kesilir."} Ortam: <b>{tc.env === "LIVE" ? "CANLI" : "TEST"}</b>{tc.env === "TEST" ? " (resmi değil, kontör harcamaz, stoktan düşmez)" : ""}.</p>
                  <label className="f wide"><span><input type="checkbox" name="ack" required /> Alıcı bilgilerini ve tutarları kontrol ettim</span></label>
                  <div className="wide"><Submit className="primary">{kind === "EFATURA" ? "Faturayı kes (e-Fatura)" : "Faturayı kes (e-Arşiv)"}</Submit></div>
                </form>
              )}
              <form action={deleteInvoiceDraft} style={{ marginTop: 10 }}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></form>
            </Card>
          ) : draft && can(me, "invoice.draft") ? (
            <Card title="Taslak">
              <p className="small muted">Faturayı kesme yetkisi olan kişi bu taslağı keser.</p>
              <form action={deleteInvoiceDraft}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></form>
            </Card>
          ) : null}
          {inv.status === "SENT" && issue ? (
            <Card title={inv.kind === "EARSIV" ? "e-Arşiv iptal" : "İptal"}>
              <form action={cancelInvoice} className="form-grid">
                <input type="hidden" name="id" value={inv.id} />
                {inv.kind === "EARSIV" ? (
                  <>
                    <label className="f wide"><span><input type="checkbox" name="ack" required /> Bu e-Arşiv faturasını iptal etmek istiyorum</span></label>
                    <div className="wide"><Submit className="danger" confirm="e-Arşiv iptal edilsin mi?">e-Arşiv iptal et</Submit></div>
                  </>
                ) : (
                  <>
                    <p className="small wide">e-Fatura sistemden iptal edilemez: alıcı reddetmeli ya da GİB iptal portalından iptal edilmeli. Sonra burada işaretleyin.</p>
                    <label className="f wide"><span><input type="checkbox" name="ack" required /> Fatura alıcı tarafından reddedildi ya da GİB portalından iptal edildi</span></label>
                    <div className="wide"><Submit className="danger" confirm="İptal olarak işaretlensin mi?">İptal olarak işaretle</Submit></div>
                  </>
                )}
                <p className="small muted wide">Bağlı iş emirleri ve satışlar yeniden &quot;Fatura kesilecekler&quot; listesine döner.</p>
              </form>
            </Card>
          ) : null}
          {inv.status === "ERROR" && issue ? (
            <Card title="Hatalı fatura">
              {inv.errorMessage ? <p className="small">{inv.errorMessage}</p> : null}
              <form action={cancelInvoice}><input type="hidden" name="id" value={inv.id} /><input type="hidden" name="ack" value="on" /><Submit>Kapat</Submit></form>
            </Card>
          ) : null}
          {!draft && inv.status !== "CANCELLED" ? <Stub>&quot;Durumu sorgula&quot; Turkcell&apos;e sorar; kopyada bu bağlantı yok.</Stub> : null}
          {inv.status === "CANCELLED" && inv.cancelledAt ? <p className="small muted">İptal: {fmtDate(inv.cancelledAt)}</p> : null}
        </div>
      </div>
    </>
  );
}
