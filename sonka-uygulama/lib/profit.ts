import "server-only";
import { db } from "./db";
import { n } from "./format";
import { FEATURES } from "./features";
import { salesLines } from "./salesReport";
import { findDuplicates, ledgerEntries } from "./incomeExpense";
import { itemCost, itemIncome } from "./project";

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
    srcs.length ? db.invoiceLine.findMany({ where: { source: { in: srcs }, invoice: { direction: "GIDEN", docType: null, status: "SENT", cancelledAt: null, type: { not: "IADE" } } }, select: { source: true, net: true, gross: true } }) : [],
    salesLines({ from, to, belge: "IADE" }),
  ]);
  const pVat = new Map(prodVat.map((x) => [x.id, x.vatRate])), sVat = new Map(svcVat.map((x) => [x.id, x.vatRate]));
  const vatOf = (kind: "PRODUCT" | "SERVICE" | string, id: string | null | undefined) => (id ? (kind === "PRODUCT" ? pVat.get(id) : sVat.get(id)) : undefined) ?? 20;
  const exVat = (gross: number, vat: number) => gross / (1 + vat / 100);
  const invoicedNet = new Map<string, number>(), invoicedGross = new Map<string, number>();
  for (const l of invLines) { invoicedNet.set(l.source!, (invoicedNet.get(l.source!) ?? 0) + n(l.net)); invoicedGross.set(l.source!, (invoicedGross.get(l.source!) ?? 0) + n(l.gross)); }
  // [2026-12-29 kullanıcı: "ürün karı da net kar da görünsün"] Ciro ürün ve işçilik / hizmet diye ayrılır (Wolvox fatura kâr / zararı gibi:
  // ürün kârı = KDV hariç ürün satışı − iade − ürün maliyeti). Belge faturalanmışsa faturadaki KDV hariç / dahil tutar, belgedeki
  // ürün / hizmet payına göre bölünür; böylece iki parça her zaman satırın cirosuna eşit olur.
  const split = { productNet: 0, productGross: 0, returnNet: 0 };
  const splitDoc = (src: string, revenue: number, pNet: number, sNet: number, pGross: number, sGross: number) => {
    const allNet = pNet + sNet, allGross = pGross + sGross;
    const prodNet = allNet > 0 ? r2((revenue * pNet) / allNet) : 0;
    const g = invoicedGross.get(src);
    split.productNet += prodNet;
    split.productGross += g != null && allGross > 0 ? (g * pGross) / allGross : pGross;
  };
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
    // servis toplamı (totalAmount) iptal edilmeyen kalemlerin KDV dahil toplamıdır; KDV hariç ciro aynı kalemlerden
    const live = w.items.filter((it) => it.result !== "CANCELLED");
    const itemsNet = live.reduce((a, it) => a + exVat(n(it.quantity) * n(it.unitPrice), vatOf(it.kind, it.catalogId)), 0);
    // faturalanmışsa kalem tutarları faturadaki KDV hariç toplama oranlanır (fatura geneli iskonto, kuruş farkı): ürün ve tür tabloları da aynı tutarı gösterir
    const inv = invoicedNet.get(`WO:${w.id}`), k = inv != null && itemsNet > 0 ? inv / itemsNet : 1;
    let cost = 0;
    for (const it of w.items) {
      if (it.kind !== "PRODUCT" || it.fromSale || it.result === "CANCELLED" || it.result === "NOT_DONE") continue;
      const q = n(it.quantity);
      const c = isPartner ? 0 : it.unitCost == null ? 0 : n(it.unitCost) * q;
      cost += c;
      if (proj) continue;
      if (!isPartner && it.unitCost == null) missingCost++;
      if (it.warranty) warrantyCost += c;
      addProduct(it.catalogId ?? it.name, it.name, q, isPartner ? 0 : exVat(n(it.unitPrice) * q, vatOf("PRODUCT", it.catalogId)) * k, c);
    }
    const ext = w.externals.reduce((s2, e) => s2 + n(e.cost), 0);
    cost += ext; if (!proj) externalCost += ext;
    if (!isPartner && !proj) {
      for (const it of w.items) {
        if (it.fromSale || it.result === "CANCELLED" || it.result === "NOT_DONE") continue;
        serviceMix[it.costType ?? (it.kind === "PRODUCT" ? "PARCA" : "DIGER")] += exVat(n(it.quantity) * n(it.unitPrice), vatOf(it.kind, it.catalogId)) * k;
      }
    }
    const revenue = r2(isPartner ? sum("FIRMA_PAYI") : proj ? n(w.totalAmount) : inv ?? itemsNet);
    if (!proj) {
      // partner işinde ciro firma hakedişidir (ürün partner malı): tamamı işçilik / hizmet tarafına
      const own = isPartner ? [] : live;
      const part = (kind: "PRODUCT" | "SERVICE", gross: boolean) => own.filter((it) => (kind === "PRODUCT") === (it.kind === "PRODUCT")).reduce((a, it) => a + (gross ? n(it.quantity) * n(it.unitPrice) : exVat(n(it.quantity) * n(it.unitPrice), vatOf(it.kind, it.catalogId))), 0);
      splitDoc(`WO:${w.id}`, revenue, part("PRODUCT", false), part("SERVICE", false), part("PRODUCT", true), part("SERVICE", true));
    }
    const earning = sum("IS_EMRI"), bonus = sum("SATICI_PRIMI") + sum("SATIS_PRIMI");
    (proj ? projRows : rows).push({ id: w.id, kind: "WO", no: w.orderNo, at: w.doneAt!, customer: w.customer.name, group: isPartner && w.partner ? `Partner · ${w.partner.name}` : "Müşteri", service: w.service.name, revenue: r2(revenue), cost: r2(cost), earning: r2(earning), bonus: r2(bonus), net: r2(revenue - cost - earning - bonus) });
  }
  for (const s of sales) {
    let cost = 0, lineNet = 0, pNet = 0, pGross = 0, sGross = 0;
    const add: [string, string, number, number, number][] = [];
    for (const l of s.lines) {
      const q = n(l.quantity);
      if (l.unitCost == null) missingCost++;
      const c = l.unitCost == null ? 0 : n(l.unitCost) * q;
      cost += c;
      const gross = n(l.unitPrice) * q - n(l.discount);
      const ln = exVat(gross, l.productId ? vatOf("PRODUCT", l.productId) : vatOf("SERVICE", l.serviceId));
      lineNet += ln;
      if (l.productId) { pNet += ln; pGross += gross; } else sGross += gross;
      add.push([l.productId ?? `S:${l.serviceId ?? l.name}`, l.product?.name ?? l.name ?? "Hizmet", q, ln, c]);
    }
    const bonus = n(saleEarn.find((e) => e.saleId === s.id)?._sum.amount);
    const revenue = r2(invoicedNet.get(`SALE:${s.id}`) ?? lineNet);
    const k = invoicedNet.has(`SALE:${s.id}`) && lineNet > 0 ? revenue / lineNet : 1; // servisteki gibi faturadaki tutara oranlanır
    for (const [key, name, q, ln, c] of add) addProduct(key, name, q, ln * k, c);
    splitDoc(`SALE:${s.id}`, revenue, pNet, lineNet - pNet, pGross, sGross);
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
    if (l.itemKind === "URUN") split.returnNet += l.net; // hizmet iadesi işçilik / hizmet gelirinden düşer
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
    // Ürün kârı = productNet + returnNet (eksi) − productCost; + serviceNet − externalCost − earning − bonus = net
    // Ürün maliyeti = bütün maliyet − dış servis; işçilik / hizmet = ciro − ürün satışı − ürün iadesi. Satır toplamlarından türetilir ki
    // ekrandaki akış kuruşu kuruşuna tutsun (hizmet satırına girilmiş alış maliyeti de ürün maliyetinde kalır).
    ...(() => {
      const productNet = r2(split.productNet), returnNet = r2(split.returnNet), productCost = r2(tot("cost") - r2(externalCost));
      return { productNet, productGross: r2(split.productGross), returnNet, productCost, productProfit: r2(productNet + returnNet - productCost), serviceNet: r2(tot("revenue") - productNet - returnNet) };
    })(),
  };
}

