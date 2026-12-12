import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { lineCalc } from "@/lib/quoteCalc";
import { companyInfo } from "@/lib/quoteData";
import { defaultTlIban } from "@/lib/bank";
import { asLines, invTotals, INVOICE_TYPE, INVOICE_KIND } from "@/lib/invoice";
import { PrintOnLoad } from "../../teklif-pdf/[id]/print";

// Faturanın yazdırılabilir görünümü. Resmi e-Fatura / e-Arşiv belgesi değildir (resmi belge entegratörden "Resmi PDF" ile indirilir).
export default async function FaturaPdf({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const { id } = await params;
  const sp = await searchParams;
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv) notFound();
  const lines = asLines(inv.lines);
  const t = invTotals(lines);
  const co = await companyInfo();
  const iban = await defaultTlIban();
  return (
    <div className="qpdf">
      {sp.yazdir ? <PrintOnLoad /> : null}
      {inv.status === "DRAFT" || inv.environment === "TEST" ? <div className="qpdf-test">{inv.status === "DRAFT" ? "TASLAK · ÖNİZLEME" : "TEST · RESMİ DEĞİL"}</div> : null}
      <header className="qpdf-head">
        <div className="qpdf-co">
          {co.logo ? <img src={co.logo} alt="" className="qpdf-logo" /> : null}
          <div><b className="qpdf-coname">{co.name}</b>{co.address ? <div>{co.address}</div> : null}{co.tax ? <div>Vergi dairesi / no: {co.tax}</div> : null}</div>
        </div>
        <div className="qpdf-meta">
          <h1>{inv.kind ? INVOICE_KIND[inv.kind].toLocaleUpperCase("tr") : "FATURA"}</h1>
          <div>Fatura no: <b>{inv.invoiceNo ?? "—"}</b></div>
          {inv.docNo ? <div>Belge no: <b>{inv.docNo}</b></div> : null}
          <div>Tarih: {(inv.issuedAt ?? inv.createdAt).toLocaleDateString("tr-TR")}</div>
          <div>Tip: {INVOICE_TYPE[inv.type]}</div>
          {inv.type === "IADE" && inv.refInvoiceNo ? <div>İade edilen fatura: {inv.refInvoiceNo}{inv.refInvoiceDate ? ` · ${inv.refInvoiceDate.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}</div> : null}
          {inv.uuid ? <div className="small">ETTN: {inv.uuid}</div> : null}
        </div>
      </header>
      <section className="qpdf-to">
        <b>Sayın {inv.buyerName}</b>
        {inv.buyerAddress ? <div>{inv.buyerAddress}</div> : null}
        {inv.buyerTaxNo ? <div>{inv.buyerTaxNo.length === 11 ? "TC kimlik no" : "Vergi no"}: {inv.buyerTaxNo}{inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}</div> : null}
      </section>
      <table className="qpdf-table">
        <thead><tr><th>Mal / hizmet</th><th className="r">Miktar</th><th className="r">Birim fiyat</th><th className="r">KDV %</th><th className="r">KDV</th><th className="r">Tutar</th></tr></thead>
        <tbody>{lines.map((l, i) => { const c = lineCalc(l, false); return <tr key={i}><td>{l.name}</td><td className="r">{l.quantity.toLocaleString("tr-TR")}</td><td className="r">{tl(l.unitPrice)}</td><td className="r">{l.vatRate}</td><td className="r">{tl(c.vat)}</td><td className="r">{tl(c.gross)}</td></tr>; })}</tbody>
      </table>
      <div className="qpdf-totals">
        <div><span>Ara toplam</span><b>{tl(t.subtotal)}</b></div>
        <div><span>KDV</span><b>{tl(t.vat)}</b></div>
        <div className="grand"><span>Genel toplam</span><b>{tl(t.total)}</b></div>
      </div>
      {iban ? <section className="qpdf-notes"><div className="qpdf-label">Ödeme</div>IBAN {iban}</section> : null}
      <style>{`
        .qpdf-test { text-align: center; font-weight: 700; color: #c0392b; border: 2px dashed #c0392b; padding: 4px; margin-bottom: 12px; letter-spacing: 1px; }
        body { background: #f2f2f2; }
        .qpdf { max-width: 794px; margin: 16px auto; background: #fff; color: #222; padding: 40px 44px; font-size: 13px; line-height: 1.45; box-shadow: 0 1px 4px rgba(0,0,0,.12); }
        .qpdf-head { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid #3c8dbc; padding-bottom: 14px; }
        .qpdf-co { display: flex; gap: 12px; align-items: flex-start; }
        .qpdf-logo { max-height: 64px; max-width: 160px; object-fit: contain; }
        .qpdf-coname { font-size: 16px; }
        .qpdf-meta { text-align: right; }
        .qpdf-meta h1 { margin: 0 0 6px; font-size: 18px; color: #3c8dbc; letter-spacing: .5px; }
        .qpdf-to { margin: 18px 0 8px; }
        .qpdf-label { color: #777; font-size: 11.5px; text-transform: uppercase; letter-spacing: .4px; margin-bottom: 2px; }
        .qpdf-subject { font-size: 15px; margin: 14px 0 8px; }
        .qpdf-table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        .qpdf-table th, .qpdf-table td { border-bottom: 1px solid #e3e3e3; padding: 7px 6px; text-align: left; vertical-align: top; }
        .qpdf-table th { background: #f4f8fb; font-size: 12px; }
        .qpdf-table .r { text-align: right; white-space: nowrap; }
        .qpdf-desc { color: #666; font-size: 12px; }
        .qpdf-totals { margin: 12px 0 0 auto; width: 300px; }
        .qpdf-totals > div { display: flex; justify-content: space-between; padding: 3px 0; }
        .qpdf-totals .grand { border-top: 2px solid #3c8dbc; margin-top: 4px; padding-top: 6px; font-size: 15px; }
        .qpdf-notes { margin-top: 26px; white-space: pre-wrap; border-top: 1px solid #e3e3e3; padding-top: 10px; }
        @media print { body { background: #fff; } .qpdf { box-shadow: none; margin: 0; max-width: none; padding: 0; } @page { size: A4; margin: 14mm; } }
      `}</style>
    </div>
  );
}
