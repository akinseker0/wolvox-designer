import "server-only";
import type { Invoice } from "@prisma/client";
import { db } from "./db";
import { n } from "./format";
import { asLines, invTotals, discOf, INVOICE_KIND, INVOICE_TYPE } from "./invoice";
import { companyInfo } from "./quoteData";
import { despatchRefs } from "./waybill-core";
import { asSaleInfo, internetRows, EARSIV_ELEKTRONIK, INTERNET_IBARE, RETURN_SECTION } from "./saleInfo";
import { invoiceBankLines, invoiceLookFull } from "./bank";
import { DESIGN_TEMPLATES, FONT_SCALE, LOGO_BOX, tutarYaziyla, type InvoiceLookFull } from "./invoiceDesign";

// Faturanın çıktı modeli: PDF (lib/pdfDocs) ve yazdırma sayfası (app/fatura-pdf/[id]) aynı modelden çizilir,
// böylece Ayarlar > Fatura tasarımı ikisine de aynı uygulanır. Resmi e-Fatura / e-Arşiv görünümü entegratörün (ya da gömülen XSLT'nin).

export type InvoiceLike = Pick<Invoice, "kind" | "type" | "status" | "environment" | "invoiceNo" | "docNo" | "uuid" | "issuedAt" | "createdAt" | "dueDate" | "currency" | "fxRate" | "buyerName" | "buyerAddress" | "buyerTaxNo" | "buyerTaxOffice" | "note" | "lines" | "discountPct" | "discountAmount" | "refInvoiceNo" | "refInvoiceDate" | "saleInfo">;

export type ViewCol = { key: string; h: string; w: number; align?: "left" | "right" };
export type InvoiceView = {
  look: InvoiceLookFull;
  template: keyof typeof DESIGN_TEMPLATES;
  scale: number;
  logoBox: [number, number];
  title: string;
  banner: string | null;
  company: { name: string; logo: string | null; lines: string[] };
  headerNote: string | null;
  meta: [string, string][];
  to: { name: string; lines: string[] };
  cols: ViewCol[];
  rows: { cells: string[]; sub: string | null }[];
  totals: [string, string, boolean?][];
  words: string | null;
  notes: string | null;
  banks: string[];
  /** notlardan sonra başlıklı bölümler (internet satışı bilgisi, iade bölümü) */
  sections: { label: string; text: string }[];
  footer: string;
  signatures: string[];
};

const DEFAULT_FOOTER = "Bu çıktı bilgilendirme amaçlıdır; resmi e-Fatura / e-Arşiv belgesi entegratör tarafından düzenlenir.";
const qtyText = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
const day = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
const money = (v: number, cur: string) => `${v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur === "TRY" ? "TL" : cur}`;

