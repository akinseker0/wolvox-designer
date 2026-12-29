import "server-only";
import { db } from "./db";
import { n } from "./format";
import { invCalc, fitToTargets, type InvLine, type InvDiscount } from "./invoiceCalc";
import { lineCalc } from "./quoteCalc";
import { addressLine } from "@/components/address";
import { remainingQty, returnableQty } from "./order";
import { jsonHas } from "@/lib/jsonList";

/** Entegratöre giden (e-Fatura / e-Arşiv) satış faturasının tarihi en çok bu kadar gün geriye olabilir: VUK 231/5'e göre fatura
 *  malın teslimi / hizmetin yapıldığı tarihten itibaren 7 gün içinde düzenlenir (doğrulanmadı; entegratör daha sıkı olabilir). */
export const INVOICE_MAX_BACK_DAYS = 7;

/** Fatura (12-fatura.md). */
export const INVOICE_STATUS: Record<string, string> = { DRAFT: "Taslak", SENT: "Kesildi", ERROR: "Hatalı", CANCELLED: "İptal" };
export const INVOICE_BADGE: Record<string, string> = { DRAFT: "b-CENTER", SENT: "b-COMPLETED", ERROR: "b-POSTPONED", CANCELLED: "b-CANCELLED" };
export const INVOICE_TYPE: Record<string, string> = { SATIS: "Satış", IADE: "İade", ISTISNA: "İstisna", TEVKIFAT: "Tevkifat", IHRAC_KAYITLI: "İhraç kayıtlı", IHRACAT: "İhracat" };
export const INVOICE_KIND: Record<string, string> = { EFATURA: "e-Fatura", EARSIV: "e-Arşiv" };
export type ILine = InvLine & { unit?: string | null };

/** Fatura toplamları (belge para biriminde): subtotal iskontodan önce, net iskontolu matrah, payable = total − tevkifat. */
export const invTotals = (lines: ILine[], d: InvDiscount = {}) => invCalc(lines, d);
/** Kayıtlı faturanın iskonto alanları. */
export const discOf = (inv: { discountPct?: unknown; discountAmount?: unknown }): InvDiscount => ({ discountPct: inv.discountPct == null ? null : Number(inv.discountPct), discountAmount: inv.discountAmount == null ? null : Number(inv.discountAmount) });
/** Kayıtlı totals JSON'u (eski kayıtlarda yalnız subtotal / vat / total vardı). */
export function totalsOf(v: unknown) {
  const t = (v ?? {}) as Record<string, number | undefined>;
  const total = Number(t.total ?? 0), withholding = Number(t.withholding ?? 0);
  return { subtotal: Number(t.subtotal ?? 0), discount: Number(t.discount ?? 0), net: Number(t.net ?? t.subtotal ?? 0), vat: Number(t.vat ?? 0), withholding, total, payable: Number(t.payable ?? total - withholding) };
}
export const asLines = (v: unknown): ILine[] => (Array.isArray(v) ? (v as ILine[]) : []);

/** e-Fatura / e-Arşiv bağlantısının durumu (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv). Ayrıntı lib/einvoice/manager.ts.
 *  Eski adı turkcell; sayfalar değişmesin diye takma ad olarak duruyor. */
export { einvState, einvState as turkcell } from "./einvoice/manager";

/** KDV dahil fiyatı KDV hariçe çevirir (servis ve satış fiyatları KDV dahil tutuluyor). */
const net = (gross: number, vat: number) => Math.round((gross / (1 + vat / 100)) * 10000) / 10000;

