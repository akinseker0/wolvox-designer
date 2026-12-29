import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { RevokeDocLinks } from "@/components/revoke-links";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { money, tl, n, qty, isoDate } from "@/lib/format";
import { payoutSources } from "@/lib/finance";
import { ORDER_STATUS, ORDER_BADGE, doneQty, remainingQty, toInvoiceQty, returnableQty } from "@/lib/order";
import { orderInclude, orderTotals } from "@/lib/orderData";
import { companyInfo } from "@/lib/quoteData";
import { docShareToken, SEND_STATUS } from "@/lib/docSend";
import { appBaseUrl } from "@/lib/pay/core";
import { cancelOrder, cancelOrderLineQty, reopenOrder, deleteOrder, logOrderWhatsApp } from "@/app/actions/orders";
import { addCariMovement } from "@/app/actions/cari";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function Siparis({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePerm("orders.manage");
  const { id } = await params;
  const o = await db.salesOrder.findUnique({ where: { id }, include: { ...orderInclude, quote: { select: { id: true, quoteNo: true, revisionNo: true } } } });
  if (!o) notFound();
  const lineIds = o.lines.map((l) => l.id);
  const cariManage = can(me, "cari.manage");
  const wbs = await db.waybill.findMany({ where: { salesOrderId: o.id }, orderBy: { date: "asc" }, select: { id: true, docNo: true, status: true, lines: { select: { id: true } } } });
  const wbLineIds = wbs.flatMap((w) => w.lines.map((l) => l.id));
  const [advances, prods, invoices, logs, recipes, co, base, sources] = await Promise.all([
    db.accountMovement.findMany({ where: { salesOrderId: o.id }, orderBy: { date: "asc" }, select: { id: true, date: true, credit: true, debit: true, docNo: true } }),
    db.production.findMany({ where: { salesOrderLineId: { in: lineIds } }, select: { id: true, docNo: true, salesOrderLineId: true, netQty: true, cancelledAt: true } }),
    db.invoiceLine.findMany({ where: { source: { in: [...lineIds.map((x) => `SO:${x}`), ...lineIds.map((x) => `SOR:${x}`), ...wbLineIds.map((x) => `WB:${x}`)] } }, select: { invoice: { select: { id: true, invoiceNo: true, docNo: true, status: true, type: true } } } }),
    db.docSendLog.findMany({ where: { refType: "SalesOrder", refId: o.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.recipe.findMany({ where: { productId: { in: o.lines.map((l) => l.productId).filter((x): x is string => !!x) }, active: true }, select: { productId: true } }),
    companyInfo(), appBaseUrl(),
    cariManage ? payoutSources() : Promise.resolve([]),
  ]);
  const t = orderTotals(o);
  const adv = advances.reduce((a, m) => a + n(m.credit) - n(m.debit), 0);
  const hasRecipe = new Set(recipes.map((r) => r.productId));
  const invs = [...new Map(invoices.map((x) => [x.invoice.id, x.invoice])).values()];
  const canInvoice = !o.cancelledAt && o.lines.some((l) => toInvoiceQty(l) > 0) && can(me, "invoice.draft", "invoice.issue");
  const canReturn = o.lines.some((l) => returnableQty(l) > 0) && can(me, "invoice.draft", "invoice.issue");
  const anyReturn = o.lines.some((l) => n(l.returnedQty) > 0);
  const canShip = !o.cancelledAt && o.lines.some((l) => remainingQty(l) > 0) && can(me, "waybills.manage");
  const editable = !o.cancelledAt && o.lines.every((l) => doneQty(l) === 0 && n(l.cancelledQty) === 0);
  const link = `${base}/belge/${await docShareToken("siparis", o.id)}`;
  const wa = `Merhaba ${o.customer.name}, ${co.name} olarak ${o.docNo} numaralı siparişinizi aldık. Toplam ${money(t.total, o.currency)}${o.deliveryDate ? `, teslim tarihi ${o.deliveryDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}. Sipariş formu: ${link}`;
  return (
    <>
      <PageHead title={`Sipariş ${o.docNo}`} sub={<><Link href={`/musteriler/${o.customer.id}`}>{o.customer.name}</Link> · <b>{money(t.total, o.currency)}</b>{o.currency !== "TRY" && o.fxRate ? ` (${tl(t.total * n(o.fxRate))})` : ""} · <span className={`badge ${ORDER_BADGE[o.status] ?? ""}`}>{ORDER_STATUS[o.status] ?? o.status}</span></>}>
        <Link className="btn" href="/siparisler">Satış siparişleri</Link>
        <a className="btn" href={`/siparis-pdf/${o.id}/indir`}>PDF indir</a>
        {editable ? <Link className="btn" href={`/siparisler/${o.id}/duzenle`}>Düzenle</Link> : null}
        {canShip ? <Link className="btn" href={`/irsaliye/yeni?siparis=${o.id}`}>İrsaliye kes</Link> : null}
        {canReturn ? <Link className="btn" href={`/fatura/yeni?siparisIade=${o.id}`}>İade faturası</Link> : null}
        {canInvoice ? <Link className="btn primary" href={`/fatura/yeni?siparis=${o.id}`}>Fatura oluştur</Link> : null}
      </PageHead>
      <Card>
        <div className="kv">
          <span>Sipariş tarihi</span><b>{o.date.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</b>
          <span>Teslim tarihi</span><b>{o.deliveryDate ? o.deliveryDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"}</b>
          {o.quote ? <><span>Teklif</span><b><Link href={`/teklifler/${o.quote.id}`}>#{o.quote.quoteNo}{o.quote.revisionNo ? `-R${o.quote.revisionNo}` : ""}</Link></b></> : null}
          {o.shipAddress ? <><span>Sevk adresi</span><b>{o.shipAddress}</b></> : null}
          {o.paymentTerms ? <><span>Ödeme koşulları</span><b>{o.paymentTerms}</b></> : null}
          {o.deliveryTerms ? <><span>Teslimat koşulları</span><b>{o.deliveryTerms}</b></> : null}
          {o.note ? <><span>Not</span><b>{o.note}</b></> : null}
          <span>Alınan avans</span><b>{tl(adv)}</b>
          {o.cancelReason ? <><span>İptal nedeni</span><b>{o.cancelReason}</b></> : null}
          {wbs.length ? <><span>İrsaliyeler</span><b>{wbs.map((w) => <Link key={w.id} href={`/irsaliye/${w.id}`} style={{ marginRight: 6 }}>{w.docNo}{w.status === "IPTAL" ? " (iptal)" : ""}</Link>)}</b></> : null}
          {invs.length ? <><span>Faturalar</span><b>{invs.map((i) => <Link key={i.id} href={`/fatura/${i.id}`} style={{ marginRight: 6 }}>{i.type === "IADE" ? "İade " : ""}{i.invoiceNo ?? i.docNo ?? "taslak"}{i.status === "DRAFT" ? " (taslak)" : i.status === "CANCELLED" ? " (iptal)" : ""}</Link>)}</b></> : null}
        </div>
      </Card>
      <Card title="Kalemler">
        <Table head={["Ürün / hizmet", "Sipariş", "Sevk edilen", "Faturalanan", ...(anyReturn ? ["İade edilen"] : []), "İptal", "Sevk bekleyen", "Birim fiyat", ""]}>
          {o.lines.map((l) => {
            const left = remainingQty(l);
            const ps = prods.filter((p) => p.salesOrderLineId === l.id && !p.cancelledAt);
            return (
              <tr key={l.id}>
                <td>{l.name}{l.description ? <div className="small muted">{l.description}</div> : null}{ps.length ? <div className="small">Üretim: {ps.map((p) => <Link key={p.id} href={`/stok/uretim/${p.id}`} style={{ marginRight: 4 }}>{p.docNo}</Link>)}</div> : null}</td>
                <td className="r">{qty(n(l.quantity))} {l.unit ?? ""}</td>
                <td className="r">{qty(doneQty(l))}{n(l.deliveredQty) > 0 ? <div className="small muted">{qty(n(l.deliveredQty))} irsaliyeyle</div> : null}</td>
                <td className="r">{qty(n(l.invoicedQty))}</td>
                {anyReturn ? <td className="r">{n(l.returnedQty) ? qty(n(l.returnedQty)) : "—"}</td> : null}
                <td className="r">{n(l.cancelledQty) ? qty(n(l.cancelledQty)) : "—"}</td>
                <td className="r"><b>{qty(left)}</b></td>
                <td className="r">{money(n(l.unitPrice), o.currency)}</td>
                <td>
                  {left > 0 && !o.cancelledAt ? (
                    <div className="inline">
                      {l.productId && hasRecipe.has(l.productId) && can(me, "stock.manage") ? <Link className="btn sm" href={`/stok/uretim/yeni?siparis=${l.id}&miktar=${left}`}>Üret</Link> : null}
                      <KeepForm action={cancelOrderLineQty} className="inline">
                        <input type="hidden" name="lineId" value={l.id} />
                        <NumInput kind="qty" name="qty" min="0" max={left} defaultValue={left} style={{ width: 80 }} />
                        <Submit className="sm" confirm="Bu miktar siparişten iptal edilsin mi?">İptal et</Submit>
                      </KeepForm>
                    </div>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </Table>
        <p className="small muted">Stok irsaliye ya da doğrudan fatura kesilince düşer. İrsaliyeyle giden mal, faturası irsaliyeden kesilene kadar &quot;Faturalanmamış irsaliyeler&quot; listesinde durur.</p>
      </Card>
      <div className="quote-view">
        <div>
          {!o.cancelledAt && cariManage ? (
            <Card title="Avans al">
              <KeepForm action={addCariMovement} className="form-grid">
                <input type="hidden" name="customerId" value={o.customerId} />
                <input type="hidden" name="salesOrderId" value={o.id} />
                <input type="hidden" name="kind" value="CARI_TAHSILAT" />
                <input type="hidden" name="back" value={`/siparisler/${o.id}`} />
                <label className="f">Tutar (TL)<NumInput kind="money" name="amount" min="0.01" required /></label>
                <label className="f">Tarih<input type="date" name="date" defaultValue={isoDate(new Date())} /></label>
                <label className="f wide">Kasa / banka<select name="source" required defaultValue={sources[0]?.id ?? ""}>{sources.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
                <div className="wide"><Submit>Avansı kaydet</Submit></div>
              </KeepForm>
              {advances.length ? <p className="small">{advances.map((a) => `${a.date.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} ${tl(n(a.credit))}`).join(" · ")}</p> : null}
              <p className="small muted">Avans müşterinin cari hesabına alacak yazılır; fatura kesilince bakiyeden düşer.</p>
            </Card>
          ) : null}
          <Card title="WhatsApp">
            <DocWhatsApp phone={o.customer.phone} text={wa} log={logOrderWhatsApp.bind(null, o.id)} />
            <RevokeDocLinks kind="siparis" id={o.id} />
          </Card>
          {logs.length ? (
            <Card title="Gönderim geçmişi">
              <Table head={["Tarih", "Kanal", "Alıcı", "Durum"]}>
                {logs.map((l) => <tr key={l.id}><td>{l.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</td><td>{l.channel === "WHATSAPP" ? "WhatsApp" : "E-posta"}</td><td>{l.to ?? "—"}</td><td>{SEND_STATUS[l.status] ?? l.status}</td></tr>)}
              </Table>
            </Card>
          ) : null}
        </div>
        <div>
          {o.cancelledAt ? (
            <Card title="İptal edildi">
              <KeepForm action={reopenOrder}><input type="hidden" name="id" value={o.id} /><Submit confirm="Sipariş yeniden açılsın mı?">Yeniden aç</Submit></KeepForm>
            </Card>
          ) : o.status !== "TAMAMLANDI" ? (
            <Card title={o.lines.some((l) => doneQty(l) > 0) ? "Kalanı iptal et" : "Siparişi iptal et"}>
              <KeepForm action={cancelOrder} className="inline">
                <input type="hidden" name="id" value={o.id} />
                <input name="reason" placeholder="İptal nedeni" required style={{ minWidth: 220 }} />
                <Submit className="danger" confirm="Sipariş iptal edilsin mi?">İptal et</Submit>
              </KeepForm>
            </Card>
          ) : null}
          {can(me, "orders.delete") ? (
            <Card title="Siparişi sil">
              <KeepForm action={deleteOrder}><input type="hidden" name="id" value={o.id} /><Submit className="danger" confirm="Sipariş silinsin mi? Bu geri alınamaz.">Sil</Submit></KeepForm>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
