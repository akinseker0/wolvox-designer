import "server-only";
import { FEATURES } from "./features";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n, showPhone } from "./format";
import { lineCalc, quoteCalc } from "./quoteCalc";
import { companyInfo, quoteInclude, quoteParty, totals } from "./quoteData";
import { renderPdf, money, logoBuffer, type PdfSpec } from "./pdf";
import { docBanks } from "./bank";
import { invoiceView, type InvoiceLike } from "./invoiceView";
import { invoiceLookFull } from "./bank";
import { FONT_SCALE, LOGO_BOX } from "./invoiceDesign";
import type { InvoiceLookFull } from "./invoiceDesign";
import { COST_TYPE, PRIORITY, REQUEST_TYPE, costTotals } from "./service-core";
import { addressLine } from "@/components/address";

const qty = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
const day = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });

export async function companyBlock() {
  const co = await companyInfo();
  return {
    name: co.name, logo: co.logo,
    lines: [co.address, co.phones.join(" · "), [...co.emails, co.website].filter(Boolean).join(" · "), co.tax ? `Vergi dairesi / no: ${co.tax}` : "", co.legal].filter(Boolean),
  };
}

/** Fatura PDF'i. Resmi e-Fatura/e-Arşiv belgesi değildir; resmi belge entegratörden gelir.
 *  Görünüm Ayarlar > Fatura tasarımı'ndan (lib/invoiceView); önizlemede kaydedilmemiş görünüm verilebilir. */
export async function invoicePdf(inv: InvoiceLike, override?: { look: InvoiceLookFull }): Promise<Buffer> {
  const v = await invoiceView(inv, override);
  const spec: PdfSpec = {
    title: v.title, banner: v.banner, company: v.company, meta: v.meta, toLabel: "Sayın", to: v.to,
    cols: v.cols.map(({ h, w, align }) => ({ h, w, align })), rows: v.rows, totals: v.totals,
    notes: v.notes, notesLabel: "Not", sections: v.sections, banks: v.banks, banksLabel: "Ödeme", footer: v.footer, accent: v.look.accent,
    template: v.template, scale: v.scale, logoPos: v.look.logo === "sag" ? "sag" : "sol", logoBox: v.logoBox,
    headerNote: v.headerNote, words: v.words, signatures: v.signatures,
  };
  return renderPdf(spec);
}

/** Teklif / sipariş ortak satır ve toplam blokları (belge para biriminde). */
async function docBody(d: { generalDiscountPct?: Prisma.Decimal | null; pricesIncludeVat: boolean; currency: string; fxRate: Prisma.Decimal | null; showImages?: boolean; lines: { name: string; description: string | null; quantity: Prisma.Decimal; unit: string | null; unitPrice: Prisma.Decimal; vatRate: number; discountPct: Prisma.Decimal; productId: string | null }[] }, t: { subtotal: number; vat: number; discount: number; total: number }) {
  const cur = d.currency;
  const m = (v: number) => money(v, cur);
  const imgs = new Map<string, Buffer>();
  if (d.showImages) {
    const ids = [...new Set(d.lines.map((l) => l.productId).filter((x): x is string => !!x))];
    const ps = ids.length ? await db.product.findMany({ where: { id: { in: ids } }, select: { id: true, imageUrl: true } }) : [];
    for (const p of ps) { const b = await logoBuffer(p.imageUrl); if (b) imgs.set(p.id, b); }
  }
  const withImg = d.showImages && imgs.size > 0;
  const cols: PdfSpec["cols"] = [{ h: "#", w: 4 }, ...(withImg ? [{ h: "Görsel", w: 9, img: true }] : []), { h: "Ürün / hizmet", w: withImg ? 31 : 40 }, { h: "Adet", w: 10, align: "right" }, { h: `Birim fiyat (KDV ${d.pricesIncludeVat ? "dahil" : "hariç"})`, w: 16, align: "right" }, { h: "KDV", w: 7, align: "right" }, { h: "İnd.", w: 7, align: "right" }, { h: "Tutar", w: 16, align: "right" }];
  const rows = d.lines.map((l, i) => {
    const c = lineCalc({ name: l.name, quantity: n(l.quantity), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }, d.pricesIncludeVat);
    const cells = [String(i + 1), ...(withImg ? [""] : []), l.name, `${qty(n(l.quantity))} ${l.unit ?? ""}`.trim(), m(n(l.unitPrice)), `%${l.vatRate}`, n(l.discountPct) ? `%${qty(n(l.discountPct))}` : "", m(c.amount)];
    return { cells, sub: l.description, image: l.productId ? imgs.get(l.productId) ?? null : null };
  });
  const fx = cur !== "TRY" && n(d.fxRate ?? 0) > 0 ? n(d.fxRate ?? 0) : 0;
  const totals: PdfSpec["totals"] = [["Ara toplam (KDV hariç)", m(t.subtotal)], ["KDV", m(t.vat)], ...(t.discount ? [[d.generalDiscountPct != null && n(d.generalDiscountPct) ? `Genel iskonto (%${qty(n(d.generalDiscountPct))})` : "Genel indirim", "−" + m(t.discount)] as [string, string]] : []), ["Genel toplam", m(t.total), true],
    ...(fx ? [[`TL karşılığı (1 ${cur} = ${fx.toLocaleString("tr-TR", { maximumFractionDigits: 4 })} TL)`, money(t.total * fx)] as [string, string]] : [])];
  return { cols, rows, totals };
}

