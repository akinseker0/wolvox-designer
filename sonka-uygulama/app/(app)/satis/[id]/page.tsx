import Link from "next/link";
import { InstallmentSelect } from "@/components/installments";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, PAY_METHOD } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n } from "@/lib/format";
import { technicians } from "@/lib/wo";
import { collectSale, cancelSale, openInstallWorkOrder } from "@/app/actions/sales";
import { setSaleInvoiceFlag } from "@/app/actions/invoices";
import { issuedInvoiceFor } from "@/lib/invoice";
import { saleInclude, salePaidSum, saleRest, lineName } from "@/lib/saleView";
import { ClearCart } from "../pos";
import { RefundForm, refundLeft } from "@/components/refund-form";

export default async function Satis({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("sales.pos");
  const { id } = await params;
  const sp = await searchParams;
  const s = await db.sale.findUnique({ where: { id }, include: saleInclude });
  if (!s) notFound();
  const [wo, inv, devices, poses, banks, services, techs] = await Promise.all([
    db.workOrder.findFirst({ where: { saleId: s.id, status: { not: "CANCELLED" } }, select: { id: true, orderNo: true } }),
    db.invoice.findFirst({ where: { saleId: s.id, status: { not: "CANCELLED" } }, select: { id: true } }),
    db.customerDevice.count({ where: { saleId: s.id } }),
    db.posDevice.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, currency: "TRY" }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    db.service.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    technicians(),
  ]);
  const paid = salePaidSum(s);
  const rest = saleRest(s);
  const einv = s.invoiceStatus === "NONE" ? null : await issuedInvoiceFor({ saleId: s.id, externalNo: s.externalInvoiceNo });
  const montaj = services.find((x) => x.name.toLocaleLowerCase("tr").includes("montaj")) ?? services[0];
  return (
    <>
      {sp.ok === "Satış tamamlandı" ? <ClearCart /> : null}
      <PageHead title={`Satış #${s.saleNo}`} sub={<>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : "Perakende müşteri"} · {s.createdAt.toLocaleString("tr-TR")} · Satıcı: {s.seller.name}{s.cancelledAt ? <> · <span className="badge b-CANCELLED">İptal edildi</span></> : null}</>}>
        <a className="btn" href={`/satis-fis/${s.id}`} target="_blank" rel="noreferrer">Fiş yazdır</a>
        {wo ? <Link className="btn" href={`/is-emirleri/${wo.id}`}>Montaj işi #{wo.orderNo}</Link> : null}
        <Link className="btn primary" href="/satis/yeni">Yeni satış</Link>
      </PageHead>
      {s.cancelledAt ? <div className="flash err">İptal: {s.cancelReason} ({s.cancelledAt.toLocaleString("tr-TR")}). Ürünler depoya döndü, alınan para iade kaydıyla düşüldü.</div> : null}
      <div className="quote-view qv-side">
        <div>
          <Card title="Ürünler">
            <Table head={["Ürün / hizmet", "Miktar", "Birim fiyat", "İndirim", "Tutar"]} foot={<tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(s.total)}</th></tr>}>
              {s.lines.map((l) => (
                <tr key={l.id}>
                  <td>{lineName(l)}{l.product?.code ? <span className="small muted"> · {l.product.code}</span> : null}{l.addAsDevice ? <div className="small muted">Müşterinin cihazlarına eklendi</div> : null}</td>
                  <td>{n(l.quantity).toLocaleString("tr-TR")}</td>
                  <td className="r">{tl(l.unitPrice)}</td>
                  <td className="r">{n(l.discount) ? tl(l.discount) : ""}</td>
                  <td className="r">{tl(n(l.quantity) * n(l.unitPrice) - n(l.discount))}</td>
                </tr>
              ))}
            </Table>
            {s.note ? <p className="small"><b>Not:</b> {s.note}</p> : null}
            {devices ? <p className="small muted">{devices} cihaz müşteri kartına eklendi.</p> : null}
          </Card>
          {!s.cancelledAt && s.customer && !wo && can(me, "workorders.create") ? (
            <Card title="Montaj iş emri aç">
              <form action={openInstallWorkOrder} className="form-grid">
                <input type="hidden" name="id" value={s.id} />
                <label className="f">Hizmet<select name="serviceId" defaultValue={montaj?.id}>{services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label className="f">Teknisyen<select name="technicianId" defaultValue=""><option value="">Merkez (atanmadı)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
                <label className="f">Planlanan tarih<input type="date" name="scheduledAt" /></label>
                <div className="wide"><Submit>Montaj iş emri aç</Submit></div>
              </form>
            </Card>
          ) : null}
        </div>
        <div>
          <Card title="Ödemeler">
            {s.payments.length ? (
              <Table head={["Tarih", "Ödeme", "Tutar", ""]}>
                {s.payments.map((p) => <tr key={p.id}><td className="small">{p.createdAt.toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td><td>{PAY_METHOD[p.method]}{p.refundOfId ? <span className="small muted"> · {p.note}</span> : null}</td><td className={`r ${n(p.amount) < 0 ? "neg" : ""}`}>{tl(p.amount)}</td><td>{!s.cancelledAt && can(me, "sales.pos", "finance.receivables") ? <RefundForm p={p} left={refundLeft(s.payments).get(p.id) ?? 0} back={`/satis/${s.id}`} /> : null}</td></tr>)}
              </Table>
            ) : <p className="small muted">Ödeme alınmadı.</p>}
            <div className="pos-sum" style={{ marginTop: 8 }}>
              <div><span>Alınan</span><b>{tl(paid)}</b></div>
              <div><span>Kalan bakiye</span><b className={rest > 0.009 ? "neg" : ""}>{tl(rest)}</b></div>
            </div>
            {rest > 0.009 ? (
              <form id="tahsil" action={collectSale} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={s.id} />
                <p className="small wide"><b>Kalan bakiyeyi tahsil et</b></p>
                <label className="f">Tutar<input type="number" name="amount" step="0.01" min="0.01" max={rest} defaultValue={rest} required /></label>
                <label className="f">Ödeme<select name="method" defaultValue="CASH"><option value="CASH">Nakit (merkez kasa)</option>{poses.length ? <option value="CARD">Kredi kartı</option> : null}{banks.length ? <option value="TRANSFER">Havale / EFT</option> : null}</select></label>
                {poses.length ? <label className="f">POS (kartta)<select name="posDeviceId">{poses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                {poses.length ? <InstallmentSelect /> : null}
                {banks.length ? <label className="f">Banka (havalede)<select name="bankId">{banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                <div className="wide"><Submit>Tahsil et</Submit></div>
              </form>
            ) : null}
          </Card>
          {!s.cancelledAt && einv ? (
            <Card title="Fatura" right={<span className="small">Kesildi · {einv.invoiceNo ?? ""}</span>}><p className="small">Kesilmiş e-Fatura: <Link href={`/fatura/${einv.id}`}>{einv.invoiceNo ?? "fatura"}</Link>. Fatura durumunu değiştirmek için önce faturayı iptal edin.</p></Card>
          ) : !s.cancelledAt && can(me, "invoice.mark", "invoice.manual", "invoice.issue") ? (
            <Card title="Fatura" right={<span className="small">{s.invoiceStatus === "PENDING" ? "Kesilecek" : s.invoiceStatus === "ISSUED" ? `Kesildi · ${s.externalInvoiceNo ?? ""}` : "Faturalanmayacak"}</span>}>
              <div className="inline">
                {s.invoiceStatus !== "PENDING" && s.invoiceStatus !== "ISSUED" ? <form action={setSaleInvoiceFlag}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="flag" value="PENDING" /><Submit className="sm">Fatura kesilecek</Submit></form> : null}
                {s.invoiceStatus === "PENDING" ? <form action={setSaleInvoiceFlag}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Faturalanmayacak</Submit></form> : null}
                {s.invoiceStatus !== "ISSUED" && can(me, "invoice.manual", "invoice.issue") ? <form action={setSaleInvoiceFlag} className="inline"><input type="hidden" name="id" value={s.id} /><input type="hidden" name="flag" value="ISSUED" /><input name="externalInvoiceNo" placeholder="Elle fatura no" /><Submit className="sm">Faturalandı</Submit></form> : null}
                {s.invoiceStatus === "PENDING" && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn sm" href={`/fatura/yeni?satis=${s.id}`}>Fatura kes</Link> : null}
              </div>
            </Card>
          ) : null}
          {!s.cancelledAt && can(me, "sales.cancel") ? (
            <Card title="Satışı iptal et">
              {wo ? <p className="small">Bu satışın montaj işi var; önce <Link href={`/is-emirleri/${wo.id}`}>#{wo.orderNo}</Link> iptal edilmeli.</p> : (
                <form action={cancelSale} className="form-grid">
                  <input type="hidden" name="id" value={s.id} />
                  <label className="f wide">İptal nedeni<input name="reason" required /></label>
                  {inv || s.invoiceStatus === "ISSUED" || s.invoiceStatus === "SENT" ? <label className="f wide"><span><input type="checkbox" name="invoiceAck" required /> Bu satışın faturası var; faturayı ayrıca iptal / iade edeceğim</span></label> : null}
                  <p className="small muted wide">Ürünler depoya döner, alınan para iade olarak kasadan / bankadan düşülür, bekleyen primler silinir.</p>
                  <div className="wide"><Submit className="danger" confirm="Satış iptal edilsin mi?">İptal et</Submit></div>
                </form>
              )}
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
