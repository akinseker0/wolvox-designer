import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { money, n } from "@/lib/format";
import { lineCalc } from "@/lib/quoteCalc";
import { quoteInclude, quoteParty, totals, companyInfo } from "@/lib/quoteData";
import { docBanks } from "@/lib/bank";
import { PrintOnLoad } from "./print";

// Teklifin yazdırılabilir (PDF olarak kaydedilebilir) hâli. Uygulama menüsü olmadan açılır.
export default async function TeklifPdf({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const { id } = await params;
  const sp = await searchParams;
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) notFound();
  const p = quoteParty(q);
  const t = totals(q);
  const co = await companyInfo();
  const banks = await docBanks();
  const pids = q.showImages ? [...new Set(q.lines.map((l) => l.productId).filter((x): x is string => !!x))] : [];
  const imgs = new Map((pids.length ? await db.product.findMany({ where: { id: { in: pids }, imageUrl: { not: null } }, select: { id: true, imageUrl: true } }) : []).map((p) => [p.id, p.imageUrl!]));
  const withImg = imgs.size > 0;
  const tl = (v: unknown) => money(n(v as number), q.currency);
  const qty = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
  return (
    <div className="qpdf">
      {sp.yazdir ? <PrintOnLoad /> : null}
      <header className="qpdf-head">
        <div className="qpdf-co">
          {co.logo ? <img src={co.logo} alt="" className="qpdf-logo" /> : null}
          <div>
            <b className="qpdf-coname">{co.name}</b>
            {co.address ? <div>{co.address}</div> : null}
            {co.phones.length ? <div>{co.phones.join(" · ")}</div> : null}
            {co.emails.length || co.website ? <div>{[...co.emails, co.website].filter(Boolean).join(" · ")}</div> : null}
            {co.tax ? <div>Vergi dairesi / no: {co.tax}</div> : null}
          </div>
        </div>
        <div className="qpdf-meta">
          <h1>FİYAT TEKLİFİ</h1>
          <div>Teklif no: <b>{q.quoteNo}{q.revisionNo ? `-R${q.revisionNo}` : ""}</b></div>
          <div>Tarih: {q.createdAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</div>
          {q.validUntil ? <div>Geçerlilik: {q.validUntil.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</div> : null}
          {q.currency !== "TRY" ? <div>Para birimi: {q.currency}</div> : null}
        </div>
      </header>
      <section className="qpdf-to">
        <div className="qpdf-label">Sayın</div>
        <b>{p.name}</b>
        {p.address ? <div>{p.address}</div> : null}
        {p.phoneShow ? <div>{p.phoneShow}</div> : null}
        {p.tax ? <div>Vergi dairesi / no: {p.tax}</div> : null}
      </section>
      {q.subject ? <h2 className="qpdf-subject">{q.subject}</h2> : null}
      <table className="qpdf-table">
        <thead><tr><th>#</th>{withImg ? <th>Görsel</th> : null}<th>Ürün / hizmet</th><th className="r">Adet</th><th className="r">Birim fiyat{q.pricesIncludeVat ? " (KDV dahil)" : " (KDV hariç)"}</th><th className="r">KDV</th><th className="r">İnd.</th><th className="r">Tutar</th></tr></thead>
        <tbody>
          {q.lines.map((l, i) => {
            const c = lineCalc({ name: l.name, quantity: n(l.quantity), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }, q.pricesIncludeVat);
            return (
              <tr key={l.id}>
                <td>{i + 1}</td>
                {withImg ? <td>{l.productId && imgs.get(l.productId) ? <img src={imgs.get(l.productId)} alt="" className="qpdf-img" /> : null}</td> : null}
                <td>{l.name}{l.description ? <div className="qpdf-desc">{l.description}</div> : null}</td>
                <td className="r">{qty(n(l.quantity))} {l.unit ?? ""}</td>
                <td className="r">{tl(l.unitPrice)}</td>
                <td className="r">%{l.vatRate}</td>
                <td className="r">{n(l.discountPct) ? `%${qty(n(l.discountPct))}` : ""}</td>
                <td className="r">{tl(c.amount)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="qpdf-totals">
        <div><span>Ara toplam (KDV hariç)</span><b>{tl(t.subtotal)}</b></div>
        <div><span>KDV</span><b>{tl(t.vat)}</b></div>
        {t.discount ? <div><span>Genel indirim</span><b>−{tl(t.discount)}</b></div> : null}
        <div className="grand"><span>Genel toplam</span><b>{tl(t.total)}</b></div>
        {q.currency !== "TRY" && n(q.fxRate) > 0 ? <div><span>TL karşılığı</span><span>{money(t.total * n(q.fxRate))}</span></div> : null}
      </div>
      {q.notes ? <section className="qpdf-notes"><div className="qpdf-label">Notlar</div>{q.notes}</section> : null}
      {([["Ödeme koşulları", q.paymentTerms], ["Teslimat koşulları", q.deliveryTerms], ["Garanti koşulları", q.warrantyTerms]] as const).map(([k, v]) => v ? <section key={k} className="qpdf-notes"><div className="qpdf-label">{k}</div>{v}</section> : null)}
      {banks.length ? <section className="qpdf-notes"><div className="qpdf-label">Banka hesapları</div>{banks.map((b) => <div key={b}>{b}</div>)}</section> : null}
      <style>{`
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
        .qpdf-img { width: 56px; height: 56px; object-fit: contain; }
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
