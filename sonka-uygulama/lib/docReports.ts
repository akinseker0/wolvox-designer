import "server-only";
// [MÜŞTERİ 2026-12-25] Belge raporları tek düzende: servis fişi, fatura, irsaliye, teklif, sipariş. Aynı süzgeç (tarih aralığı,
// cari / belge no araması, rapora özel seçimler), satır başına belge, altta süzülen satırların toplamı; Excel aynı süzgeçle.
// Tutarlar TL (döviz belgede belgedeki kurla). Taslak ve iptal satırları listede görünür, toplamlara girmez.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n, isoDate } from "./format";
import { addDays } from "./finance";
import { totalsOf, INVOICE_STATUS, INVOICE_TYPE } from "./invoice";
import { WAYBILL_TYPE, waybillInvoiceState, INVOICE_STATE, waybillQtys } from "./waybill-core";
import { QUOTE_STATUS } from "./quoteCalc";
import { ORDER_STATUS } from "./order";
import { PO_STATUS, poTotal } from "./purchaseOrder";
import { quoteInclude, totals as quoteTotals, quoteNoText, quoteParty } from "./quoteData";
import { orderInclude, orderTotals } from "./orderData";

export type Cell = string | number | null;
export type ReportRow = { cells: Cell[]; href?: string; off?: boolean };
export type Report = { head: string[]; money: number[]; rows: ReportRow[]; foot: { label: string; cells: Cell[] }[]; note?: string };
export type Sp = Record<string, string | undefined>;

const D = /^\d{4}-\d{2}-\d{2}$/;
const monthStart = () => { const d = new Date(); return isoDate(new Date(d.getFullYear(), d.getMonth(), 1, 12)); };
/** Süzgecin ortak kısmı: tarih aralığı (varsayılan bu ay) ve arama. */
export function baseFilter(sp: Sp) {
  const bas = sp.bas && D.test(sp.bas) ? sp.bas : monthStart(), bit = sp.bit && D.test(sp.bit) ? sp.bit : isoDate(new Date());
  return { bas, bit, from: new Date(`${bas}T00:00:00+03:00`), to: addDays(new Date(`${bit}T00:00:00+03:00`), 1), q: (sp.q ?? "").trim().slice(0, 80) };
}
const r2 = (v: number) => Math.round(v * 100) / 100;
const day = (d: Date | null | undefined) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "");
const fx = (cur: string, rate: unknown) => (cur === "TRY" ? 1 : n(rate as never) || 0);

