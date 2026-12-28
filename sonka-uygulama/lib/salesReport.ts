import "server-only";
// [WOLVOX] Satış analizleri: Stok Bazlı Fatura Raporu, Stok Kâr / Zarar Raporu, Cari Hareket Analizi (Aylık),
// Stok Hareket Analizi (Aylık), En Çok Satış Yapılan Müşteri / Ürün Grupları.
//
// Wolvox'taki gibi yalnız kesilmiş satış faturalarından hesaplanır (FATURA / FATURAHR, FATURA_DURUMU satış ve satış iade;
// kullanıcı kararı 2026-12-21). Faturası kesilmemiş servis, mağaza satışı ve proje kalemi rapora girmez.
//   - Fatura: giden, kesilmiş (SENT), iptal edilmemiş satış faturası; alış ve masraf faturaları (docType) satış değildir. Tarih = kesim tarihi.
//   - Satırların hepsi sayılır (servisten, mağaza satışından, projeden, siparişten aktarılan satırlar da); "kaynak" satırın nereden geldiğidir.
//   - İade faturası eksi yazılır. Tutar satırın KDV hariç tutarından fatura geneli iskonto payı düşülerek alınır; TL.
// Maliyet KDV hariç alış maliyetidir: servisten ya da mağaza satışından gelen satırda o belgedeki aynı ürünün kalemine kopyalanan
// alış fiyatı, projeden gelende proje kaleminin birim maliyeti; diğerlerinde ürünün dönem sonuna kadarki ağırlıklı ortalama
// maliyeti (lib/stock-cost.ts), o da yoksa kart alış fiyatı (TL). Hizmetin maliyeti 0 sayılır.
import { db } from "./db";
import { n } from "./format";
import { averageCosts } from "./stock-cost";
import { groupOptions, groupNodes, type GroupOption } from "./customerGroups";

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Fatura satırının geldiği yer (InvoiceLine.source öneki). */
export type SalesSource = "IS" | "SATIS" | "PROJE" | "FATURA";
export const SOURCE_LABEL: Record<SalesSource, string> = { IS: "Servisten", SATIS: "Mağaza satışından", PROJE: "Projeden", FATURA: "Doğrudan fatura" };
const sourceOf = (src: string | null): SalesSource => (src?.startsWith("WO:") ? "IS" : src?.startsWith("SALE:") ? "SATIS" : src?.startsWith("PRJ:") || src?.startsWith("HK:") ? "PROJE" : "FATURA");

export type SalesLine = {
  date: Date; source: SalesSource; docId: string; docNo: string; href: string; isReturn: boolean;
  customerId: string | null; customerName: string;
  productId: string | null; itemKey: string; itemName: string; itemKind: "URUN" | "HIZMET";
  qty: number; net: number; gross: number; cost: number; costKnown: boolean;
};

export type SalesFilter = {
  from: Date; to: Date;
  kaynak?: string | null; // SalesSource ya da boş
  belge?: string | null; // SATIS | IADE
  mgrup?: string | null; ok1?: string | null; ok2?: string | null; ok3?: string | null;
  kat?: string | null; marka?: string | null; tur?: string | null; // tur: URUN | HIZMET
  q?: string | null; // ürün / hizmet adı ya da kodu
  musteri?: string | null; // müşteri kimliği
  urun?: string | null; // itemKey
};

type ProductInfo = { id: string; name: string; code: string | null; categoryId: string | null; brandId: string | null; category: string | null; brand: string | null; unit: string | null; purchasePrice: number | null };
type CustomerInfo = { id: string; name: string; customerNo: number | null; groupId: string | null; midGroupId: string | null; subGroupId: string | null; specialCode1: string | null; specialCode2: string | null; specialCode3: string | null };