/** Seçilen servisler ve satışlardan alıcı ve fatura satırları; hepsi aynı müşteriye ait olmalı. */
export async function fromSources(woIds: string[], saleIds: string[]) {
  const [wos, sales] = await Promise.all([
    woIds.length ? db.workOrder.findMany({ where: { id: { in: woIds } }, include: { items: true, service: true } }) : [],
    saleIds.length ? db.sale.findMany({ where: { id: { in: saleIds } }, include: { lines: { include: { product: true } } } }) : [],
  ]);
  const custIds = [...new Set([...wos.map((w) => w.customerId), ...sales.map((s) => s.customerId)])];
  // Perakende (müşterisiz) satış tek başına faturalanabilir; alıcı elle yazılır. Müşterili kayıtla karışamaz.
  if (custIds.length > 1) return { error: "Yalnız aynı müşterinin servisleri ve satışları tek faturada birleşir" as const };
  const prodIds = wos.flatMap((w) => w.items.filter((i) => i.kind === "PRODUCT" && i.catalogId).map((i) => i.catalogId!));
  const prods = new Map((await db.product.findMany({ where: { id: { in: prodIds } }, select: { id: true, vatRate: true } })).map((p) => [p.id, p.vatRate]));
  const svcIds = [...wos.flatMap((w) => w.items.filter((i) => i.kind === "SERVICE" && i.catalogId).map((i) => i.catalogId!)), ...sales.flatMap((x) => x.lines.filter((l) => l.serviceId).map((l) => l.serviceId!))];
  const svcs = new Map((await db.service.findMany({ where: { id: { in: svcIds } }, select: { id: true, vatRate: true } })).map((x) => [x.id, x.vatRate]));
  const raw: ILine[] = [], targets: number[] = [];
  for (const w of wos) for (const i of w.items) {
    if (i.result === "CANCELLED" || i.result === "NOT_DONE" || n(i.unitPrice) <= 0) continue;
    const vat = (i.catalogId ? (i.kind === "PRODUCT" ? prods.get(i.catalogId) : svcs.get(i.catalogId)) : undefined) ?? 20;
    raw.push({ productId: i.kind === "PRODUCT" ? i.catalogId : null, name: i.name, quantity: n(i.quantity), unitPrice: net(n(i.unitPrice), vat), vatRate: vat, discountPct: 0, source: `WO:${w.id}` });
    targets.push(Math.round(n(i.quantity) * n(i.unitPrice) * 100) / 100);
  }
  for (const s of sales) for (const l of s.lines) {
    const vat = l.product?.vatRate ?? (l.serviceId ? svcs.get(l.serviceId) : undefined) ?? 20;
    const gross = n(l.quantity) * n(l.unitPrice);
    raw.push({ productId: l.productId, name: l.product?.name ?? l.name ?? "", quantity: n(l.quantity), unitPrice: net(n(l.unitPrice), vat), vatRate: vat, discountPct: l.discountPct != null ? n(l.discountPct) : gross > 0 ? Math.round((n(l.discount) / gross) * 10000) / 100 : 0, source: `SALE:${s.id}` });
    targets.push(Math.round((gross - n(l.discount)) * 100) / 100); // satış satırının tahsil edilen tutarı (KDV dahil)
  }
  // [2026-12-29 prova] kuruşlu fiyatta ya da ondalıklı iskonto yüzdesinde fatura toplamı satış / servis toplamından 1 kuruş sapıyordu:
  // KDV hariç fiyatlar satır tutarları ve toplam tutacak şekilde seçilir (invoiceCalc.ts fitToTargets)
  const lines: ILine[] = fitToTargets(raw, targets).lines;
  const customer = custIds[0] ? await db.customer.findUnique({ where: { id: custIds[0] }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null;
  return { customer, lines, wos, sales };
}

export function buyerOf(c: { name: string; taxNumber: string | null; nationalId: string | null; taxOffice: string | null; addresses: Parameters<typeof addressLine>[0][] } | null) {
  if (!c) return { buyerName: "", buyerTaxNo: "", buyerTaxOffice: "", buyerAddress: "" };
  const a = addressLine(c.addresses[0]);
  return { buyerName: c.name, buyerTaxNo: c.taxNumber ?? c.nationalId ?? "", buyerTaxOffice: c.taxOffice ?? "", buyerAddress: a === "—" ? "" : a };
}

/** Bu servis ya da satış için kesilmiş (iptal edilmemiş) e-Fatura. Birleşik faturada satış, fatura numarasından da bulunur. */
export async function issuedInvoiceFor(q: { workOrderId?: string; saleId?: string; externalNo?: string | null }) {
  const or: { workOrderIds?: ReturnType<typeof jsonHas>; saleId?: string; invoiceNo?: string }[] = [];
  if (q.workOrderId) or.push({ workOrderIds: jsonHas(q.workOrderId) });
  if (q.saleId) or.push({ saleId: q.saleId });
  if (q.externalNo) or.push({ invoiceNo: q.externalNo });
  if (!or.length) return null;
  return db.invoice.findFirst({ where: { status: "SENT", OR: or }, select: { id: true, invoiceNo: true } });
}

/** [MÜŞTERİ 8c.9] Siparişten iade faturası: faturalanmış ve henüz iade edilmemiş miktar, sipariş fiyatıyla (KDV hariç),
 *  kaynak "SOR:<satırId>". İade edilen fatura olarak siparişin son kesilmiş faturası önerilir (değiştirilebilir). */
export async function fromOrderReturn(orderId: string) {
  const o = await db.salesOrder.findUnique({ where: { id: orderId }, include: { lines: { orderBy: { sort: "asc" } }, customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
  if (!o) return { error: "Sipariş bulunamadı" as const };
  const lines: ILine[] = o.lines.filter((l) => returnableQty(l) > 0).map((l) => ({
    productId: l.productId, name: l.name, description: l.description, quantity: returnableQty(l), unit: l.unit, vatRate: l.vatRate, discountPct: n(l.discountPct),
    unitPrice: o.pricesIncludeVat ? net(n(l.unitPrice), l.vatRate) : n(l.unitPrice), source: `SOR:${l.id}`,
  }));
  if (!lines.length) return { error: "Siparişte iade edilebilecek faturalanmış miktar yok" as const };
  const wbLines = await db.waybillLine.findMany({ where: { salesOrderLineId: { in: o.lines.map((l) => l.id) } }, select: { id: true } });
  const srcs = [...o.lines.map((l) => `SO:${l.id}`), ...wbLines.map((w) => `WB:${w.id}`)];
  const invs = await db.invoice.findMany({ where: { status: "SENT", type: { not: "IADE" }, direction: "GIDEN", items: { some: { source: { in: srcs } } } }, orderBy: { issuedAt: "desc" }, select: { id: true, invoiceNo: true, docNo: true, issuedAt: true } });
  return { order: o, customer: o.customer, lines, refs: invs };
}

/** [MÜŞTERİ 8c.3] Siparişten fatura: faturalanmamış kalan miktarlar, KDV hariç fiyatla, kaynak "SO:<satırId>".
 *  Siparişin genel indirimi faturalanan kısmın payı kadar KDV hariç tutar olarak aktarılır. */
export async function fromOrder(orderId: string) {
  const o = await db.salesOrder.findUnique({ where: { id: orderId }, include: { lines: { orderBy: { sort: "asc" } }, customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } });
  if (!o) return { error: "Sipariş bulunamadı" as const };
  if (o.cancelledAt) return { error: "Sipariş iptal edilmiş" as const };
  // irsaliyeyle sevk edilenler irsaliyeden faturalanır; burada yalnız henüz sevk edilmemiş kalan gelir
  const left = (l: (typeof o.lines)[number]) => remainingQty(l);
  const lines: ILine[] = o.lines.filter((l) => left(l) > 0).map((l) => ({
    productId: l.productId, name: l.name, description: l.description, quantity: left(l), unit: l.unit, vatRate: l.vatRate, discountPct: n(l.discountPct),
    unitPrice: o.pricesIncludeVat ? net(n(l.unitPrice), l.vatRate) : n(l.unitPrice), source: `SO:${l.id}`,
  }));
  if (!lines.length) return { error: "Siparişte doğrudan faturalanacak (sevk edilmemiş) miktar kalmadı; irsaliyeyle gidenler Faturalanmamış irsaliyeler listesinden faturalanır" as const };
  // genel indirim: siparişte KDV dahil toplamdan düşülüyor; faturada KDV hariç tutar olarak, faturalanan payı kadar
  let discountAmount: number | null = null;
  const gd = n(o.generalDiscount);
  if (gd > 0) {
    const gross = (ls: { quantity: number; unitPrice: number; vatRate: number; discountPct: number }[], incl: boolean) =>
      ls.reduce((a, l) => { const b = l.quantity * l.unitPrice * (1 - l.discountPct / 100); return a + (incl ? b : b * (1 + l.vatRate / 100)); }, 0);
    const all = gross(o.lines.map((l) => ({ quantity: n(l.quantity) - n(l.cancelledQty), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) })), o.pricesIncludeVat);
    const part = gross(lines.map((l) => ({ quantity: l.quantity, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct ?? 0 })), false);
    const netPart = lines.reduce((a, l) => a + l.quantity * l.unitPrice * (1 - (l.discountPct ?? 0) / 100), 0);
    if (all > 0 && part > 0) discountAmount = Math.round(gd * (part / all) * (netPart / part) * 100) / 100;
  }
  // [2026-12-29 prova] KDV dahil siparişte satır tutarı ve genel indirim faturada kuruş sapıyordu: KDV hariç fiyatlar ve indirimin
  // KDV hariç tutarı, satır tutarları siparişteki gibi (lineCalc) ve toplam siparişin kalan payı kadar çıksın diye seçilir.
  // Siparişin tamamı tek faturada kesilirse fatura toplamı sipariş toplamıyla aynıdır.
  const left2 = o.lines.filter((l) => left(l) > 0);
  const targets = left2.map((l) => lineCalc({ name: l.name, quantity: left(l), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }, o.pricesIncludeVat).gross);
  const allGross = o.lines.reduce((a, l) => a + lineCalc({ name: l.name, quantity: n(l.quantity) - n(l.cancelledQty), unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }, o.pricesIncludeVat).gross, 0);
  const partGross = targets.reduce((a, x) => a + x, 0);
  const want = gd > 0 && allGross > 0 ? Math.round((partGross - (Math.abs(partGross - allGross) < 0.005 ? gd : gd * (partGross / allGross))) * 100) / 100 : undefined;
  const fit = fitToTargets(lines, targets, { discountAmount }, want);
  return { order: o, customer: o.customer, lines: fit.lines as ILine[], discountAmount: fit.discountAmount };
}