/** Servis fişi raporu: biten servisler (bitiş tarihine göre). Ürün = PRODUCT kalemleri, işçilik = SERVICE kalemleri (KDV dahil fiyat). */
export async function fisReport(sp: Sp, opt: { staff: boolean }): Promise<Report> {
  const f = baseFilter(sp);
  const and: Prisma.WorkOrderWhereInput[] = [{ status: { in: ["DONE", "COMPLETED"] } }, { doneAt: { gte: f.from, lt: f.to } }];
  if (f.q) and.push({ OR: [{ customer: { name: { contains: f.q } } }, ...(/^\d+$/.test(f.q) ? [{ orderNo: Number(f.q) }] : [])] });
  if (opt.staff && sp.personel) and.push({ technicianId: sp.personel });
  const wos = await db.workOrder.findMany({
    where: { AND: and }, orderBy: [{ doneAt: "asc" }, { orderNo: "asc" }], take: 5000,
    select: { id: true, orderNo: true, doneAt: true, invoiceStatus: true, externalInvoiceNo: true, customer: { select: { name: true } }, technician: { select: { name: true } }, items: { select: { kind: true, quantity: true, unitPrice: true } } },
  });
  // servisten kesilen fatura (iptal olmayan): workOrderIds içinde
  const invs = wos.length ? await db.invoice.findMany({ where: { direction: "GIDEN", docType: null, cancelledAt: null, status: { not: "CANCELLED" }, createdAt: { gte: addDays(f.from, -1) } }, select: { invoiceNo: true, docNo: true, status: true, workOrderIds: true } }) : [];
  const invOf = new Map<string, string>();
  for (const i of invs) for (const id of (Array.isArray(i.workOrderIds) ? (i.workOrderIds as string[]) : [])) if (!invOf.has(id)) invOf.set(id, i.invoiceNo ?? i.docNo ?? (i.status === "DRAFT" ? "taslak" : ""));
  const want = sp.fatura === "evet" ? true : sp.fatura === "hayir" ? false : null;
  const rows: ReportRow[] = [];
  let tp = 0, ts = 0;
  for (const w of wos) {
    const no = invOf.get(w.id) ?? (w.externalInvoiceNo ? `${w.externalInvoiceNo} (başka yerde)` : "");
    const invoiced = !!no && no !== "taslak";
    if (want !== null && invoiced !== want) continue;
    const sum = (k: string) => r2(w.items.filter((i) => i.kind === k).reduce((a, i) => a + n(i.quantity) * n(i.unitPrice), 0));
    const p = sum("PRODUCT"), s = sum("SERVICE");
    tp += p; ts += s;
    rows.push({ href: `/is-emirleri/${w.id}`, cells: [String(w.orderNo), w.customer.name, day(w.doneAt), ...(opt.staff ? [w.technician?.name ?? "—"] : []), p, s, r2(p + s), no || "—"] });
  }
  return {
    head: ["Fiş no", "Müşteri", "Bitiş", ...(opt.staff ? ["Personel"] : []), "Ürün", "İşçilik", "Genel toplam", "Fatura no"],
    money: opt.staff ? [4, 5, 6] : [3, 4, 5], rows,
    foot: [{ label: `${rows.length} fiş`, cells: [r2(tp), r2(ts), r2(tp + ts), null] }],
    note: "Tutarlar servis kalemlerindeki fiyatlardır (KDV dahil). Servis kalemlerinde ayrı KDV oranı tutulmadığı için KDV sütunu yok.",
  };
}