/** Dönemde kesilen satış ve iade faturalarının satırları + ürün ve müşteri bilgileri. Süzgeçler satırlara uygulanır. */
export async function salesLines(f: SalesFilter) {
  const range = { gte: f.from, lt: f.to };
  const invoices = await db.invoice.findMany({
    where: {
      direction: "GIDEN", docType: null, status: "SENT", cancelledAt: null, OR: [{ issuedAt: range }, { issuedAt: null, createdAt: range }],
      ...(f.belge === "IADE" ? { type: "IADE" } : f.belge === "SATIS" ? { type: { not: "IADE" } } : {}),
    },
    select: { id: true, type: true, docNo: true, invoiceNo: true, issuedAt: true, createdAt: true, customerId: true, buyerName: true, items: { orderBy: { lineNo: "asc" }, select: { productId: true, name: true, quantity: true, net: true, vatRate: true, discountShare: true, source: true } } },
  });

  // Belgeden gelen satırın maliyeti: o belgedeki aynı ürünün kalemine yazılan alış fiyatı
  const ids = (p: string) => [...new Set(invoices.flatMap((v) => v.items.map((l) => l.source)).filter((s): s is string => !!s?.startsWith(p)).map((s) => s.slice(p.length)))];
  const [woItems, saleLines, prjItems] = await Promise.all([
    ids("WO:").length ? db.workOrderItem.findMany({ where: { workOrderId: { in: ids("WO:") }, kind: "PRODUCT", unitCost: { not: null } }, select: { workOrderId: true, catalogId: true, unitCost: true } }) : [],
    ids("SALE:").length ? db.saleLine.findMany({ where: { saleId: { in: ids("SALE:") }, productId: { not: null }, unitCost: { not: null } }, select: { saleId: true, productId: true, unitCost: true } }) : [],
    ids("PRJ:").length ? db.projectItem.findMany({ where: { id: { in: ids("PRJ:") }, unitCost: { not: null } }, select: { id: true, unitCost: true } }) : [],
  ]);
  const docCost = new Map<string, number>();
  for (const i of woItems) if (i.catalogId) docCost.set(`WO:${i.workOrderId}|${i.catalogId}`, n(i.unitCost));
  for (const l of saleLines) docCost.set(`SALE:${l.saleId}|${l.productId}`, n(l.unitCost));
  for (const i of prjItems) docCost.set(`PRJ:${i.id}`, n(i.unitCost));

  const prodIds = new Set<string>(), custIds = new Set<string>();
  for (const v of invoices) { if (v.customerId) custIds.add(v.customerId); for (const l of v.items) if (l.productId) prodIds.add(l.productId); }
  const [prods, custs, avg, nodes] = await Promise.all([
    prodIds.size ? db.product.findMany({ where: { id: { in: [...prodIds] } }, select: { id: true, name: true, code: true, categoryId: true, brandId: true, purchasePrice: true, purchaseCurrency: true, category: { select: { name: true } }, brand: { select: { name: true } }, unit: { select: { name: true } } } }) : [],
    custIds.size ? db.customer.findMany({ where: { id: { in: [...custIds] } }, select: { id: true, name: true, customerNo: true, groupId: true, midGroupId: true, subGroupId: true, specialCode1: true, specialCode2: true, specialCode3: true } }) : [],
    prodIds.size ? averageCosts(db, { productIds: [...prodIds], until: f.to }) : Promise.resolve(new Map<string, { avg: number | null }>()),
    groupNodes(db),
  ]);
  const product = new Map<string, ProductInfo>(prods.map((p) => [p.id, { id: p.id, name: p.name, code: p.code, categoryId: p.categoryId, brandId: p.brandId, category: p.category?.name ?? null, brand: p.brand?.name ?? null, unit: p.unit?.name ?? null, purchasePrice: p.purchasePrice != null && p.purchaseCurrency === "TRY" ? n(p.purchasePrice) : null }]));
  const customer = new Map<string, CustomerInfo>(custs.map((c) => [c.id, c]));

  const out: SalesLine[] = [];
  for (const v of invoices) {
    const ret = v.type === "IADE", sign = ret ? -1 : 1;
    const date = v.issuedAt ?? v.createdAt;
    const cName = v.customerId ? customer.get(v.customerId)?.name ?? v.buyerName ?? "—" : v.buyerName ?? "—";
    for (const l of v.items) {
      const q = n(l.quantity), lnet = n(l.net); // [DENETİM] net genel iskonto payı düşülmüş tutar; pay ikinci kez düşülmez
      const pid = l.productId;
      let unitCost: number | null = null;
      if (pid) {
        const src = l.source ?? "";
        unitCost = (src.startsWith("WO:") || src.startsWith("SALE:") ? docCost.get(`${src}|${pid}`) : src.startsWith("PRJ:") ? docCost.get(src) : undefined)
          ?? avg.get(pid)?.avg ?? product.get(pid)?.purchasePrice ?? null;
      }
      const name = (pid ? product.get(pid)?.name : undefined) ?? l.name;
      out.push({
        date, source: sourceOf(l.source), docId: v.id, docNo: v.docNo ?? v.invoiceNo ?? "Fatura", href: `/fatura/${v.id}`, isReturn: ret,
        customerId: v.customerId, customerName: cName,
        productId: pid, itemKey: pid ? `P:${pid}` : `N:${l.name.trim().toLocaleLowerCase("tr")}`, itemName: name, itemKind: pid ? "URUN" : "HIZMET",
        qty: sign * q, net: sign * lnet, gross: sign * lnet * (1 + l.vatRate / 100), cost: sign * (unitCost ?? 0) * q, costKnown: !pid || unitCost != null,
      });
    }
  }

  // süzgeçler
  const opts = groupOptions(nodes);
  const q = f.q?.trim().toLocaleLowerCase("tr");
  const code = (v: string | null | undefined, want?: string | null) => !want?.trim() || (want.trim() === "-" ? !v : (v ?? "").toLocaleLowerCase("tr") === want.trim().toLocaleLowerCase("tr"));
  const lines = out.filter((l) => {
    const c = l.customerId ? customer.get(l.customerId) : undefined;
    if (f.kaynak && l.source !== f.kaynak) return false;
    if (f.musteri) { if (f.musteri === "CARISIZ" ? !!l.customerId : l.customerId !== f.musteri) return false; }
    if (f.urun && l.itemKey !== f.urun) return false;
    if (f.mgrup) {
      if (f.mgrup === "-") { if (c && (c.groupId || c.midGroupId || c.subGroupId)) return false; }
      else if (!c || (c.groupId !== f.mgrup && c.midGroupId !== f.mgrup && c.subGroupId !== f.mgrup)) return false;
    }
    if ((f.ok1 || f.ok2 || f.ok3) && (!c || !code(c.specialCode1, f.ok1) || !code(c.specialCode2, f.ok2) || !code(c.specialCode3, f.ok3))) return false;
    const p = l.productId ? product.get(l.productId) : undefined;
    if (f.kat && p?.categoryId !== f.kat) return false;
    if (f.marka && p?.brandId !== f.marka) return false;
    if (f.tur && l.itemKind !== f.tur) return false;
    if (q && !l.itemName.toLocaleLowerCase("tr").includes(q) && !(p?.code ?? "").toLocaleLowerCase("tr").includes(q)) return false;
    return true;
  }).sort((a, b) => a.date.getTime() - b.date.getTime());
  return { lines, product, customer, groups: opts };
}

