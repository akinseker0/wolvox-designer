import "server-only";
import { db } from "./db";
import { n } from "./format";
import { FEATURES } from "./features";
import { salesLines } from "./salesReport";

const r2 = (x: number) => Math.round(x * 100) / 100;
export type ProfitRow = { id: string; kind: "WO" | "SALE" | "IADE"; no: number; at: Date; customer: string; group: string; service: string; revenue: number; cost: number; earning: number; bonus: number; net: number; docNo?: string };

/**
 * Kâr / zarar (13-finans.md): ciro − ürün alış maliyeti − teknisyen hakedişi − satıcı primi.
 * Partner işinde ciro = firma hakedişi (FIRMA_PAYI), partner malı ürün maliyeti düşülmez.
 * Serviste dış servis (WorkOrderExternal) gideri de maliyettir; garanti kalemi müşteriye 0, maliyeti gider.
 * Satıştan açılan montaj işinde ürün (fromSale) cirosu ve maliyeti satışta sayılır.
 * [2026-12-29 prova] Ciro KDV hariçtir (maliyet de KDV hariç alış fiyatı): servis ve satış fiyatları KDV dahil tutulduğu için
 * satırın KDV oranıyla ayrılır (faturaya aktarımdaki oranla aynı: ürün / hizmet kartı, yoksa %20). Kesilmiş satış faturası olan
 * servis / satışta ciro o faturadaki satırların KDV hariç tutarıdır, böylece Satış raporuyla aynı tutar çıkar.
 * Dönemde kesilen iade faturalarının servis ve mağaza satışından gelen satırları cirodan düşer, maliyetleri geri alınır
 * (Satış raporundaki iade satırlarıyla aynı hesap). Projeye bağlı servisler proje kârıyla aynı kalsın diye KDV dahil kalır.
 */