/** [MÜŞTERİ 2026-12-25] Dönemin proje kârı: tarihi dönemde olan proje kalemleri (gelir − maliyet) ve projeye bağlı biten servislerin
 *  kârı. İptal edilen proje sayılmaz. Proje sayfasıyla aynı hesap (proje gelirleri KDV dahil yazılır; bilerek öyle bırakıldı).
 *  Gelir / Gider sayfası ve Kâr / Zarar sayfası bunu kullanır. */
export async function projectProfitIn(from: Date, to: Date, p: { projectWoNet: number; projectWoProjects: string[] }) {
  const items = await db.projectItem.findMany({ where: { date: { gte: from, lt: to }, project: { status: { not: "IPTAL" } } }, select: { projectId: true, kind: true, quantity: true, unitPrice: true, unitCost: true } });
  return {
    amount: r2(items.reduce((a, i) => a + itemIncome(i) - itemCost(i), 0) + p.projectWoNet),
    count: new Set([...items.map((i) => i.projectId), ...p.projectWoProjects]).size,
  };
}

const ym = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 7);

/** [2026-12-29 kullanıcı: "wolvoxla aynı yönde olsun ürün karı da net kar da görünsün"] Kâr / Zarar sayfasının tek akışı:
 *  Satış (KDV hariç) − iade − ürün maliyeti = Ürün kârı; + işçilik / hizmet geliri − dış servis − hakediş − prim + proje kârı
 *  + diğer gelirler − giderler = Net kâr. Giderler ve diğer gelirler Gelir / gider raporuyla aynı kayıtlardır (gün aralığına düşenler):
 *  masraf faturaları KDV hariç, gelir / gider listesindeki kalemler yazıldığı gibi, personel kartlarındaki maaş / prim / SGK,
 *  banka / kasa fişiyle girilen masraf, komisyon ve faiz. */
export async function karZarar(from: Date, to: Date) {
  const p = await profit(from, to);
  const [proj, all] = await Promise.all([projectProfitIn(from, to, p), ledgerEntries(ym(from), ym(new Date(to.getTime() - 1)))]);
  const entries = all.filter((e) => e.day >= from && e.day < to);
  const sum = (f: (e: (typeof entries)[number]) => boolean) => r2(entries.filter(f).reduce((a, e) => a + e.amount, 0));
  const exp = (src: string) => sum((e) => e.kind === "EXPENSE" && e.source === src);
  const expenses = { masraf: exp("MASRAF"), ledger: exp("LEDGER"), staff: exp("PERSONEL"), bank: exp("BANKA") };
  const otherIncome = sum((e) => e.kind === "INCOME");
  const expenseTotal = r2(expenses.masraf + expenses.ledger + expenses.staff + expenses.bank);
  const net = r2(p.net + proj.amount + otherIncome - expenseTotal);
  return { ...p, serviceProfit: p.net, project: proj, otherIncome, expenses, expenseTotal, net, duplicates: findDuplicates(entries).length };
}