/** Ayarlar'daki görünümle (ya da önizlemede verilen görünümle) faturanın çıktı modeli. */
export async function invoiceView(inv: InvoiceLike, override?: { look: InvoiceLookFull }): Promise<InvoiceView> {
  const look = override?.look ?? (await invoiceLookFull());
  const [co, banks] = await Promise.all([companyInfo(), look.fields.banka ? invoiceBankLines(look.bankIds) : Promise.resolve([] as string[])]);
  const lines = asLines(inv.lines);
  const t = invTotals(lines, discOf(inv));
  const cur = inv.currency || "TRY";
  const m = (v: number) => money(v, cur);
  const fx = cur !== "TRY" ? n(inv.fxRate) : 0;
  const f = look.fields, c = look.cols;

  // ürün kodları (yalnız sütun açıksa)
  const ids = c.kod ? [...new Set(lines.map((l) => l.productId).filter((x): x is string => !!x))] : [];
  const codes = ids.length ? new Map((await db.product.findMany({ where: { id: { in: ids } }, select: { id: true, code: true } })).map((p) => [p.id, p.code ?? ""])) : new Map<string, string>();

  const cols: ViewCol[] = [
    ...(c.sira ? [{ key: "sira", h: "#", w: 4 }] : []),
    ...(c.kod ? [{ key: "kod", h: "Kod", w: 10 }] : []),
    { key: "ad", h: "Mal / hizmet", w: 34 - (c.kod ? 6 : 0) + (c.kdvTutar ? 0 : 6) + (c.indirim ? 0 : 3) + (c.kdvOran ? 0 : 3) },
    { key: "miktar", h: "Miktar", w: 10, align: "right" },
    { key: "fiyat", h: "Birim fiyat", w: 14, align: "right" },
    ...(c.indirim ? [{ key: "indirim", h: "İnd.", w: 6, align: "right" as const }] : []),
    ...(c.kdvOran ? [{ key: "kdvOran", h: "KDV %", w: 7, align: "right" as const }] : []),
    ...(c.kdvTutar ? [{ key: "kdvTutar", h: "KDV", w: 11, align: "right" as const }] : []),
    { key: "tutar", h: "Tutar", w: 14, align: "right" },
  ];
  const rows = lines.map((l, i) => {
    const r = t.rows[i];
    const cell: Record<string, string> = {
      sira: String(i + 1), kod: (l.productId && codes.get(l.productId)) || "", ad: l.name,
      miktar: `${qtyText(Number(l.quantity))} ${l.unit ?? ""}`.trim(), fiyat: m(Number(l.unitPrice)),
      indirim: l.discountPct ? `%${qtyText(Number(l.discountPct))}` : "", kdvOran: `%${l.vatRate}`, kdvTutar: m(r?.vat ?? 0), tutar: m(r?.amount ?? 0),
    };
    const sub = [l.exemptionCode ? `İstisna kodu ${l.exemptionCode}` : "", l.withholdingCode ? `Tevkifat ${l.withholdingCode}: ${m(r?.withholding ?? 0)}` : "", l.gtip ? `GTİP ${l.gtip}` : ""].filter(Boolean).join(" · ");
    return { cells: cols.map((k) => cell[k.key] ?? ""), sub: sub || null };
  });

  const meta: [string, string][] = [["Fatura no", inv.invoiceNo ?? "—"]];
  if (f.belgeNo && inv.docNo) meta.push(["Belge no", inv.docNo]);
  // e-Arşiv Başvuru Kılavuzu 5.1.3: e-Arşiv faturada saat ve dakika da yazılır
  const hm = inv.kind === "EARSIV" && inv.issuedAt ? ` ${inv.issuedAt.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" })}` : "";
  meta.push(["Tarih", day(inv.issuedAt ?? inv.createdAt) + hm]);
  if (f.vade && inv.dueDate) meta.push(["Son ödeme", day(inv.dueDate)]);
  if (f.tip) meta.push(["Tip", INVOICE_TYPE[inv.type] ?? inv.type]);
  if (inv.type === "IADE" && inv.refInvoiceNo) meta.push(["İade edilen fatura", `${inv.refInvoiceNo}${inv.refInvoiceDate ? ` · ${day(inv.refInvoiceDate)}` : ""}`]);
  if (f.kur && fx) meta.push(["Döviz kuru", `1 ${cur} = ${fx.toLocaleString("tr-TR", { maximumFractionDigits: 4 })} TL`]);
  // VUK md. 230/5: irsaliyeden kesilen faturada irsaliye no ve sevk tarihi
  for (const d of await despatchRefs(db, lines)) meta.push(["İrsaliye", `${d.id} · ${day(d.date)}`]);
  if (f.ettn && inv.uuid) meta.push(["ETTN", inv.uuid]);

  // [GİB] internet satışı (509 Tebliğ IV.2.4.5) ve iade bölümü (e-Arşiv Başvuru Kılavuzu 5.1.4); elektronik iletilen e-Arşivde ibare
  const si = asSaleInfo(inv.saleInfo);
  const sections: { label: string; text: string }[] = [];
  if (si?.internet && inv.type !== "IHRACAT") {
    sections.push({ label: "İnternet satışı", text: [INTERNET_IBARE, ...internetRows(si.internet).map(([k, v]) => `${k}: ${v}`)].join("\n") });
    sections.push({ label: "İade bölümü", text: RETURN_SECTION });
  }
  const eArsivLine = inv.kind === "EARSIV" && si?.send === "ELEKTRONIK" ? EARSIV_ELEKTRONIK : null;

  const totals: [string, string, boolean?][] = [["Ara toplam", m(t.subtotal)]];
  if (t.discount) totals.push(["Genel iskonto", "−" + m(t.discount)]);
  totals.push(["KDV", m(t.vat)], ["Genel toplam", m(t.total), !t.withholding]);
  if (t.withholding) totals.push(["Tevkif edilen KDV", "−" + m(t.withholding)], ["Ödenecek", m(t.payable), true]);
  if (f.kur && fx) totals.push(["TL karşılığı", money(Math.round(t.payable * fx * 100) / 100, "TRY")]);

  return {
    look, template: look.template, scale: FONT_SCALE[look.size], logoBox: LOGO_BOX[look.logoSize],
    title: look.title ? look.title.toLocaleUpperCase("tr") : inv.kind ? INVOICE_KIND[inv.kind].toLocaleUpperCase("tr") : "FATURA",
    banner: inv.status === "DRAFT" ? "TASLAK · ÖNİZLEME" : inv.status === "CANCELLED" ? "İPTAL EDİLDİ" : inv.environment === "TEST" ? "TEST · RESMİ DEĞİL" : null,
    company: {
      name: co.name, logo: look.logo === "yok" ? null : co.logo,
      lines: [co.address, co.phones.join(" · "), [...co.emails, co.website].filter(Boolean).join(" · "), co.tax ? `Vergi dairesi / no: ${co.tax}` : "", co.legal].filter(Boolean),
    },
    headerNote: look.headerNote || null,
    meta,
    to: {
      name: inv.buyerName ?? "—",
      lines: [inv.buyerAddress ?? "", inv.buyerTaxNo ? `${inv.buyerTaxNo.length === 11 ? "TC kimlik no" : "Vergi no"}: ${inv.buyerTaxNo}${inv.buyerTaxOffice ? ` · ${inv.buyerTaxOffice}` : ""}` : ""].filter(Boolean),
    },
    cols, rows, totals,
    words: f.yaziyla ? tutarYaziyla(t.withholding ? t.payable : t.total, cur) : null,
    notes: f.not ? inv.note : null,
    banks,
    sections,
    footer: [eArsivLine, look.footer || DEFAULT_FOOTER].filter(Boolean).join("\n"),
    signatures: f.imza ? ["Teslim eden", "Teslim alan"] : [],
  };
}

