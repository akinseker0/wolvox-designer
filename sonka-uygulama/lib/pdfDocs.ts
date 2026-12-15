import "server-only";
import type { Invoice } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { lineCalc } from "./quoteCalc";
import { companyInfo, quoteInclude, quoteParty, totals } from "./quoteData";
import { asLines, invTotals, discOf, INVOICE_KIND, INVOICE_TYPE } from "./invoice";
import { renderPdf, money, type PdfSpec } from "./pdf";
import { docBanks, invoiceLook } from "./bank";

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
 *  Tutarlar belgenin para birimindedir; iskonto, tevkifat, istisna kodu ve döviz kuru yazılır. Görünüm Ayarlar > Fatura tanımları'ndan. */
export async function invoicePdf(inv: Invoice): Promise<Buffer> {
  const lines = asLines(inv.lines);
  const t = invTotals(lines, discOf(inv));
  const look = await invoiceLook();
  const cur = inv.currency || "TRY";
  const m = (v: number) => (cur === "TRY" ? money(v) : `${v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`);
  const co = await companyBlock();
  const fx = cur !== "TRY" ? n(inv.fxRate) : 0;
  const spec: PdfSpec = {
    title: inv.kind ? INVOICE_KIND[inv.kind].toLocaleUpperCase("tr") : "FATURA",
    banner: inv.status === "DRAFT" ? "TASLAK · ÖNİZLEME" : inv.status === "CANCELLED" ? "İPTAL EDİLDİ" : inv.environment === "TEST" ? "TEST · RESMİ DEĞİL" : null,
    company: look.logo ? co : { ...co, logo: null },
    meta: [["Fatura no", inv.invoiceNo ?? "—"], ...(inv.docNo ? [["Belge no", inv.docNo] as [string, string]] : []), ["Tarih", day(inv.issuedAt ?? inv.createdAt)], ["Tip", INVOICE_TYPE[inv.type] ?? inv.type],
      ...(fx ? [["Döviz kuru", `1 ${cur} = ${fx.toLocaleString("tr-TR", { maximumFractionDigits: 4 })} TL`] as [string, string]] : []), ...(inv.uuid ? [["ETTN", inv.uuid] as [string, string]] : [])],
    toLabel: "Sayın",
    to: {
      name: inv.buyerName ?? "—",
      lines: [inv.buyerAddress ?? "", inv.buyerTaxNo ? `${inv.buyerTaxNo.length === 11 ? "TC kimlik no" : "Vergi no"}: ${inv.buyerTaxNo}${inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}` : ""].filter(Boolean),
    },
    cols: [{ h: "#", w: 4 }, { h: "Mal / hizmet", w: 36 }, { h: "Miktar", w: 10, align: "right" }, { h: "Birim fiyat", w: 13, align: "right" }, { h: "İnd.", w: 6, align: "right" }, { h: "KDV %", w: 7, align: "right" }, { h: "KDV", w: 11, align: "right" }, { h: "Tutar", w: 13, align: "right" }],
    rows: lines.map((l, i) => {
      const r = t.rows[i];
      const sub = [l.exemptionCode ? `İstisna kodu ${l.exemptionCode}` : "", l.withholdingCode ? `Tevkifat ${l.withholdingCode}: ${m(r?.withholding ?? 0)}` : "", l.gtip ? `GTİP ${l.gtip}` : ""].filter(Boolean).join(" · ");
      return { cells: [String(i + 1), l.name, `${qty(l.quantity)} ${l.unit ?? ""}`.trim(), m(l.unitPrice), l.discountPct ? `%${qty(l.discountPct)}` : "", `%${l.vatRate}`, m(r?.vat ?? 0), m(r?.amount ?? 0)], sub: sub || null };
    }),
    totals: [
      ["Ara toplam", m(t.subtotal)],
      ...(t.discount ? [["Genel iskonto", "−" + m(t.discount)] as [string, string]] : []),
      ["KDV", m(t.vat)],
      ["Genel toplam", m(t.total), !t.withholding],
      ...(t.withholding ? [["Tevkif edilen KDV", "−" + m(t.withholding)] as [string, string], ["Ödenecek", m(t.payable), true] as [string, string, boolean]] : []),
      ...(fx ? [["TL karşılığı", money(Math.round(t.payable * fx * 100) / 100)] as [string, string]] : []),
    ],
    notes: inv.note,
    banks: look.banks, banksLabel: "Ödeme",
    footer: look.footer ?? "Bu çıktı bilgilendirme amaçlıdır; resmi e-Fatura / e-Arşiv belgesi entegratör tarafından düzenlenir.",
    accent: look.accent,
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