export type Agg = { key: string; name: string; sub?: string; href?: string; drill?: Record<string, string>; docs: number; qty: number; net: number; gross: number; cost: number; missing: number };

function aggregate(lines: SalesLine[], keyOf: (l: SalesLine) => string, meta: (l: SalesLine, k: string) => Omit<Agg, "key" | "docs" | "qty" | "net" | "gross" | "cost" | "missing">) {
  const m = new Map<string, Agg & { docSet: Set<string> }>();
  for (const l of lines) {
    const k = keyOf(l);
    let a = m.get(k);
    if (!a) { a = { key: k, ...meta(l, k), docs: 0, qty: 0, net: 0, gross: 0, cost: 0, missing: 0, docSet: new Set() }; m.set(k, a); }
    a.docSet.add(l.source + l.docId); a.qty += l.qty; a.net += l.net; a.gross += l.gross; a.cost += l.cost; if (!l.costKnown) a.missing++;
  }
  return [...m.values()].map(({ docSet, ...a }) => ({ ...a, docs: docSet.size, qty: Math.round(a.qty * 1000) / 1000, net: r2(a.net), gross: r2(a.gross), cost: r2(a.cost) })).sort((a, b) => b.net - a.net);
}

export type SalesData = Awaited<ReturnType<typeof salesLines>>;

