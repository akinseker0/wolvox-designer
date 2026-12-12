import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl } from "@/lib/format";
import { lineCalc } from "@/lib/quoteCalc";
import { asLines, invTotals, INVOICE_BADGE } from "@/lib/invoice";
import { fmtDate } from "@/lib/rental";
import { PURCHASE_TYPES, PURCHASE_STATUS, PURCHASE_STOCK, isPurchaseType } from "@/lib/purchase";
import { postPurchase, cancelPurchase, deletePurchaseDraft } from "@/app/actions/purchases";

const day = (d: Date | null) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—");

export default async function AlisDetay({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("purchase.manage");
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv || !isPurchaseType(inv.docType)) notFound();
  const t = inv.docType;
  const lines = asLines(inv.lines);
  const tot = invTotals(lines);
  const [wh, moves, cari] = await Promise.all([
    inv.warehouseId ? db.warehouse.findUnique({ where: { id: inv.warehouseId }, select: { name: true } }) : null,
    db.stockMovement.findMany({ where: { refType: "Invoice", refId: inv.id }, orderBy: { createdAt: "asc" }, select: { id: true, quantity: true, createdAt: true, note: true, product: { select: { id: true, name: true } }, warehouse: { select: { name: true } } } }),
    db.accountMovement.findMany({ where: { refType: "Invoice", refId: inv.id }, select: { id: true, debit: true, credit: true, date: true } }),
  ]);
  const draft = inv.status === "DRAFT";
  const stocked = PURCHASE_STOCK[t] !== 0 && lines.some((l) => l.productId);
  return (
    <>
      <PageHead title={`${PURCHASE_TYPES[t]} ${inv.docNo ?? "(taslak)"}`} sub={<>{inv.buyerName} · <span className={`badge ${INVOICE_BADGE[inv.status]}`}>{PURCHASE_STATUS[inv.status] ?? inv.status}</span></>}>
        {draft ? <Link className="btn" href={`/fatura/alis/yeni?id=${inv.id}`}>Düzenle</Link> : null}
        {inv.customerId ? <Link className="btn" href={`/musteriler/${inv.customerId}/cari`}>Cari ekstre</Link> : null}
        <Link className="btn" href="/fatura/alis">Listeye dön</Link>
      </PageHead>
      <div className="quote-view" style={{ gridTemplateColumns: "1fr minmax(280px, 380px)" }}>
        <div>
          <Card title="Belge">
            <div className="grid g2 small">
              <div>Cari: <b>{inv.customerId ? <Link href={`/musteriler/${inv.customerId}`}>{inv.buyerName}</Link> : inv.buyerName}</b></div>
              <div>Vergi / TC no: <b>{inv.buyerTaxNo ?? "—"}</b>{inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}</div>
              <div>Belge türü: <b>{PURCHASE_TYPES[t]}</b></div>
              <div>Belge no: <b>{inv.docNo ?? "işlenince verilir"}</b></div>
              <div>Belge tarihi: <b>{day(inv.issuedAt)}</b></div>
              <div>{t === "MASRAF" ? "Fatura no" : "Tedarikçinin fatura no"}: <b>{inv.supplierInvoiceNo ?? "—"}</b></div>
              <div>Vade: <b>{day(inv.dueDate)}</b></div>
              {PURCHASE_STOCK[t] ? <div>Depo: <b>{wh?.name ?? "—"}</b></div> : null}
              {inv.note ? <div style={{ gridColumn: "1 / -1" }}>Açıklama: <b>{inv.note}</b></div> : null}
            </div>
          </Card>
          <Card title={t === "MASRAF" ? "Masraf kalemleri" : "Mal / hizmet"}>
            <Table head={["Mal / hizmet", "Miktar", "Birim fiyat", "KDV %", "İnd. %", "KDV", "Tutar"]} foot={<>
              <tr><th colSpan={6} className="r">Ara toplam</th><th className="r">{tl(tot.subtotal)}</th></tr>
              <tr><th colSpan={6} className="r">KDV</th><th className="r">{tl(tot.vat)}</th></tr>
              <tr><th colSpan={6} className="r">Genel toplam</th><th className="r">{tl(tot.total)}</th></tr>
            </>}>
              {lines.map((l, i) => { const c = lineCalc(l, false); return <tr key={i}><td>{l.productId ? <Link href={`/urunler?id=${l.productId}`}>{l.name}</Link> : l.name}</td><td className="r">{l.quantity.toLocaleString("tr-TR")}</td><td className="r">{tl(l.unitPrice)}</td><td className="r">{l.vatRate}</td><td className="r">{l.discountPct || ""}</td><td className="r">{tl(c.vat)}</td><td className="r">{tl(c.gross)}</td></tr>; })}
            </Table>
          </Card>
          {moves.length ? (
            <Card title="Stok hareketleri">
              <Table head={["Tarih", "Ürün", "Depo", "Miktar", "Açıklama"]}>
                {moves.map((m) => <tr key={m.id}><td>{fmtDate(m.createdAt)}</td><td>{m.product.name}</td><td>{m.warehouse.name}</td><td className="r">{Number(m.quantity).toLocaleString("tr-TR")}</td><td className="small">{m.note}</td></tr>)}
              </Table>
            </Card>
          ) : null}
        </div>
        <div>
          {draft ? (
            <Card title="Belgeyi işle">
              <form action={postPurchase} className="form-grid">
                <input type="hidden" name="id" value={inv.id} />
                <p className="small wide">
                  İşlenince belge no verilir, {t === "ALIS_IADE" ? "tutar carinin hesabına borç yazılır" : "tutar carinin hesabına alacak yazılır"}
                  {stocked ? (t === "ALIS" ? ", stoklu ürünler depoya girer" : ", stoklu ürünler depodan çıkar") : ""}.
                </p>
                {t === "ALIS" && lines.some((l) => l.productId) ? <label className="f wide"><span><input type="checkbox" name="updatePrice" defaultChecked /> Ürün kartlarındaki alış fiyatını bu faturadaki fiyatla güncelle</span></label> : null}
                <label className="f wide"><span><input type="checkbox" name="ack" required /> Tutarları ve depoyu kontrol ettim</span></label>
                <div className="wide"><Submit className="primary">İşle</Submit></div>
              </form>
              <form action={deletePurchaseDraft} style={{ marginTop: 10 }}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></form>
            </Card>
          ) : null}
          {inv.status === "SENT" ? (
            <Card title="İptal">
              <form action={cancelPurchase} className="form-grid">
                <input type="hidden" name="id" value={inv.id} />
                <p className="small wide">İptal edilince stok hareketleri ters kayıtla geri alınır ve carinin hesabındaki satır silinir. Belge no boşa düşer.</p>
                <label className="f wide"><span><input type="checkbox" name="ack" required /> Bu belgeyi iptal etmek istiyorum</span></label>
                <div className="wide"><Submit className="danger" confirm="Belge iptal edilsin mi?">İptal et</Submit></div>
              </form>
            </Card>
          ) : null}
          {cari.length ? (
            <Card title="Cari hesap">
              {cari.map((c) => <p key={c.id} className="small">{day(c.date)} · {Number(c.debit) ? `Borç ${tl(Number(c.debit))}` : `Alacak ${tl(Number(c.credit))}`}</p>)}
            </Card>
          ) : null}
          {inv.status === "CANCELLED" && inv.cancelledAt ? <p className="small muted">İptal: {fmtDate(inv.cancelledAt)}</p> : null}
        </div>
      </div>
    </>
  );
}
