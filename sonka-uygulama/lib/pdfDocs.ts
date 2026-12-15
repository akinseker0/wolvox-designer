import "server-only";
import type { Invoice } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { lineCalc } from "./quoteCalc";
import { companyInfo, quoteInclude, quoteParty, totals } from "./quoteData";
import { asLines, invTotals, INVOICE_KIND, INVOICE_TYPE } from "./invoice";
import { renderPdf, money, type PdfSpec } from "./pdf";
import { defaultTlIban, docBanks } from "./bank";

const qty = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
const day = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export async function companyBlock() {
  const co = await companyInfo();
  return {
    name: co.name, logo: co.logo,
    lines: [co.address, co.phones.join(" · "), [...co.emails, co.website].filter(Boolean).join(" · "), co.tax ? `Vergi dairesi / no: ${co.tax}` : ""].filter(Boolean),
  };
}

/** Fatura PDF'i. Resmi e-Fatura/e-Arşiv belgesi değildir; resmi belge entegratörden gelir. */
export async function invoicePdf(inv: Invoice): Promise<Buffer> {
  const lines = asLines(inv.lines);
  const t = invTotals(lines);
  const iban = await defaultTlIban();
  const spec: PdfSpec = {
    title: inv.kind ? INVOICE_KIND[inv.kind].toLocaleUpperCase("tr") : "FATURA",
    banner: inv.status === "DRAFT" ? "TASLAK · ÖNİZLEME" : inv.status === "CANCELLED" ? "İPTAL EDİLDİ" : inv.environment === "TEST" ? "TEST · RESMİ DEĞİL" : null,
    company: await companyBlock(),
    meta: [["Fatura no", inv.invoiceNo ?? "—"], ...(inv.docNo ? [["Belge no", inv.docNo] as [string, string]] : []), ["Tarih", day(inv.issuedAt ?? inv.createdAt)], ["Tip", INVOICE_TYPE[inv.type] ?? inv.type], ...(inv.uuid ? [["ETTN", inv.uuid] as [string, string]] : [])],
    toLabel: "Sayın",
    to: {
      name: inv.buyerName ?? "—",
      lines: [inv.buyerAddress ?? "", inv.buyerTaxNo ? `${inv.buyerTaxNo.length === 11 ? "TC kimlik no" : "Vergi no"}: ${inv.buyerTaxNo}${inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}` : ""].filter(Boolean),
    },
    cols: [{ h: "#", w: 4 }, { h: "Mal / hizmet", w: 40 }, { h: "Miktar", w: 10, align: "right" }, { h: "Birim fiyat", w: 14, align: "right" }, { h: "KDV %", w: 8, align: "right" }, { h: "KDV", w: 11, align: "right" }, { h: "Tutar", w: 14, align: "right" }],
    rows: lines.map((l, i) => {
      const c = lineCalc(l, false);
      return { cells: [String(i + 1), l.name, `${qty(l.quantity)} ${l.unit ?? ""}`.trim(), money(l.unitPrice), `%${l.vatRate}`, money(c.vat), money(c.gross)] };
    }),
    totals: [["Ara toplam", money(t.subtotal)], ["KDV", money(t.vat)], ["Genel toplam", money(t.total), true]],
    banks: iban ? [`IBAN ${iban}`] : [], banksLabel: "Ödeme",
    footer: "Bu çıktı bilgilendirme amaçlıdır; resmi e-Fatura / e-Arşiv belgesi entegratör tarafından düzenlenir.",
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
