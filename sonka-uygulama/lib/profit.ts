import "server-only";
import { db } from "./db";
import { n } from "./format";
import { costTotals } from "./service-core";
import { FEATURES } from "./features";

const r2 = (x: number) => Math.round(x * 100) / 100;
export type ProfitRow = { id: string; kind: "WO" | "SALE"; no: number; at: Date; customer: string; group: string; service: string; revenue: number; cost: number; earning: number; bonus: number; net: number };

/**
 * Kâr / zarar (13-finans.md): ciro − ürün alış maliyeti − teknisyen hakedişi − satıcı primi.
 * Partner işinde ciro = firma hakedişi (FIRMA_PAYI), partner malı ürün maliyeti düşülmez.
 * Serviste dış servis (WorkOrderExternal) gideri de maliyettir; garanti kalemi müşteriye 0, maliyeti gider.
 * Satıştan açılan montaj işinde ürün (fromSale) cirosu ve maliyeti satışta sayılır.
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
      addProduct(it.catalogId ?? it.name, it.name, q, isPartner ? 0 : n(it.unitPrice) * q, c);
    }
    const ext = w.externals.reduce((s2, e) => s2 + n(e.cost), 0);
    cost += ext; if (!proj) externalCost += ext;
    if (!isPartner && !proj) {
      const mix = costTotals(w.items.filter((it) => !it.fromSale && it.result !== "CANCELLED" && it.result !== "NOT_DONE"));
      for (const k of Object.keys(mix)) serviceMix[k] += mix[k];
    }
    const revenue = isPartner ? sum("FIRMA_PAYI") : n(w.totalAmount);
    const earning = sum("IS_EMRI"), bonus = sum("SATICI_PRIMI") + sum("SATIS_PRIMI");
    (proj ? projRows : rows).push({ id: w.id, kind: "WO", no: w.orderNo, at: w.doneAt!, customer: w.customer.name, group: isPartner && w.partner ? `Partner · ${w.partner.name}` : "Müşteri", service: w.service.name, revenue: r2(revenue), cost: r2(cost), earning: r2(earning), bonus: r2(bonus), net: r2(revenue - cost - earning - bonus) });
  }
  for (const s of sales) {
    let cost = 0;
    for (const l of s.lines) {
      const q = n(l.quantity);
      if (l.unitCost == null) missingCost++;
      const c = l.unitCost == null ? 0 : n(l.unitCost) * q;
      cost += c;
      addProduct(l.productId ?? `S:${l.serviceId ?? l.name}`, l.product?.name ?? l.name ?? "Hizmet", q, n(l.unitPrice) * q - n(l.discount), c);
    }
    const bonus = n(saleEarn.find((e) => e.saleId === s.id)?._sum.amount);
    rows.push({ id: s.id, kind: "SALE", no: s.saleNo, at: s.createdAt, customer: s.customer?.name ?? "Müşteri seçilmedi", group: s.customer ? "Müşteri" : "Müşteri seçilmedi", service: "Mağaza satışı", revenue: n(s.total), cost: r2(cost), earning: 0, bonus: r2(bonus), net: r2(n(s.total) - cost - bonus) });
  }
  rows.sort((a, b) => a.at.getTime() - b.at.getTime());
  const tot = (k: "revenue" | "cost" | "earning" | "bonus" | "net") => r2(rows.reduce((s, r) => s + r[k], 0));
  const groupBy = (key: (r: ProfitRow) => string) => {
    const m = new Map<string, { name: string; count: number; revenue: number; cost: number; pay: number; net: number }>();
    for (const r of rows) { const k = key(r); const g = m.get(k) ?? { name: k, count: 0, revenue: 0, cost: 0, pay: 0, net: 0 }; g.count++; g.revenue += r.revenue; g.cost += r.cost; g.pay += r.earning + r.bonus; g.net += r.net; m.set(k, g); }
    return [...m.values()].sort((a, b) => b.revenue - a.revenue);
  };
  return {
    rows, missingCost,
    woCount: rows.filter((r) => r.kind === "WO").length, saleCount: sales.length,
    projectWoCount: projRows.length, projectWoNet: r2(projRows.reduce((a, r) => a + r.net, 0)), projectWoRevenue: r2(projRows.reduce((a, r) => a + r.revenue, 0)), projectWoProjects: [...projIds],
    revenue: tot("revenue"), cost: tot("cost"), gross: r2(tot("revenue") - tot("cost")), earning: tot("earning"), bonus: tot("bonus"), net: tot("net"),
    byGroup: groupBy((r) => r.group), byService: groupBy((r) => r.service),
    products: [...products.values()].sort((a, b) => b.revenue - a.revenue),
    serviceMix: Object.fromEntries(Object.entries(serviceMix).map(([k, v]) => [k, r2(v)])), warrantyCost: r2(warrantyCost), externalCost: r2(externalCost),
  };
}