export function byProduct(d: SalesData) {
  return aggregate(d.lines, (l) => l.itemKey, (l) => {
    const p = l.productId ? d.product.get(l.productId) : undefined;
    return { name: l.itemName, sub: [p?.code, p?.category, p?.brand, l.itemKind === "HIZMET" ? "Hizmet" : null].filter(Boolean).join(" · "), href: p ? `/urunler?id=${p.id}` : undefined, drill: { urun: l.itemKey } };
  });
}
export function byCategory(d: SalesData) {
  return aggregate(d.lines, (l) => (l.productId ? d.product.get(l.productId)?.categoryId ?? "-" : "H"), (l, k) => ({ name: k === "H" ? "Hizmetler" : k === "-" ? "Kategorisiz ürünler" : d.product.get(l.productId!)?.category ?? "—", drill: (k === "H" ? { tur: "HIZMET" } : k === "-" ? {} : { kat: k }) as Record<string, string> }));
}
export function byBrand(d: SalesData) {
  return aggregate(d.lines.filter((l) => l.itemKind === "URUN"), (l) => (l.productId ? d.product.get(l.productId)?.brandId ?? "-" : "-"), (l, k) => ({ name: k === "-" ? "Markasız" : d.product.get(l.productId!)?.brand ?? "—", drill: (k === "-" ? {} : { marka: k }) as Record<string, string> }));
}
export function byCustomer(d: SalesData) {
  const path = (c?: CustomerInfo) => (c ? d.groups.find((g) => g.id === (c.subGroupId ?? c.midGroupId ?? c.groupId))?.path ?? "" : "");
  return aggregate(d.lines, (l) => l.customerId ?? `F:${l.customerName}`, (l) => {
    const c = l.customerId ? d.customer.get(l.customerId) : undefined;
    return { name: c ? c.name : l.customerName, sub: c ? [c.customerNo ? `No ${c.customerNo}` : null, path(c), c.specialCode1].filter(Boolean).join(" · ") : "Carisiz fatura (alıcı adı)", href: c ? `/musteriler/${c.id}` : undefined, drill: c ? { musteri: c.id } : { musteri: "CARISIZ" } };
  });
}
/** Müşteri grubuna göre (Wolvox: En çok satış yapılan müşteri grupları). level 1 grup, 2 ara grup, 3 alt grup. */
export function byGroup(d: SalesData, level: 1 | 2 | 3) {
  const field = level === 1 ? "groupId" : level === 2 ? "midGroupId" : "subGroupId";
  return aggregate(d.lines, (l) => (l.customerId ? d.customer.get(l.customerId)?.[field] ?? "-" : "-"), (_l, k) => {
    const g = d.groups.find((x) => x.id === k);
    return { name: g ? g.path : level === 1 ? "Grupsuz müşteriler ve carisiz faturalar" : "Bu kademede grubu olmayanlar", drill: g ? { mgrup: g.id } : undefined };
  });
}
export function bySource(d: SalesData) {
  return aggregate(d.lines, (l) => l.source, (l) => ({ name: SOURCE_LABEL[l.source], drill: { kaynak: l.source } }));
}