/** Tasarım önizlemesi için örnek fatura (veritabanına yazılmaz). Su arıtma cihazı ve filtre satırlarıyla. */
export function sampleInvoice(currency = "TRY"): InvoiceLike {
  const now = new Date();
  return {
    kind: "EARSIV", type: "SATIS", status: "SENT", environment: "LIVE", invoiceNo: "ORN2026000000123", docNo: "S-000123", uuid: "00000000-0000-4000-8000-000000000000",
    issuedAt: now, createdAt: now, dueDate: new Date(+now + 30 * 86400_000), currency, fxRate: currency === "TRY" ? null : (35.1234 as never),
    buyerName: "Örnek Müşteri Ltd. Şti.", buyerAddress: "Örnek Mah. Deneme Sok. No: 1, Kadıköy / İstanbul", buyerTaxNo: "1234567890", buyerTaxOffice: "Kadıköy",
    note: "Kurulum ve ilk filtre değişimi dahildir.",
    lines: [
      { name: "Su arıtma cihazı (5 aşamalı)", quantity: 1, unit: "Adet", unitPrice: 9500, vatRate: 20, discountPct: 5 },
      { name: "Yedek filtre seti", quantity: 2, unit: "Set", unitPrice: 750, vatRate: 20, discountPct: 0 },
      { name: "Kurulum hizmeti", quantity: 1, unit: "Saat", unitPrice: 600, vatRate: 20, discountPct: 0 },
    ] as never,
    discountPct: null, discountAmount: null, refInvoiceNo: null, refInvoiceDate: null, saleInfo: null,
  };
}