export async function quotePdf(id: string): Promise<{ buf: Buffer; no: string } | null> {
  const q = await db.quote.findUnique({ where: { id }, include: quoteInclude });
  if (!q) return null;
  const p = quoteParty(q);
  const t = totals(q);
  const no = `${q.quoteNo}${q.revisionNo ? `-R${q.revisionNo}` : ""}`;
  const body = await docBody(q, t);
  const spec: PdfSpec = {
    title: "FİYAT TEKLİFİ",
    company: await companyBlock(),
    meta: [["Teklif no", no], ["Tarih", day(q.revisionNo ? q.updatedAt : q.createdAt)], ...(q.validUntil ? [["Geçerlilik", day(q.validUntil)] as [string, string]] : []), ...(q.currency !== "TRY" ? [["Para birimi", q.currency] as [string, string]] : [])],
    toLabel: "Sayın",
    to: { name: p.name, lines: [p.address, p.phoneShow, p.tax ? `Vergi dairesi / no: ${p.tax}` : ""].filter(Boolean) },
    subject: q.subject,
    ...body,
    notesLabel: "Notlar",
    notes: q.notes,
    sections: [{ label: "Ödeme koşulları", text: q.paymentTerms ?? "" }, { label: "Teslimat koşulları", text: q.deliveryTerms ?? "" }, { label: "Garanti koşulları", text: q.warrantyTerms ?? "" }],
    banks: await docBanks(),
  };
  return { buf: await renderPdf(spec), no };
}