export async function profit(from: Date, to: Date) {
  const [wos, sales] = await Promise.all([
    db.workOrder.findMany({
      // [MÜŞTERİ 2026-12-25] projeye bağlı servis satırlarda değil, projectWo toplamında (Kâr / Zarar listesinde çift görünmesin; Gelir / gider'de proje kârına eklenir)
      where: { status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: from, lt: to } },
      select: {
        id: true, orderNo: true, doneAt: true, totalAmount: true, partnerId: true, projectId: true, project: { select: { status: true } },
        customer: { select: { name: true, isCompany: true } }, partner: { select: { name: true } }, service: { select: { name: true } },
        items: { select: { kind: true, catalogId: true, name: true, quantity: true, unitPrice: true, unitCost: true, fromSale: true, result: true, costType: true, warranty: true } },
        externals: { select: { cost: true } },
        earnings: { select: { type: true, amount: true } },
      },
      orderBy: { doneAt: "asc" },
    }),
    db.sale.findMany({
      where: { cancelledAt: null, createdAt: { gte: from, lt: to } },
      select: { id: true, saleNo: true, createdAt: true, total: true, customer: { select: { name: true, isCompany: true } }, lines: { select: { productId: true, serviceId: true, name: true, quantity: true, unitPrice: true, unitCost: true, discount: true, product: { select: { name: true } } } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  // KDV oranları (faturaya aktarımdaki gibi) ve kesilmiş satış faturalarının KDV hariç satır tutarları
  const prodIds = [...new Set([...wos.flatMap((w) => w.items.filter((i) => i.kind === "PRODUCT" && i.catalogId).map((i) => i.catalogId!)), ...sales.flatMap((x) => x.lines.map((l) => l.productId).filter((v): v is string => !!v))])];
  const svcIds = [...new Set([...wos.flatMap((w) => w.items.filter((i) => i.kind === "SERVICE" && i.catalogId).map((i) => i.catalogId!)), ...sales.flatMap((x) => x.lines.map((l) => l.serviceId).filter((v): v is string => !!v))])];
  const srcs = [...wos.map((w) => `WO:${w.id}`), ...sales.map((x) => `SALE:${x.id}`)];
  const [prodVat, svcVat, invLines, returns] = await Promise.all([
    prodIds.length ? db.product.findMany({ where: { id: { in: prodIds } }, select: { id: true, vatRate: true } }) : [],
    svcIds.length ? db.service.findMany({ where: { id: { in: svcIds } }, select: { id: true, vatRate: true } }) : [],
    srcs.length ? db.invoiceLine.findMany({ where: { source: { in: srcs }, invoice: { direction: "GIDEN", docType: null, status: "SENT", cancelledAt: null, type: { not: "IADE" } } }, select: { source: true, net: true } }) : [],
    salesLines({ from, to, belge: "IADE" }),
  ]);
  const pVat = new Map(prodVat.map((x) => [x.id, x.vatRate])), sVat = new Map(svcVat.map((x) => [x.id, x.vatRate]));
  const vatOf = (kind: "PRODUCT" | "SERVICE" | string, id: string | null | undefined) => (id ? (kind === "PRODUCT" ? pVat.get(id) : sVat.get(id)) : undefined) ?? 20;
  const exVat = (gross: number, vat: number) => gross / (1 + vat / 100);
  const invoicedNet = new Map<string, number>();
  for (const l of invLines) invoicedNet.set(l.source!, (invoicedNet.get(l.source!) ?? 0) + n(l.net));
  const saleEarn = sales.length ? await db.earning.groupBy({ by: ["saleId"], _sum: { amount: true }, where: { saleId: { in: sales.map((s) => s.id) }, type: { not: "FIRMA_PAYI" } } }) : [];
  let missingCost = 0;
  const products = new Map<string, { name: string; qty: number; revenue: number; cost: number }>();
  const addProduct = (key: string, name: string, qty: number, revenue: number, cost: number) => {
    const p = products.get(key) ?? { name, qty: 0, revenue: 0, cost: 0 };
    p.qty += qty; p.revenue += revenue; p.cost += cost; products.set(key, p);
  };
  const rows: ProfitRow[] = [];
  // [MÜŞTERİ 10b.14] Servis kalemlerinin türe göre cirosu, garanti kapsamındaki parçaların maliyeti, dış servis gideri
  const serviceMix: Record<string, number> = { PARCA: 0, ISCILIK: 0, ULASIM: 0, DIGER: 0 };
  let warrantyCost = 0, externalCost = 0;
  const projRows: ProfitRow[] = [];
  const projIds = new Set<string>();
  for (const w of wos) {
    const proj = !!w.projectId;
    if (proj && w.project?.status === "IPTAL") continue; // iptal edilen projenin servisi proje kârında da sayılmaz
    if (proj) projIds.add(w.projectId!);
    const sum = (t: string) => w.earnings.filter((e) => e.type === t).reduce((s, e) => s + n(e.amount), 0);
    const isPartner = FEATURES.partner && !!w.partnerId;
    let cost = 0;
    for (const it of w.items) {
      if (it.kind !== "PRODUCT" || it.fromSale || it.result === "CANCELLED" || it.result === "NOT_DONE") continue;
      const q = n(it.quantity);
      const c = isPartner ? 0 : it.unitCost == null ? 0 : n(it.unitCost) * q;
      cost += c;
      if (proj) continue;
      if (!isPartner && it.unitCost == null) missingCost++;
      if (it.warranty) warrantyCost += c;
      addProduct(it.catalogId ?? it.name, it.name, q, isPartner ? 0 : exVat(n(it.unitPrice) * q, vatOf("PRODUCT", it.catalogId)), c);
    }
    const ext = w.externals.reduce((s2, e) => s2 + n(e.cost), 0);
    cost += ext; if (!proj) externalCost += ext;
    if (!isPartner && !proj) {
      for (const it of w.items) {
        if (it.fromSale || it.result === "CANCELLED" || it.result === "NOT_DONE") continue;
        serviceMix[it.costType ?? (it.kind === "PRODUCT" ? "PARCA" : "DIGER")] += exVat(n(it.quantity) * n(it.unitPrice), vatOf(it.kind, it.catalogId));
      }
    }
    // servis toplamı (totalAmount) iptal edilmeyen kalemlerin KDV dahil toplamıdır; KDV hariç ciro aynı kalemlerden
    const woNet = () => invoicedNet.get(`WO:${w.id}`) ?? w.items.filter((it) => it.result !== "CANCELLED").reduce((a, it) => a + exVat(n(it.quantity) * n(it.unitPrice), vatOf(it.kind, it.catalogId)), 0);
    const revenue = r2(isPartner ? sum("FIRMA_PAYI") : proj ? n(w.totalAmount) : woNet());
    const earning = sum("IS_EMRI"), bonus = sum("SATICI_PRIMI") + sum("SATIS_PRIMI");
    (proj ? projRows : rows).push({ id: w.id, kind: "WO", no: w.orderNo, at: w.doneAt!, customer: w.customer.name, group: isPartner && w.partner ? `Partner · ${w.partner.name}` : "Müşteri", service: w.service.name, revenue: r2(revenue), cost: r2(cost), earning: r2(earning), bonus: r2(bonus), net: r2(revenue - cost - earning - bonus) });
  }
  for (const s of sales) {
    let cost = 0, lineNet = 0;
    for (const l of s.lines) {
      const q = n(l.quantity);
      if (l.unitCost == null) missingCost++;
      const c = l.unitCost == null ? 0 : n(l.unitCost) * q;
      cost += c;
      const ln = exVat(n(l.unitPrice) * q - n(l.discount), l.productId ? vatOf("PRODUCT", l.productId) : vatOf("SERVICE", l.serviceId));
      lineNet += ln;
      addProduct(l.productId ?? `S:${l.serviceId ?? l.name}`, l.product?.name ?? l.name ?? "Hizmet", q, ln, c);
    }
    const bonus = n(saleEarn.find((e) => e.saleId === s.id)?._sum.amount);
    const revenue = r2(invoicedNet.get(`SALE:${s.id}`) ?? lineNet);
    rows.push({ id: s.id, kind: "SALE", no: s.saleNo, at: s.createdAt, customer: s.customer?.name ?? "Müşteri seçilmedi", group: s.customer ? "Müşteri" : "Müşteri seçilmedi", service: "Mağaza satışı", revenue, cost: r2(cost), earning: 0, bonus: r2(bonus), net: r2(revenue - cost - bonus) });
  }
  // Dönemde kesilen iade faturaları: yalnız servisten ve mağaza satışından gelen satırlar (ciroları burada sayılanlar).
  // Tutar ve maliyet Satış raporundaki gibi eksidir; doğrudan fatura, sipariş ve proje iadeleri burada yoktur.
  const ret = new Map<string, ProfitRow>();
  let returnCount = 0;
  for (const l of returns.lines) {
    if (l.source !== "IS" && l.source !== "SATIS") continue;
    if (!l.costKnown) missingCost++;
    let r = ret.get(l.docId);
    if (!r) { r = { id: l.docId, kind: "IADE", no: 0, at: l.date, customer: l.customerName, group: l.customerId ? "Müşteri" : "Müşteri seçilmedi", service: "İade faturası", docNo: l.docNo, revenue: 0, cost: 0, earning: 0, bonus: 0, net: 0 }; ret.set(l.docId, r); returnCount++; }
    r.revenue += l.net; r.cost += l.cost;
    addProduct(l.productId ?? `S:${l.itemName}`, l.itemName, l.qty, l.net, l.cost);
  }
  for (const r of ret.values()) { r.revenue = r2(r.revenue); r.cost = r2(r.cost); r.net = r2(r.revenue - r.cost); rows.push(r); }
  rows.sort((a, b) => a.at.getTime() - b.at.getTime());
  const tot = (k: "revenue" | "cost" | "earning" | "bonus" | "net") => r2(rows.reduce((s, r) => s + r[k], 0));
  const groupBy = (key: (r: ProfitRow) => string) => {
    const m = new Map<string, { name: string; count: number; revenue: number; cost: number; pay: number; net: number }>();
    for (const r of rows) { const k = key(r); const g = m.get(k) ?? { name: k, count: 0, revenue: 0, cost: 0, pay: 0, net: 0 }; g.count++; g.revenue += r.revenue; g.cost += r.cost; g.pay += r.earning + r.bonus; g.net += r.net; m.set(k, g); }
    return [...m.values()].sort((a, b) => b.revenue - a.revenue);
  };
  return {
    rows, missingCost,
    woCount: rows.filter((r) => r.kind === "WO").length, saleCount: sales.length, returnCount,
    projectWoCount: projRows.length, projectWoNet: r2(projRows.reduce((a, r) => a + r.net, 0)), projectWoRevenue: r2(projRows.reduce((a, r) => a + r.revenue, 0)), projectWoProjects: [...projIds],
    revenue: tot("revenue"), cost: tot("cost"), gross: r2(tot("revenue") - tot("cost")), earning: tot("earning"), bonus: tot("bonus"), net: tot("net"),
    byGroup: groupBy((r) => r.group), byService: groupBy((r) => r.service),
    products: [...products.values()].map((x) => ({ ...x, revenue: r2(x.revenue), cost: r2(x.cost) })).sort((a, b) => b.revenue - a.revenue),
    serviceMix: Object.fromEntries(Object.entries(serviceMix).map(([k, v]) => [k, r2(v)])), warrantyCost: r2(warrantyCost), externalCost: r2(externalCost),
  };
}
