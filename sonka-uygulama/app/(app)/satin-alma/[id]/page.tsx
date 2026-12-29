import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n, qty } from "@/lib/format";
import { fmtDate } from "@/lib/rental";
import { PO_STATUS, PO_BADGE, poTotal, poLeft } from "@/lib/purchaseOrder";
import { PURCHASE_STATUS } from "@/lib/purchase";
import { closePurchaseOrder, deletePurchaseOrder } from "@/app/actions/purchaseOrders";
import { KeepForm } from "@/components/keep-form";

export default async function SatinAlmaSiparisi({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("purchase.manage");
  const { id } = await params;
  const o = await db.purchaseOrder.findUnique({ where: { id }, include: { supplier: { select: { id: true, name: true } }, project: { select: { id: true, name: true, code: true } }, lines: { orderBy: { sort: "asc" } } } });
  if (!o) notFound();
  const [wh, invLines] = await Promise.all([
    o.warehouseId ? db.warehouse.findUnique({ where: { id: o.warehouseId }, select: { name: true } }) : null,
    db.invoiceLine.findMany({ where: { source: { in: o.lines.map((l) => `PO:${l.id}`) } }, select: { invoice: { select: { id: true, docNo: true, supplierInvoiceNo: true, status: true, issuedAt: true } } } }),
  ]);
  const invoices = [...new Map(invLines.map((l) => [l.invoice.id, l.invoice])).values()];
  const open = o.status === "ACIK" || o.status === "KISMI";
  const got = o.lines.some((l) => n(l.receivedQty) > 0);
  return (
    <>
      <PageHead title={`Satın alma siparişi ${o.docNo}`} sub={<><Link href={`/musteriler/${o.supplier.id}`}>{o.supplier.name}</Link> · {fmtDate(o.date)}{o.deliveryDate ? ` · teslim ${fmtDate(o.deliveryDate)}` : ""} · <span className={`badge ${PO_BADGE[o.status]}`}>{PO_STATUS[o.status]}</span></>}>
        {open ? <Link className="btn primary" href={`/fatura/alis/yeni?siparis=${o.id}`}>Alış faturası ekle</Link> : null}
        {open && !got ? <Link className="btn" href={`/satin-alma/yeni?id=${o.id}`}>Düzenle</Link> : null}
        <Link className="btn" href="/satin-alma">Satın alma siparişleri</Link>
      </PageHead>
      <Card title="Satırlar">
        {/* [2026-12-29 ekran incelemesi 15] satır tutarı kendi başlığıyla; alt toplam o sütunun altında (önceden KDV % altındaydı) */}
        <Table head={["Ürün", "Miktar", "Gelen", "Kalan", "Birim fiyat (KDV hariç)", "İsk. %", "KDV %", "Tutar (KDV dahil)"]} foot={<tr><th colSpan={7} className="r">Toplam (KDV dahil)</th><th className="r">{tl(poTotal(o.lines))}</th></tr>}>
          {o.lines.map((l) => (
            <tr key={l.id}>
              <td>{l.productId ? <Link href={`/urunler?u=${l.productId}`}>{l.name}</Link> : l.name}</td>
              <td className="r">{qty(l.quantity)} {l.unit ?? ""}</td>
              <td className="r">{qty(l.receivedQty)}</td>
              <td className={`r ${poLeft(l) > 0 && open ? "neg" : ""}`}>{qty(poLeft(l))}</td>
              <td className="r">{tl(l.unitPrice)}</td>
              <td className="r">{n(l.discountPct) || ""}</td>
              <td className="r">{l.vatRate}</td>
              <td className="r">{tl(poTotal([l]))}</td>
            </tr>
          ))}
        </Table>
        <p className="small muted">{[wh ? `Depo: ${wh.name}` : null, o.project ? <>Proje: <Link key="p" href={`/projeler/${o.project.id}`}>{o.project.code ? `${o.project.code} · ` : ""}{o.project.name}</Link></> : null, o.note, o.cancelReason ? `Kapatma nedeni: ${o.cancelReason}` : null].filter(Boolean).map((x, i) => <span key={i}>{i ? " · " : ""}{x}</span>)}</p>
      </Card>
      <Card title="Alış faturaları">
        {invoices.length ? (
          <Table head={["Belge", "Tedarikçi fatura no", "Tarih", "Durum"]}>
            {invoices.map((f) => <tr key={f.id}><td><Link href={`/fatura/alis/${f.id}`}>{f.docNo ?? "Taslak"}</Link></td><td>{f.supplierInvoiceNo ?? "—"}</td><td>{f.issuedAt ? fmtDate(f.issuedAt) : "—"}</td><td>{PURCHASE_STATUS[f.status] ?? f.status}</td></tr>)}
          </Table>
        ) : <p className="small muted">Bu siparişten henüz alış faturası girilmedi.</p>}
      </Card>
      {open ? (
        <Card title={got ? "Kalanı kapat" : "Siparişi iptal et"}>
          <KeepForm action={closePurchaseOrder} className="inline">
            <input type="hidden" name="id" value={o.id} />
            <input name="reason" placeholder="Neden (isteğe bağlı)" maxLength={200} />
            <Submit className="danger" confirm={got ? "Gelmeyen miktarlar kapatılsın mı? Sipariş tamamlandı olur." : "Sipariş iptal edilsin mi?"}>{got ? "Kalanı kapat" : "İptal et"}</Submit>
          </KeepForm>
          {!got ? <KeepForm action={deletePurchaseOrder} style={{ marginTop: 8 }}><input type="hidden" name="id" value={o.id} /><Submit className="sm danger" confirm="Sipariş tamamen silinsin mi?">Siparişi sil</Submit></KeepForm> : null}
        </Card>
      ) : null}
    </>
  );
}
