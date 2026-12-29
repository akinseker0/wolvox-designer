import Link from "next/link";
import { invoicePays } from "@/lib/invoicePay";
import { notFound } from "next/navigation";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n } from "@/lib/format";
import { fracText } from "@/lib/invoiceCalc";
import { splitDue } from "@/lib/duePlan";
import { asLines, invTotals, discOf, INVOICE_BADGE } from "@/lib/invoice";
import { rateOf } from "@/lib/fx";
import { fmtDate } from "@/lib/rental";
import { PURCHASE_TYPES, PURCHASE_STATUS, PURCHASE_STOCK, isPurchaseType } from "@/lib/purchase";
import { postPurchase, cancelPurchase, deletePurchaseDraft } from "@/app/actions/purchases";
import { makeKurFarki } from "@/app/actions/invoices";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

const day = (d: Date | null) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—");

export default async function AlisDetay({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("purchase.manage");
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv || !isPurchaseType(inv.docType)) notFound();
  const t = inv.docType;
  const lines = asLines(inv.lines);
  const tot = invTotals(lines, discOf(inv));
  const fx = inv.currency !== "TRY";
  const pay = (await invoicePays(db, [inv])).get(inv.id) ?? null; // [MÜŞTERİ 2026-12-28] fatura kapama
  const m = (v: number) => (fx ? v.toLocaleString("tr-TR", { style: "currency", currency: inv.currency, minimumFractionDigits: 2 }) : tl(v));
  const [wh, moves, cari, prj, cc, kf, nowRate] = await Promise.all([
    inv.warehouseId ? db.warehouse.findUnique({ where: { id: inv.warehouseId }, select: { name: true } }) : null,
    db.stockMovement.findMany({ where: { refType: "Invoice", refId: inv.id }, orderBy: { createdAt: "asc" }, select: { id: true, quantity: true, createdAt: true, note: true, product: { select: { id: true, name: true } }, warehouse: { select: { name: true } } } }),
    db.accountMovement.findMany({ where: { refType: "Invoice", refId: inv.id }, select: { id: true, debit: true, credit: true, date: true } }),
    inv.projectId ? db.project.findUnique({ where: { id: inv.projectId }, select: { id: true, name: true } }) : null,
    inv.costCenterId ? db.costCenter.findUnique({ where: { id: inv.costCenterId }, select: { name: true } }) : null,
    fx ? db.invoice.findFirst({ where: { kurFarkiOfId: inv.id, status: { not: "CANCELLED" } }, select: { id: true, docType: true, docNo: true, invoiceNo: true } }) : null,
    fx ? rateOf(inv.currency) : null,
  ]);
  const cardTxs = await db.cardTransaction.findMany({ where: { invoiceId: inv.id }, orderBy: [{ date: "asc" }, { installmentNo: "asc" }], select: { id: true, date: true, kind: true, amount: true, installmentNo: true, installmentCount: true, statementMonth: true, bankAccount: { select: { id: true, name: true } } } });
  const draft = inv.status === "DRAFT";
  const stocked = PURCHASE_STOCK[t] !== 0 && lines.some((l) => l.productId);
  return (
    <>
      <PageHead title={`${PURCHASE_TYPES[t]} ${inv.docNo ?? "(taslak)"}`} sub={<>{inv.buyerName} · <span className={`badge ${INVOICE_BADGE[inv.status]}`}>{PURCHASE_STATUS[inv.status] ?? inv.status}</span></>}>
        {draft ? <Link className="btn" href={`/fatura/alis/yeni?id=${inv.id}`}>Düzenle</Link> : null}
        {inv.customerId ? <Link className="btn" href={`/musteriler/${inv.customerId}/cari`}>Hesap ekstresi</Link> : null}
        <Link className="btn" href="/fatura/alis">Listeye dön</Link>
      </PageHead>
      <div className="quote-view qv-side">
        <div>
          <Card title="Belge">
            <div className="grid g2 small">
              <div>Tedarikçi: <b>{inv.customerId ? <Link href={`/musteriler/${inv.customerId}`}>{inv.buyerName}</Link> : inv.buyerName}</b></div>
              <div>Vergi / TC no: <b>{inv.buyerTaxNo ?? "—"}</b>{inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}</div>
              <div>Belge türü: <b>{PURCHASE_TYPES[t]}</b></div>
              <div>Belge no: <b>{inv.docNo ?? "işlenince verilir"}</b></div>
              <div>Belge tarihi: <b>{day(inv.issuedAt)}</b></div>
              <div>{t === "MASRAF" ? "Fatura no" : "Tedarikçinin fatura no"}: <b>{inv.supplierInvoiceNo ?? "—"}</b></div>
              <div>Vade: <b>{day(inv.dueDate)}</b></div>
              {inv.installmentCount > 1 ? <div style={{ gridColumn: "1 / -1" }}>Taksitler ({inv.installmentCount}, {inv.installmentMonths} ay arayla): {splitDue(tot.payable, inv.dueDate, inv.installmentCount, inv.installmentMonths).map((p) => `${p.dueDate ? p.dueDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"} ${m(p.amount)}`).join(" · ")}</div> : null}
              {PURCHASE_STOCK[t] ? <div>Depo: <b>{wh?.name ?? "—"}</b></div> : null}
              {fx ? <div>Para birimi: <b>{inv.currency}</b> · kur <b>{n(inv.fxRate)}</b></div> : null}
              {inv.expenseCategory ? <div>Gider kalemi: <b>{inv.expenseCategory}</b></div> : null}
              {prj ? <div>Proje: <b><Link href={`/projeler/${prj.id}`}>{prj.name}</Link></b></div> : null}
              {cc ? <div>Masraf merkezi: <b>{cc.name}</b></div> : null}
              {inv.note ? <div style={{ gridColumn: "1 / -1" }}>Açıklama: <b>{inv.note}</b></div> : null}
            </div>
          </Card>
          <Card title={t === "MASRAF" ? "Masraf kalemleri" : "Mal / hizmet"}>
            <Table head={["Mal / hizmet", "Miktar", "Birim fiyat", "KDV %", "İnd. %", "KDV", "Tutar"]} foot={<>
              <tr><th colSpan={6} className="r">Ara toplam</th><th className="r">{m(tot.subtotal)}</th></tr>
              {tot.discount ? <tr><th colSpan={6} className="r">Genel iskonto</th><th className="r">−{m(tot.discount)}</th></tr> : null}
              <tr><th colSpan={6} className="r">KDV</th><th className="r">{m(tot.vat)}</th></tr>
              <tr><th colSpan={6} className="r">Genel toplam</th><th className="r">{m(tot.total)}</th></tr>
              {tot.withholding ? <tr><th colSpan={6} className="r">Tevkifat (vergi dairesine siz ödersiniz)</th><th className="r">−{m(tot.withholding)}</th></tr> : null}
              {tot.withholding ? <tr><th colSpan={6} className="r">Tedarikçiye ödenecek</th><th className="r">{m(tot.payable)}</th></tr> : null}
              {fx ? <tr><th colSpan={6} className="r">TL karşılığı</th><th className="r">{tl(tot.payable * n(inv.fxRate))}</th></tr> : null}
              {pay ? <tr><th colSpan={6} className="r">Ödenen{pay.rest > 0.009 && inv.customerId && can(u, "cari.manage") ? <> · <Link href={`/musteriler/${inv.customerId}/cari?fatura=${inv.id}#tahsilat`}>Ödeme yap</Link></> : null}</th><th className="r">{m(pay.paid)}</th></tr> : null}
              {pay ? <tr><th colSpan={6} className="r">Kalan</th><th className="r">{pay.rest > 0.009 ? m(pay.rest) : "Kapandı"}</th></tr> : null}
            </>}>
              {lines.map((l, i) => { const c = tot.rows[i]; const extra = [l.exemptionCode ? `istisna ${l.exemptionCode}` : "", l.withholdingCode ? `tevkifat ${l.withholdingCode} (${fracText(l.withholdingRate)}) ${m(c.withholding)}` : ""].filter(Boolean).join(" · "); return <tr key={i}><td>{l.productId ? <Link href={`/urunler?id=${l.productId}`}>{l.name}</Link> : l.name}{extra ? <div className="small muted">{extra}</div> : null}</td><td className="r">{l.quantity.toLocaleString("tr-TR")}{l.qty2 && l.unit2 ? <div className="small muted">{l.qty2.toLocaleString("tr-TR")} {l.unit2}</div> : null}</td><td className="r">{m(l.unitPrice)}</td><td className="r">{l.vatRate}</td><td className="r">{l.discountText ? <span title={`%${(Math.round(l.discountPct * 100) / 100).toLocaleString("tr-TR")}`}>{l.discountText}</span> : l.discountPct ? (Math.round(l.discountPct * 100) / 100).toLocaleString("tr-TR") : ""}</td><td className="r">{m(c.vat)}</td><td className="r">{m(c.gross)}</td></tr>; })}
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
              <KeepForm action={postPurchase} className="form-grid">
                <input type="hidden" name="id" value={inv.id} />
                <p className="small wide">
                  İşlenince belge no verilir, {t === "ALIS_IADE" ? "tutar carinin hesabına borç yazılır" : "tutar carinin hesabına alacak yazılır"}
                  {stocked ? (t === "ALIS" ? ", stoklu ürünler depoya girer" : ", stoklu ürünler depodan çıkar") : ""}.
                </p>
                {t === "ALIS" && lines.some((l) => l.productId) ? <label className="f wide"><span><input type="checkbox" name="updatePrice" defaultChecked /> Ürün kartlarındaki alış fiyatını bu faturadaki fiyatla güncelle</span></label> : null}
                <label className="f wide"><span><input type="checkbox" name="ack" required /> Tutarları ve depoyu kontrol ettim</span></label>
                <div className="wide"><Submit className="primary">İşle</Submit></div>
              </KeepForm>
              <KeepForm action={deletePurchaseDraft} style={{ marginTop: 10 }}><input type="hidden" name="id" value={inv.id} /><Submit className="danger" confirm="Taslak silinsin mi?">Taslağı sil</Submit></KeepForm>
            </Card>
          ) : null}
          {inv.status === "SENT" ? (
            <Card title="İptal">
              <KeepForm action={cancelPurchase} className="form-grid">
                {pay && pay.linked > 0.009 ? <div className="warnbox wide">Bu faturaya bağlı {m(pay.linked)} {"ödeme"} var. Fatura iptal edilince bu para carinin hesabında kalır.</div> : null}
                <input type="hidden" name="id" value={inv.id} />
                <p className="small wide">İptal edilince stok hareketleri ters kayıtla geri alınır ve carinin hesabındaki satır silinir. Belge no boşa düşer.</p>
                <label className="f wide"><span><input type="checkbox" name="ack" required /> Bu belgeyi iptal etmek istiyorum</span></label>
                <div className="wide"><Submit className="danger" confirm="Belge iptal edilsin mi?">İptal et</Submit></div>
              </KeepForm>
            </Card>
          ) : null}
          {fx && inv.status === "SENT" ? (
            <Card title="Kur farkı">
              {kf ? <p className="small">Kur farkı faturası açıldı: <Link href={kf.docType ? `/fatura/alis/${kf.id}` : `/fatura/${kf.id}`}>{kf.invoiceNo ?? kf.docNo ?? "taslak"}</Link></p> : (
                <KeepForm action={makeKurFarki} className="form-grid">
                  <input type="hidden" name="id" value={inv.id} />
                  <label className="f">Ödeme günü kuru (1 {inv.currency})<NumInput kind="rate" name="rate" defaultValue={nowRate ? String(nowRate) : ""} required /></label>
                  <p className="small muted wide">Fatura kuru {n(inv.fxRate)}. Kur yükseldiyse tedarikçinin keseceği fatura için masraf taslağı, düştüyse tedarikçiye satış faturası taslağı açılır (fark KDV dahil, %20).</p>
                  <div className="wide"><Submit>Kur farkı taslağı aç</Submit></div>
                </KeepForm>
              )}
            </Card>
          ) : null}
          {cari.length ? (
            <Card title="Cari hesap">
              {cari.map((c) => <p key={c.id} className="small">{day(c.date)} · {Number(c.debit) ? `Borç ${tl(Number(c.debit))}` : `Alacak ${tl(Number(c.credit))}`}</p>)}
            </Card>
          ) : null}
          {cardTxs.length ? (
            <Card title="Kredi kartıyla ödendi">
              {cardTxs.map((c) => (
                <p key={c.id} className="small">
                  {day(c.date)} · {can(u, "finance.allCash") ? <Link href={`/finans/kredi-kartlari/${c.bankAccount.id}?ay=${c.statementMonth}`}>{c.bankAccount.name}</Link> : c.bankAccount.name}
                  {c.installmentCount > 1 ? ` · taksit ${c.installmentNo}/${c.installmentCount}` : ""} · {c.kind === "IADE" ? "iade " : ""}{tl(Math.abs(Number(c.amount)))}
                </p>
              ))}
              <p className="small muted">Toplam {tl(Math.abs(cardTxs.reduce((a, c) => a + Number(c.amount), 0)))}. Eşleştirme kredi kartı ekstresinden yapılır.</p>
            </Card>
          ) : null}
          {inv.status === "CANCELLED" && inv.cancelledAt ? <p className="small muted">İptal: {fmtDate(inv.cancelledAt)}</p> : null}
        </div>
      </div>
    </>
  );
}