/** Fatura raporu: satış (giden) ve alış / masraf (işlenmiş gelen) faturaları. Tarih: kesim, taslakta oluşturma. İade eksi. */
export async function invoiceReport(sp: Sp, opt: { sales: boolean; purchase: boolean }): Promise<Report> {
  const f = baseFilter(sp);
  const side = sp.taraf === "satis" || sp.taraf === "alis" ? sp.taraf : "";
  const or: Prisma.InvoiceWhereInput[] = [];
  if (opt.sales && side !== "alis") or.push({ direction: "GIDEN", docType: null });
  if (opt.purchase && side !== "satis") or.push({ docType: { in: ["ALIS", "ALIS_IADE", "MASRAF"] } });
  if (!or.length) return { head: [], money: [], rows: [], foot: [] };
  const and: Prisma.InvoiceWhereInput[] = [{ OR: or }, { OR: [{ issuedAt: { gte: f.from, lt: f.to } }, { issuedAt: null, createdAt: { gte: f.from, lt: f.to } }] }];
  if (f.q) and.push({ OR: [{ customer: { name: { contains: f.q } } }, { buyerName: { contains: f.q } }, { invoiceNo: { contains: f.q } }, { docNo: { contains: f.q } }, { supplierInvoiceNo: { contains: f.q } }] });
  if (sp.tip && INVOICE_TYPE[sp.tip]) and.push({ type: sp.tip as never });
  const invs = await db.invoice.findMany({
    where: { AND: and }, orderBy: [{ issuedAt: "asc" }, { createdAt: "asc" }], take: 5000,
    select: { id: true, invoiceNo: true, docNo: true, supplierInvoiceNo: true, type: true, docType: true, status: true, issuedAt: true, createdAt: true, cancelledAt: true, currency: true, fxRate: true, totals: true, buyerName: true, customer: { select: { name: true } }, items: { select: { net: true, vat: true } } },
  });
  const sum = { SATIS: { net: 0, vat: 0, total: 0, n: 0 }, ALIS: { net: 0, vat: 0, total: 0, n: 0 } };
  const rows: ReportRow[] = invs.map((i) => {
    const purchase = !!i.docType;
    const sign = (!purchase && i.type === "IADE") || i.docType === "ALIS_IADE" ? -1 : 1;
    const k = fx(i.currency, i.fxRate);
    // fatura satırları TL tutulur (dövizli faturada kesimdeki kurla); belge toplamı belge para biriminde
    const net = r2(sign * i.items.reduce((a, l) => a + n(l.net), 0)), vat = r2(sign * i.items.reduce((a, l) => a + n(l.vat), 0)), total = r2(sign * k * totalsOf(i.totals).total);
    const off = i.status !== "SENT" || !!i.cancelledAt;
    if (!off) { const s = sum[purchase ? "ALIS" : "SATIS"]; s.net += net; s.vat += vat; s.total += total; s.n++; }
    const kind = purchase ? (i.docType === "MASRAF" ? "Masraf" : i.docType === "ALIS_IADE" ? "Alış iadesi" : "Alış") : `Satış${i.type !== "SATIS" ? ` · ${INVOICE_TYPE[i.type] ?? i.type}` : ""}`;
    return { off, href: purchase ? `/fatura/alis/${i.id}` : `/fatura/${i.id}`, cells: [day(i.issuedAt ?? i.createdAt), i.invoiceNo ?? i.supplierInvoiceNo ?? i.docNo ?? "—", kind, i.customer?.name ?? i.buyerName ?? "—", net, vat, total, i.cancelledAt ? "İptal" : INVOICE_STATUS[i.status] ?? i.status] };
  });
  const foot = (["SATIS", "ALIS"] as const).filter((s) => (s === "SATIS" ? opt.sales && side !== "alis" : opt.purchase && side !== "satis")).map((s) => ({
    label: `${s === "SATIS" ? "Satış" : "Alış / masraf"} toplamı (${sum[s].n} fatura)`, cells: [r2(sum[s].net), r2(sum[s].vat), r2(sum[s].total), null] as Cell[],
  }));
  return { head: ["Tarih", "No", "Tür", "Cari", "Matrah", "KDV", "Toplam", "Durum"], money: [4, 5, 6], rows, foot, note: "İadeler eksi yazılır. Taslak, hatalı ve iptal faturalar listede soluk görünür, toplamlara girmez. Matrah ve KDV, KDV raporuyla aynı satırlardan hesaplanır." };
}