/** Sipariş onay formu (müşteriye gönderilecek sipariş özeti). */
export async function orderPdf(id: string): Promise<{ buf: Buffer; no: string } | null> {
  const o = await db.salesOrder.findUnique({ where: { id }, include: { lines: { orderBy: { sort: "asc" } }, customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
  if (!o) return null;
  const t = quoteCalc(o.lines.map((l) => ({ name: l.name, quantity: n(l.quantity), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) })), o.pricesIncludeVat, n(o.generalDiscount));
  const body = await docBody({ ...o, showImages: false }, t);
  const c = o.customer;
  const spec: PdfSpec = {
    title: "SİPARİŞ FORMU",
    banner: o.status === "IPTAL" ? "İPTAL EDİLDİ" : null,
    company: await companyBlock(),
    meta: [["Sipariş no", o.docNo], ["Tarih", day(o.date)], ...(o.deliveryDate ? [["Teslim tarihi", day(o.deliveryDate)] as [string, string]] : []), ...(o.currency !== "TRY" ? [["Para birimi", o.currency] as [string, string]] : [])],
    toLabel: "Sayın",
    to: { name: c.name, lines: [o.shipAddress ? `Sevk adresi: ${o.shipAddress}` : "", showPhone(c.phone), [c.taxOffice, c.taxNumber].filter(Boolean).length ? `Vergi dairesi / no: ${[c.taxOffice, c.taxNumber].filter(Boolean).join(" / ")}` : ""].filter(Boolean) },
    ...body,
    notesLabel: "Not",
    notes: o.note,
    sections: [{ label: "Ödeme koşulları", text: o.paymentTerms ?? "" }, { label: "Teslimat koşulları", text: o.deliveryTerms ?? "" }],
    banks: await docBanks(),
  };
  return { buf: await renderPdf(spec), no: o.docNo };
}

/** [MÜŞTERİ 9a.4] İrsaliye çıktısı (sevk irsaliyesi). Görünüm (şablon, renk, logo, yazı boyutu) Ayarlar > Fatura tasarımı'ndan.
 *  Resmi e-İrsaliye değildir; resmi belge entegratörden gelir ("e-İrsaliye PDF"). e-İrsaliye kesildiyse no ve ETTN yazılır. */
export async function waybillPdf(id: string): Promise<{ buf: Buffer; no: string } | null> {
  const w = await db.waybill.findUnique({ where: { id }, include: { lines: { orderBy: { sort: "asc" } }, customer: true, warehouse: { select: { name: true } }, toWarehouse: { select: { name: true } }, salesOrder: { select: { docNo: true } } } });
  if (!w) return null;
  const look = await invoiceLookFull();
  const TITLE: Record<string, string> = { SATIS: "SEVK İRSALİYESİ", ALIS: "ALIŞ İRSALİYESİ", SATIS_IADE: "İADE İRSALİYESİ (GELEN)", ALIS_IADE: "İADE İRSALİYESİ", TRANSFER: "DEPOLAR ARASI SEVK İRSALİYESİ" };
  const METHOD: Record<string, string> = { KENDI_ARAC: "Kendi aracımız", KARGO: "Kargo", NAKLIYECI: "Nakliyeci", MUSTERI: "Müşteri teslim aldı" };
  const c = w.customer;
  const ship = [
    w.deliveryMethod ? METHOD[w.deliveryMethod] ?? w.deliveryMethod : "",
    w.plate ? `Plaka: ${w.plate}${w.trailerPlate ? ` / dorse ${w.trailerPlate}` : ""}` : "",
    w.driverName ? `Sürücü: ${w.driverName}${w.driverPhone ? ` (${showPhone(w.driverPhone)})` : ""}` : "",
    w.carrierName ? `Taşıyıcı: ${w.carrierName}${w.carrierTaxNo ? ` (VKN ${w.carrierTaxNo})` : ""}` : "",
    w.cargoCompany ? `Kargo: ${w.cargoCompany}${w.cargoTrackNo ? `, takip no ${w.cargoTrackNo}` : ""}` : "",
  ].filter(Boolean).join(" · ");
  // Resmi başlık ve GİB numarası yalnız entegratöre ulaşmışsa; deneme kaydı ayrıca işaretlenir.
  const einv = w.einvNo && (w.einvStatus === "GONDERILDI" || w.einvStatus === "DENEME") ? w.einvStatus : null;
  const co = await companyBlock();
  const spec: PdfSpec = {
    title: einv && einv !== "DENEME" ? "e-İRSALİYE" : TITLE[w.type] ?? "İRSALİYE",
    banner: w.cancelledAt ? "İPTAL EDİLDİ" : einv === "DENEME" || (einv && w.einvEnv === "TEST") ? "e-İRSALİYE DENEME · RESMİ DEĞİL" : w.einvStatus === "BEKLIYOR" || w.einvStatus === "HATA" ? "e-İRSALİYE GÖNDERİLMEDİ" : null,
    company: { ...co, logo: look.logo === "yok" ? null : co.logo },
    meta: [
      ...(einv ? [["e-İrsaliye no", w.einvNo!] as [string, string]] : []),
      ["İrsaliye no", w.docNo], ["Düzenleme tarihi", day(w.einvSentAt ?? w.date)], ...(w.shipDate ? [["Sevk tarihi", day(w.shipDate)] as [string, string]] : []),
      ...(w.salesOrder ? [["Sipariş no", w.salesOrder.docNo] as [string, string]] : []), ...(w.supplierDocNo ? [["Tedarikçi irsaliye no", w.supplierDocNo] as [string, string]] : []),
      ...(einv && w.einvUuid ? [["ETTN", w.einvUuid] as [string, string]] : []),
    ],
    toLabel: c ? "Sayın" : "Depo",
    to: c
      ? { name: c.name, lines: [w.shipAddress ? `Sevk adresi: ${w.shipAddress}` : "", showPhone(c.phone), [c.taxOffice, c.taxNumber ?? c.nationalId].filter(Boolean).length ? `Vergi dairesi / no: ${[c.taxOffice, c.taxNumber ?? c.nationalId].filter(Boolean).join(" / ")}` : ""].filter(Boolean) }
      : { name: `${w.warehouse.name} → ${w.toWarehouse?.name ?? ""}`, lines: w.shipAddress ? [w.shipAddress] : [] },
    cols: [{ h: "#", w: 5 }, { h: "Ürün", w: 55 }, { h: "Miktar", w: 15, align: "right" }, { h: "Seri / lot", w: 25 }],
    rows: w.lines.map((l, i) => ({ cells: [String(i + 1), l.name, `${qty(n(l.quantity))} ${l.unit ?? ""}`.trim(), l.serials ?? ""] })),
    totals: [["Toplam kalem", String(w.lines.length)]],
    notesLabel: "Not",
    notes: w.note,
    sections: ship ? [{ label: "Sevk bilgisi", text: ship }] : [],
    signatures: ["Teslim eden", "Teslim alan"],
    accent: look.accent, template: look.template, scale: FONT_SCALE[look.size], logoPos: look.logo === "sag" ? "sag" : "sol", logoBox: LOGO_BOX[look.logoSize],
  };
  return { buf: await renderPdf(spec), no: w.einvNo && einv !== "DENEME" ? w.einvNo : w.docNo };
}

/** [MÜŞTERİ 10b.18] Servis formu PDF'i: WhatsApp ile paylaşılan süreli bağlantı ve indirme için.
 *  Müşteri ekranda imzaladıysa imza resmi müşteri kutusuna basılır. */
export async function servicePdf(id: string, opts: { noPrices?: boolean } = {}): Promise<{ buf: Buffer; no: string } | null> {
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: { customer: true, address: true, customerDevice: true, service: true, technician: true, items: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  if (!wo) return null;
  const hm = (v: Date) => v.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
  const paid = wo.payments.reduce((s, p) => s + n(p.amount), 0);
  const sub = costTotals(wo.items);
  const dev = wo.customerDevice;
  const rows = wo.items.map((i, k) => ({
    cells: [String(k + 1), `${i.name}${FEATURES.cihazGaranti && i.warranty ? " (garanti)" : ""}`, COST_TYPE[i.costType ?? (i.kind === "PRODUCT" ? "PARCA" : "DIGER")] ?? "", qty(n(i.quantity)), ...(opts.noPrices ? [] : [money(n(i.unitPrice)), money(n(i.unitPrice) * n(i.quantity))])],
  }));
  const info = [
    `Talep türü: ${REQUEST_TYPE[wo.requestType] ?? wo.requestType} · Öncelik: ${PRIORITY[wo.priority] ?? wo.priority} · Hizmet: ${wo.service.name}`,
    dev ? `Cihaz: ${[dev.label, dev.brand, dev.model].filter(Boolean).join(" ")}${dev.serialNo ? `, seri no ${dev.serialNo}` : ""}${FEATURES.cihazGaranti && dev.warrantyEnd ? `, garanti bitişi ${day(dev.warrantyEnd)}` : ""}` : "",
    wo.appointmentAt ? `Randevu: ${day(wo.appointmentAt)}\u00a0${hm(wo.appointmentAt)}${wo.appointmentEnd ? `–${hm(wo.appointmentEnd)}` : ""}` : "",
    wo.startedAt || wo.doneAt ? `Başlama: ${wo.startedAt ? `${day(wo.startedAt)}\u00a0${hm(wo.startedAt)}` : "—"} · Bitiş: ${wo.doneAt ? `${day(wo.doneAt)}\u00a0${hm(wo.doneAt)}` : "—"}` : "",
    FEATURES.cihazGaranti ? `Garanti: ${wo.underWarranty ? "Garanti kapsamında" : "Garanti dışı"}` : "",
  ].filter(Boolean).join("\n");
  const spec: PdfSpec = {
    title: "SERVİS FİŞİ",
    banner: wo.status === "CANCELLED" ? "İPTAL EDİLDİ" : null,
    company: await companyBlock(),
    meta: [["Fiş no", String(wo.orderNo)], ["Tarih", day(wo.doneAt ?? wo.scheduledAt ?? wo.createdAt)], ...(wo.technician ? [["Personel", wo.technician.name] as [string, string]] : [])],
    toLabel: "Sayın",
    to: { name: wo.customer.name, lines: [wo.address || wo.addressSnapshot ? addressLine((wo.address ?? wo.addressSnapshot) as never) : "", showPhone(wo.customer.phone)].filter(Boolean) },
    cols: [{ h: "#", w: 5 }, { h: "Yapılan işlem / malzeme", w: 40 }, { h: "Tür", w: 11 }, { h: "Miktar", w: 10, align: "right" }, ...(opts.noPrices ? [] : [{ h: "Birim fiyat", w: 16, align: "right" as const }, { h: "Tutar", w: 18, align: "right" as const }])],
    rows,
    totals: opts.noPrices ? [] : [
      ...(["PARCA", "ISCILIK", "ULASIM", "DIGER"] as const).filter((k) => sub[k]).map((k) => [COST_TYPE[k], money(sub[k])] as [string, string]),
      ["Toplam", money(n(wo.totalAmount)), true], ["Tahsil edilen", money(paid)], ["Kalan", money(n(wo.totalAmount) - paid)],
    ],
    notesLabel: "Personel notu",
    notes: wo.closeNote,
    sections: [{ label: "Servis bilgisi", text: info }, { label: "Bildirilen arıza", text: wo.faultText ?? "" }, { label: "Tespit (teşhis)", text: wo.diagnosis ?? "" }],
    signatures: [
      { label: "Teslim eden (personel)", name: wo.technician?.name ?? null },
      { label: "Teslim alan (müşteri)", name: wo.signedName ? `${wo.signedName}${wo.signedAt ? ` · ${day(wo.signedAt)} ${hm(wo.signedAt)}` : ""}` : null, image: await logoBuffer(wo.signatureUrl) },
    ],
    footer: "Yukarıda belirtilen işlemler yapılmış, cihaz çalışır durumda teslim edilmiştir.",
  };
  return { buf: await renderPdf(spec), no: String(wo.orderNo) };
}
