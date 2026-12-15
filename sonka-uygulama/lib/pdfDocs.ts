import "server-only";
import { db } from "./db";
import { n } from "./format";
import { lineCalc } from "./quoteCalc";
import { companyInfo, quoteInclude, quoteParty, totals } from "./quoteData";
import { renderPdf, money, type PdfSpec } from "./pdf";
import { docBanks } from "./bank";
import { invoiceView, type InvoiceLike } from "./invoiceView";
import type { InvoiceLookFull } from "./invoiceDesign";

const qty = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
const day = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export async function companyBlock() {
  const co = await companyInfo();
  return {
    name: co.name, logo: co.logo,
    lines: [co.address, co.phones.join(" · "), [...co.emails, co.website].filter(Boolean).join(" · "), co.tax ? `Vergi dairesi / no: ${co.tax}` : ""].filter(Boolean),
  };
}

/** Fatura PDF'i. Resmi e-Fatura/e-Arşiv belgesi değildir; resmi belge entegratörden gelir.
 *  Görünüm Ayarlar > Fatura tasarımı'ndan (lib/invoiceView); önizlemede kaydedilmemiş görünüm verilebilir. */
export async function invoicePdf(inv: InvoiceLike, override?: { look: InvoiceLookFull }): Promise<Buffer> {
  const v = await invoiceView(inv, override);
  const spec: PdfSpec = {
    title: v.title, banner: v.banner, company: v.company, meta: v.meta, toLabel: "Sayın", to: v.to,
    cols: v.cols.map(({ h, w, align }) => ({ h, w, align })), rows: v.rows, totals: v.totals,
    notes: v.notes, notesLabel: "Not", banks: v.banks, banksLabel: "Ödeme", footer: v.footer, accent: v.look.accent,
    template: v.template, scale: v.scale, logoPos: v.look.logo === "sag" ? "sag" : "sol", logoBox: v.logoBox,
    headerNote: v.headerNote, words: v.words, signatures: v.signatures,
  };
  return renderPdf(spec);
}

export async function quotePdf(id: string): Promise<{ buf: Buffer; no: string } | null> {
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) return null;
  const p = quoteParty(q);
  const t = totals(q);
  const spec: PdfSpec = {
    title: "FİYAT TEKLİFİ",
    company: await companyBlock(),
    meta: [["Teklif no", String(q.quoteNo)], ["Tarih", day(q.createdAt)], ...(q.validUntil ? [["Geçerlilik", day(q.validUntil)] as [string, string]] : [])],
    toLabel: "Sayın",
    to: { name: p.name, lines: [p.address, p.phoneShow, p.tax ? `Vergi dairesi / no: ${p.tax}` : ""].filter(Boolean) },
    subject: q.subject,
    cols: [{ h: "#", w: 4 }, { h: "Ürün / hizmet", w: 40 }, { h: "Adet", w: 10, align: "right" }, { h: `Birim fiyat (KDV ${q.pricesIncludeVat ? "dahil" : "hariç"})`, w: 16, align: "right" }, { h: "KDV", w: 7, align: "right" }, { h: "İnd.", w: 7, align: "right" }, { h: "Tutar", w: 16, align: "right" }],
    rows: q.lines.map((l, i) => {
      const c = lineCalc({ name: l.name, quantity: n(l.quantity), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }, q.pricesIncludeVat);
      return { cells: [String(i + 1), l.name, `${qty(n(l.quantity))} ${l.unit ?? ""}`.trim(), money(n(l.unitPrice)), `%${l.vatRate}`, n(l.discountPct) ? `%${qty(n(l.discountPct))}` : "", money(c.amount)], sub: l.description };
    }),
    totals: [["Ara toplam (KDV hariç)", money(t.subtotal)], ["KDV", money(t.vat)], ...(t.discount ? [["Genel indirim", "−" + money(t.discount)] as [string, string]] : []), ["Genel toplam", money(t.total), true]],
    notesLabel: "Notlar ve koşullar",
    notes: q.notes,
    banks: await docBanks(),
  };
  return { buf: await renderPdf(spec), no: String(q.quoteNo) };
}