/** İrsaliye raporu: tarih, tür, cari, faturalanma durumu ve faturası. Tutar satır fiyatlarından (KDV hariç, iskonto düşülmüş). */
export async function waybillReport(sp: Sp): Promise<Report> {
  const f = baseFilter(sp);
  const and: Prisma.WaybillWhereInput[] = [{ date: { gte: f.from, lt: f.to } }];
  if (f.q) and.push({ OR: [{ docNo: { contains: f.q } }, { customer: { name: { contains: f.q } } }, { supplierDocNo: { contains: f.q } }] });
  if (sp.tur && WAYBILL_TYPE[sp.tur]) and.push({ type: sp.tur });
  const wbs = await db.waybill.findMany({
    where: { AND: and }, orderBy: [{ date: "asc" }, { docNo: "asc" }], take: 5000,
    select: { id: true, docNo: true, type: true, status: true, date: true, cancelledAt: true, currency: true, fxRate: true, customer: { select: { name: true } }, warehouse: { select: { name: true } }, toWarehouse: { select: { name: true } }, lines: { select: { id: true, quantity: true, unitPrice: true, discountPct: true, invoicedQty: true, projectItemId: true } } },
  });
  // irsaliye satırından kesilen faturalar (satır kaynağı WB:<satır>)
  const lineIds = new Set(wbs.flatMap((w) => w.lines.map((l) => l.id)));
  const invByWb = new Map<string, { no: string; date: Date | null }[]>();
  if (lineIds.size) {
    const invs = await db.invoice.findMany({ where: { cancelledAt: null, status: { not: "CANCELLED" }, createdAt: { gte: addDays(f.from, -1) }, items: { some: { source: { startsWith: "WB:" } } } }, select: { invoiceNo: true, docNo: true, supplierInvoiceNo: true, issuedAt: true, status: true, items: { select: { source: true, quantity: true } } } });
    const wbOfLine = new Map(wbs.flatMap((w) => w.lines.map((l) => [l.id, w.id] as const)));
    for (const i of invs) {
      const ws = new Set([...waybillQtys(i.items).keys()].map((lid) => wbOfLine.get(lid)).filter(Boolean) as string[]);
      for (const w of ws) { const a = invByWb.get(w) ?? []; a.push({ no: i.invoiceNo ?? i.supplierInvoiceNo ?? i.docNo ?? (i.status === "DRAFT" ? "taslak" : "—"), date: i.issuedAt }); invByWb.set(w, a); }
    }
  }
  const want = sp.fatura === "evet" ? ["FULL", "PART"] : sp.fatura === "hayir" ? ["NONE"] : null;
  const rows: ReportRow[] = [];
  let total = 0, cnt = 0;
  for (const w of wbs) {
    const st = waybillInvoiceState(w);
    if (want && !want.includes(st)) continue;
    const amt = r2(fx(w.currency, w.fxRate) * w.lines.reduce((a, l) => a + n(l.quantity) * n(l.unitPrice) * (1 - n(l.discountPct) / 100), 0));
    const off = !!w.cancelledAt || w.status === "IPTAL";
    if (!off && w.type !== "TRANSFER") { total += amt; cnt++; }
    const inv = invByWb.get(w.id) ?? [];
    const party = w.type === "TRANSFER" ? `${w.warehouse.name} → ${w.toWarehouse?.name ?? "?"}` : w.customer?.name ?? "—";
    rows.push({ off, href: `/irsaliye/${w.id}`, cells: [day(w.date), w.docNo, WAYBILL_TYPE[w.type] ?? w.type, party, w.type === "TRANSFER" ? null : amt, off ? "İptal" : INVOICE_STATE[st], inv.map((x) => x.no).join(", ") || "—", inv.map((x) => day(x.date)).filter(Boolean).join(", ") || "—"] });
  }
  return { head: ["Tarih", "No", "Tür", "Cari / depo", "Tutar (KDV hariç)", "Fatura durumu", "Fatura no", "Fatura tarihi"], money: [4], rows, foot: [{ label: `${cnt} irsaliye (transfer ve iptal hariç)`, cells: [r2(total), null, null, null] }] };
}

/** Teklif raporu: teklif tarihi (oluşturma), durum, toplam. Revizyonu yapılmış eski teklifler sayılmaz (yalnız son revizyon). */
export async function quoteReport(sp: Sp): Promise<Report> {
  const f = baseFilter(sp);
  const and: Prisma.QuoteWhereInput[] = [{ createdAt: { gte: f.from, lt: f.to } }, { supersededAt: null }];
  if (f.q) and.push({ OR: [{ customer: { name: { contains: f.q } } }, { subject: { contains: f.q } }, ...(/^\d+$/.test(f.q) ? [{ quoteNo: Number(f.q) }] : [])] });
  if (sp.durum && QUOTE_STATUS[sp.durum]) and.push({ status: sp.durum as never });
  const qs = await db.quote.findMany({ where: { AND: and }, include: quoteInclude, orderBy: [{ createdAt: "asc" }], take: 5000 });
  const by = new Map<string, { n: number; t: number }>();
  const rows: ReportRow[] = qs.map((q) => {
    const t = r2(quoteTotals(q).total * fx(q.currency, q.fxRate));
    const b = by.get(q.status) ?? { n: 0, t: 0 }; b.n++; b.t += t; by.set(q.status, b);
    return { href: `/teklifler/${q.id}`, cells: [day(q.createdAt), quoteNoText(q), quoteParty(q).name || "—", q.subject ?? "", QUOTE_STATUS[q.status] ?? q.status, t] };
  });
  const foot = Object.keys(QUOTE_STATUS).filter((k) => by.has(k)).map((k) => ({ label: `${QUOTE_STATUS[k]} (${by.get(k)!.n})`, cells: [r2(by.get(k)!.t)] as Cell[] }));
  if (foot.length > 1) foot.push({ label: `Hepsi (${qs.length})`, cells: [r2([...by.values()].reduce((a, b) => a + b.t, 0))] });
  return { head: ["Tarih", "No", "Müşteri", "Konu", "Durum", "Toplam"], money: [5], rows, foot };
}