/** Aylık analiz: satırlar (ürün / müşteri / grup / kategori), sütunlar ay. measure: net, qty, gross ya da kar. */
export type MonthRow = { key: string; name: string; sub?: string; drill?: Record<string, string>; cells: number[]; total: number };
export function monthKeys(from: Date, to: Date): string[] {
  const keys: string[] = [];
  const ist = (x: Date) => new Date(x.getTime() + 3 * 3600_000); // Europe/Istanbul (UTC+3, yaz saati yok)
  const a = ist(from), b = ist(new Date(to.getTime() - 1));
  let y = a.getUTCFullYear(), m = a.getUTCMonth();
  while (y < b.getUTCFullYear() || (y === b.getUTCFullYear() && m <= b.getUTCMonth())) {
    keys.push(`${y}-${String(m + 1).padStart(2, "0")}`);
    if (++m > 11) { m = 0; y++; }
    if (keys.length > 60) break;
  }
  return keys;
}
export const monthOf = (x: Date) => new Date(x.getTime() + 3 * 3600_000).toISOString().slice(0, 7);
export const MONTH_TR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
export const monthLabel = (k: string) => `${MONTH_TR[Number(k.slice(5)) - 1]} ${k.slice(2, 4)}`;

export function monthly(d: SalesData, rows: "urun" | "musteri" | "grup" | "kategori", measure: "net" | "qty" | "gross" | "kar", months: string[]) {
  const base = rows === "urun" ? byProduct(d) : rows === "musteri" ? byCustomer(d) : rows === "grup" ? byGroup(d, 1) : byCategory(d);
  const idx = new Map(months.map((m, i) => [m, i]));
  const keyOf = (l: SalesLine) => {
    if (rows === "urun") return l.itemKey;
    if (rows === "musteri") return l.customerId ?? `F:${l.customerName}`;
    if (rows === "grup") return (l.customerId ? d.customer.get(l.customerId)?.groupId : null) ?? "-";
    return l.productId ? d.product.get(l.productId)?.categoryId ?? "-" : "H";
  };
  const val = (l: SalesLine) => (measure === "qty" ? l.qty : measure === "gross" ? l.gross : measure === "kar" ? l.net - l.cost : l.net);
  const cells = new Map<string, number[]>();
  for (const l of d.lines) {
    const i = idx.get(monthOf(l.date));
    if (i == null) continue;
    const k = keyOf(l);
    const arr = cells.get(k) ?? months.map(() => 0);
    arr[i] += val(l);
    cells.set(k, arr);
  }
  const rnd = (x: number) => (measure === "qty" ? Math.round(x * 1000) / 1000 : r2(x));
  const out: MonthRow[] = base.map((a) => {
    const c = (cells.get(a.key) ?? months.map(() => 0)).map(rnd);
    return { key: a.key, name: a.name, sub: a.sub, drill: a.drill, cells: c, total: rnd(c.reduce((s, x) => s + x, 0)) };
  });
  out.sort((a, b) => b.total - a.total);
  const totals = months.map((_, i) => rnd(out.reduce((s, r) => s + r.cells[i], 0)));
  return { rows: out, totals, total: rnd(totals.reduce((s, x) => s + x, 0)) };
}

export function totals(lines: SalesLine[]) {
  const t = { net: 0, gross: 0, cost: 0, missing: 0, returns: 0, docs: new Set<string>() };
  for (const l of lines) { t.net += l.net; t.gross += l.gross; t.cost += l.cost; if (!l.costKnown) t.missing++; if (l.isReturn) t.returns += l.net; t.docs.add(l.source + l.docId); }
  const net2 = r2(t.net), cost2 = r2(t.cost);
  return { net: net2, gross: r2(t.gross), vat: r2(t.gross - t.net), cost: cost2, profit: r2(net2 - cost2), rate: net2 > 0 ? Math.round(((net2 - cost2) / net2) * 1000) / 10 : 0, missing: t.missing, returns: r2(t.returns), docs: t.docs.size };
}

/** Kâr oranı (KDV hariç satışa göre, %). */
export const marginPct = (a: { net: number; cost: number }) => (a.net > 0.004 ? Math.round(((a.net - a.cost) / a.net) * 1000) / 10 : null);

export type GroupOpt = GroupOption;