/** Sipariş raporu: satış siparişleri ve satın alma siparişleri ayrı toplamlı. İptal edilenler toplama girmez. */
export async function orderReport(sp: Sp, opt: { sales: boolean; purchase: boolean }): Promise<Report> {
  const f = baseFilter(sp);
  const side = sp.taraf === "satis" || sp.taraf === "alis" ? sp.taraf : "";
  const rows: (ReportRow & { at: Date })[] = [];
  const sum = { s: { n: 0, t: 0 }, p: { n: 0, t: 0 } };
  if (opt.sales && side !== "alis") {
    const and: Prisma.SalesOrderWhereInput[] = [{ date: { gte: f.from, lt: f.to } }];
    if (f.q) and.push({ OR: [{ docNo: { contains: f.q } }, { customer: { name: { contains: f.q } } }] });
    if (sp.durum && ORDER_STATUS[sp.durum]) and.push({ status: sp.durum });
    for (const o of await db.salesOrder.findMany({ where: { AND: and }, include: orderInclude, take: 5000 })) {
      const t = r2(orderTotals(o).total * fx(o.currency, o.fxRate));
      const off = o.status === "IPTAL";
      if (!off) { sum.s.n++; sum.s.t += t; }
      rows.push({ at: o.date, off, href: `/siparisler/${o.id}`, cells: [day(o.date), o.docNo, "Satış", o.customer.name, ORDER_STATUS[o.status] ?? o.status, day(o.deliveryDate) || "—", t] });
    }
  }
  if (opt.purchase && side !== "satis") {
    const and: Prisma.PurchaseOrderWhereInput[] = [{ date: { gte: f.from, lt: f.to } }];
    if (f.q) and.push({ OR: [{ docNo: { contains: f.q } }, { supplier: { name: { contains: f.q } } }] });
    const pst = sp.durum === "TAMAMLANDI" ? "TAMAM" : sp.durum === "KISMI" ? "KISMI" : sp.durum;
    if (pst && PO_STATUS[pst]) and.push({ status: pst });
    for (const o of await db.purchaseOrder.findMany({ where: { AND: and }, include: { supplier: { select: { name: true } }, lines: true }, take: 5000 })) {
      const t = r2(poTotal(o.lines));
      const off = o.status === "IPTAL";
      if (!off) { sum.p.n++; sum.p.t += t; }
      rows.push({ at: o.date, off, href: `/satin-alma/${o.id}`, cells: [day(o.date), o.docNo, "Satın alma", o.supplier.name, PO_STATUS[o.status] ?? o.status, day(o.deliveryDate) || "—", t] });
    }
  }
  rows.sort((a, b) => a.at.getTime() - b.at.getTime());
  const foot: Report["foot"] = [];
  if (opt.sales && side !== "alis") foot.push({ label: `Satış siparişleri (${sum.s.n})`, cells: [r2(sum.s.t)] });
  if (opt.purchase && side !== "satis") foot.push({ label: `Satın alma siparişleri (${sum.p.n})`, cells: [r2(sum.p.t)] });
  return { head: ["Tarih", "No", "Tür", "Müşteri / tedarikçi", "Durum", "Teslim", "Toplam"], money: [6], rows: rows.map(({ at: _a, ...r }) => { void _a; return r; }), foot, note: "İptal edilen siparişler toplama girmez." };
}
