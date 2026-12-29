import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-22] Sonka'nın soru hesapları. Katalogdaki (lib/sor/katalog.ts) her id burada hesaplanır.
// Hesaplar programın kendi ekranlarıyla aynıdır: ana sayfa kutuları (lib/dashboard.ts), kâr / zarar (lib/profit.ts),
// satış raporu (lib/salesReport.ts), stok maliyet ve kritik stok sayfaları, kasalar. Başka projeye taşırken bu dosya o projeye göre yazılır.
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { dayStart, n, qty, tl, isoDate } from "@/lib/format";
import { addDays, allBalances } from "@/lib/finance";
import { openItems } from "@/lib/cari-aging";
import { OPEN_STATUSES, isOwn, remaining } from "@/lib/cheque";
import { bakimWhere, woWhere, type DashPeriod } from "@/lib/dashboard";
import { karZarar, profit } from "@/lib/profit";
import { workload } from "@/lib/workload";
import { salesLines, byProduct } from "@/lib/salesReport";
import { totalsOf } from "@/lib/invoice";
import { reservedMap } from "@/lib/stockExtra";
import { averageCosts } from "@/lib/stock-cost";
import type { CurrentUser } from "@/lib/auth";
import type { Donem } from "./cekirdek";

export type Cevap = { metin: string; satirlar?: [string, string][]; link?: string };
type Ctx = { u: CurrentUser; d: Donem | null; p: DashPeriod | null };

const OPEN_WO = ["CENTER", "ASSIGNED", "POSTPONED"] as const;
const say = (k: number, ad: string) => `${k.toLocaleString("tr-TR")} ${ad}`;
const qs = (p: DashPeriod | null, extra: Record<string, string> = {}) => {
  const s = new URLSearchParams(p?.bas ? { bas: p.bas, bit: p.bit! } : {});
  for (const [k, v] of Object.entries(extra)) s.set(k, v);
  const t = s.toString(); return t ? `?${t}` : "";
};
/** Donem → ana sayfa dönemiyle aynı tip (bas / bit dahil) */
export function periyot(d: Donem): DashPeriod {
  return { key: "aralik", from: dayStart(d.bas), to: addDays(dayStart(d.bit), 1), label: d.etiket, bas: d.bas, bit: d.bit };
}
const kur = (v: { currency?: string | null; fxRate?: Parameters<typeof n>[0] }) => (v.currency && v.currency !== "TRY" ? n(v.fxRate) || 1 : 1);

const SORGULAR: Record<string, (c: Ctx) => Promise<Cevap>> = {
  async hasilat({ d, p }) {
    const r = await profit(p!.from, p!.to);
    // [MÜŞTERİ 2026-12-25] projeye bağlı servisler de hasılattır (Kâr / Zarar listesinde değil, projede sayılır)
    return { metin: `${d!.etiket} hasılat: ${tl(r.revenue + r.projectWoRevenue)}`, satirlar: [["Biten servis", say(r.woCount + r.projectWoCount, "adet")], ["Mağaza satışı", say(r.saleCount, "adet")], ...(r.projectWoCount ? [["Projeye bağlı servis", tl(r.projectWoRevenue)] as [string, string]] : [])], link: `/finans/kar${qs(p)}` };
  },
  async kar({ d, p }) {
    // [2026-12-29] Kâr / Zarar sayfasının akışıyla aynı: ürün kârı, sonra net kâr (KDV hariç)
    const r = await karZarar(p!.from, p!.to);
    return { metin: `${d!.etiket} net kâr: ${tl(r.net)}`, satirlar: [["Ürün kârı", tl(r.productProfit)], ["İşçilik ve hizmet geliri", tl(r.serviceNet)], ...(r.externalCost ? [["Dış servis", tl(r.externalCost)] as [string, string]] : []), ["Hakediş ve primler", tl(r.earning + r.bonus)], ...(r.project.count ? [["Proje kârı", tl(r.project.amount)] as [string, string]] : []), ...(r.otherIncome ? [["Diğer gelirler", tl(r.otherIncome)] as [string, string]] : []), ["Giderler", tl(r.expenseTotal)]], link: `/finans/kar${qs(p)}` };
  },
  async tahsilat({ d, p }) {
    const r = await db.payment.aggregate({ _sum: { amount: true }, _count: true, where: { reversedAt: null, method: { not: "OPEN" }, createdAt: { gte: p!.from, lt: p!.to } } });
    return { metin: `${d!.etiket} tahsilat: ${tl(n(r._sum.amount))}`, satirlar: [["Tahsilat sayısı", say(r._count, "adet")]], link: `/${qs(p, { liste: "tahsilat" })}` };
  },
  async gider({ d, p }) {
    // [2026-12-29] Kâr / Zarar'daki giderlerle aynı kayıtlar (masraf faturaları KDV hariç, Gelir / gider raporu kaynakları)
    const r = await karZarar(p!.from, p!.to);
    const e = r.expenses;
    return { metin: `${d!.etiket} gider: ${tl(r.expenseTotal)}`, satirlar: [["Gelir / gider kayıtları", tl(e.ledger)], ["Masraf faturaları (KDV hariç)", tl(e.masraf)], ...(e.staff ? [["Personel maaşı, prim ve SGK", tl(e.staff)] as [string, string]] : []), ...(e.bank ? [["Banka masrafı ve faiz", tl(e.bank)] as [string, string]] : [])], link: "/finans/gelir-gider" };
  },
  async satis_fatura({ d, p }) {
    const range = { gte: p!.from, lt: p!.to };
    const inv = await db.invoice.findMany({ where: { direction: "GIDEN", docType: null, status: "SENT", cancelledAt: null, OR: [{ issuedAt: range }, { issuedAt: null, createdAt: range }] }, select: { type: true, totals: true, currency: true, fxRate: true } });
    const iade = inv.filter((x) => x.type === "IADE");
    const sum = (l: typeof inv) => l.reduce((s, x) => s + totalsOf(x.totals).total * kur(x), 0);
    return { metin: `${d!.etiket} kesilen satış faturaları: ${say(inv.length - iade.length, "fatura")}, ${tl(sum(inv) - 2 * sum(iade))} (KDV dahil)`, satirlar: iade.length ? [["İade faturası", `${iade.length} · ${tl(sum(iade))}`]] : undefined, link: "/fatura/giden" };
  },
  async alis_fatura({ d, p }) {
    const range = { gte: p!.from, lt: p!.to };
    const inv = await db.invoice.findMany({ where: { direction: "GELEN", cancelledAt: null, OR: [{ docType: null }, { docType: { in: ["ALIS", "ALIS_IADE"] } }], AND: [{ OR: [{ issuedAt: range }, { issuedAt: null, createdAt: range }] }] }, select: { docType: true, totals: true, currency: true, fxRate: true } });
    const iade = inv.filter((x) => x.docType === "ALIS_IADE");
    const sum = (l: typeof inv) => l.reduce((s, x) => s + totalsOf(x.totals).total * kur(x), 0);
    return { metin: `${d!.etiket} alış faturaları: ${say(inv.length - iade.length, "fatura")}, ${tl(sum(inv) - 2 * sum(iade))} (KDV dahil)`, satirlar: iade.length ? [["Alış iadesi", `${iade.length} · ${tl(sum(iade))}`]] : undefined, link: "/fatura/alis" };
  },
  async magaza_satis({ d, p }) {
    const r = await db.sale.aggregate({ _sum: { total: true }, _count: true, where: { cancelledAt: null, createdAt: { gte: p!.from, lt: p!.to } } });
    return { metin: `${d!.etiket} mağaza satışı: ${say(r._count, "satış")}, ${tl(n(r._sum.total))}`, link: "/satis" };
  },
  async alacak({ d, p }) {
    const items = (await openItems(db)).filter((i) => i.open > 0);
    const late = items.filter((i) => i.due < dayStart());
    const sum = (l: typeof items) => l.reduce((s, i) => s + i.open, 0);
    if (p) {
      const due = items.filter((i) => i.due >= p.from && i.due < p.to);
      return { metin: `${d!.etiket} vadesi gelen borç (B): ${tl(sum(due))} (${new Set(due.map((i) => i.customerId)).size} müşteri)`, satirlar: [["Vadesi geçmiş borç", tl(sum(late))]], link: `/${qs(p, { liste: "alacak" })}` };
    }
    return { metin: `Carilerin toplam açık borcu (B): ${tl(sum(items))} (${new Set(items.map((i) => i.customerId)).size} müşteri)`, satirlar: [["Vadesi geçmiş", tl(sum(late))]], link: "/finans/alacaklar" };
  },
  async geciken_alacak() {
    const late = (await openItems(db)).filter((i) => i.open > 0 && i.due < dayStart());
    return { metin: `Vadesi geçmiş borç (B): ${tl(late.reduce((s, i) => s + i.open, 0))} (${new Set(late.map((i) => i.customerId)).size} müşteri)`, link: "/finans/cari/yaslandirma" };
  },
  async borc({ d, p }) {
    const items = (await openItems(db)).filter((i) => i.open < 0);
    const late = items.filter((i) => i.due < dayStart());
    const sum = (l: typeof items) => 0 - l.reduce((s, i) => s + i.open, 0);
    if (p) {
      const due = items.filter((i) => i.due >= p.from && i.due < p.to);
      return { metin: `${d!.etiket} vadesi gelen alacak (A): ${tl(sum(due))}`, satirlar: [["Vadesi geçmiş alacak", tl(sum(late))]], link: `/${qs(p, { liste: "borc" })}` };
    }
    return { metin: `Carilerin toplam açık alacağı (A): ${tl(sum(items))}`, satirlar: [["Vadesi geçmiş", tl(sum(late))]] };
  },
  async cek({ d, p }) {
    const ch = await db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, ...(p ? { dueDate: { gte: p.from, lt: p.to } } : {}) }, select: { docType: true, amount: true, paidAmount: true } });
    const inn = ch.filter((c) => !isOwn(c.docType)), out = ch.filter((c) => isOwn(c.docType));
    const sum = (l: typeof ch) => l.reduce((s, c) => s + remaining(c), 0);
    return {
      metin: p ? `${d!.etiket} vadesi gelen çek / senet: ${say(ch.length, "evrak")}` : `Açıktaki çek / senet: ${say(ch.length, "evrak")}`,
      satirlar: [["Alınacak", `${tl(sum(inn))} (${inn.length})`], ["Ödenecek", `${tl(sum(out))} (${out.length})`]],
      link: p ? `/${qs(p, { liste: "cek" })}` : "/finans/cek-senet",
    };
  },
  async kasa() {
    const { boxes, boxBal } = await allBalances();
    const rows = boxes.map((b) => ({ ad: b.technician?.name ?? b.partner?.name ?? b.name, bal: boxBal(b.id) })).filter((r) => Math.abs(r.bal) > 0.004);
    return { metin: `Kasalardaki toplam: ${tl(rows.reduce((s, r) => s + r.bal, 0))}`, satirlar: rows.sort((a, b) => b.bal - a.bal).slice(0, 6).map((r) => [r.ad, tl(r.bal)]), link: "/finans/kasalar" };
  },
  async banka() {
    const { banks, bankBal } = await allBalances();
    const rows = banks.map((b) => ({ ad: b.name, bal: bankBal(b.id) }));
    return { metin: `Bankalardaki toplam: ${tl(rows.reduce((s, r) => s + r.bal, 0))}`, satirlar: rows.sort((a, b) => b.bal - a.bal).slice(0, 6).map((r) => [r.ad, tl(r.bal)]), link: "/finans/kasalar" };
  },
  async servis_acilan({ d, p }) {
    const k = await db.workOrder.count({ where: woWhere("is", p!)! });
    return { metin: `${d!.etiket} açılan servis: ${say(k, "adet")}`, link: `/${qs(p, { liste: "is" })}` };
  },
  async bekleyen({ d, p }) {
    if (p) { const k = await db.workOrder.count({ where: woWhere("bekleyen", p)! }); return { metin: `${d!.etiket} bekleyen servis: ${say(k, "adet")}`, link: `/${qs(p, { liste: "bekleyen" })}` }; }
    const [k, late] = await Promise.all([db.workOrder.count({ where: { status: { in: [...OPEN_WO] } } }), db.workOrder.count({ where: { status: { in: [...OPEN_WO] }, scheduledAt: { lt: dayStart() } } })]);
    return { metin: `Bekleyen servis: ${say(k, "adet")}`, satirlar: [["Planlanan günü geçmiş", say(late, "adet")]], link: "/is-emirleri/tum" };
  },
  async acil({ d, p }) {
    const k = await db.workOrder.count({ where: p ? woWhere("acil", p)! : { status: { in: [...OPEN_WO] }, priority: "ACIL" } });
    return { metin: p ? `${d!.etiket} açılan acil servis işi: ${say(k, "adet")}` : `Bitmemiş acil servis işi: ${say(k, "adet")}`, link: p ? `/${qs(p, { liste: "acil" })}` : undefined };
  },
  async biten({ d, p }) {
    const k = await db.workOrder.count({ where: woWhere("tamamlanan", p!)! });
    return { metin: `${d!.etiket} biten servis: ${say(k, "adet")}`, link: `/${qs(p, { liste: "tamamlanan" })}` };
  },
  async atanan({ d, p }) {
    const where: Prisma.WorkOrderWhereInput = p ? woWhere("atanan", p)! : { status: "ASSIGNED", technicianId: { not: null } };
    const g = await db.workOrder.groupBy({ by: ["technicianId"], where, _count: { _all: true } });
    const names = new Map((await db.user.findMany({ where: { id: { in: g.map((x) => x.technicianId!).filter(Boolean) } }, select: { id: true, name: true } })).map((x) => [x.id, x.name]));
    const k = g.reduce((s, x) => s + x._count._all, 0);
    return {
      metin: p ? `${d!.etiket} atanan servis işi: ${say(k, "adet")}` : `Personele atanmış, bitmemiş servis: ${say(k, "adet")}`,
      satirlar: g.sort((a, b) => b._count._all - a._count._all).slice(0, 8).map((x) => [names.get(x.technicianId!) ?? "?", say(x._count._all, "iş")]),
      link: p ? `/${qs(p, { liste: "atanan" })}` : undefined,
    };
  },
  async atanmamis() {
    const k = await db.workOrder.count({ where: { status: "CENTER" } });
    return { metin: `Atanmamış servis: ${say(k, "adet")}`, link: "/is-emirleri/tum" };
  },
  async bakim({ d, p }) {
    const where = p ? bakimWhere(p) : { status: "OPEN" as const, dueDate: { lt: addDays(dayStart(), 1) }, customer: { deletedAt: null } };
    const k = await db.maintenanceReminder.count({ where });
    return { metin: p ? `${d!.etiket} bakımı gelen: ${say(k, "müşteri / cihaz")}` : `Bakım zamanı gelmiş ya da geçmiş: ${say(k, "müşteri / cihaz")}`, link: p ? `/${qs(p, { liste: "bakim" })}` : "/periyodik-bakim" };
  },
  async personel_is({ d, p }) {
    const { rows } = await workload(p!.from, p!.to);
    const list = rows.filter((r) => r.biten + r.acik > 0).sort((a, b) => b.biten - a.biten || b.acik - a.acik);
    return { metin: `${d!.etiket} personelin bitirdiği servis: ${say(list.reduce((s, r) => s + r.biten, 0), "adet")}`, satirlar: list.slice(0, 8).map((r) => [r.name, `${r.biten} bitti · ${r.acik} açık`]), link: "/personel/is-yuku" };
  },
  async en_cok_satan({ d, p }) {
    const data = await salesLines({ from: p!.from, to: p!.to });
    const top = byProduct(data).sort((a, b) => b.net - a.net).slice(0, 5);
    if (!top.length) return { metin: `${d!.etiket} kesilmiş satış faturası yok.` };
    return { metin: `${d!.etiket} en çok satan: ${top[0].name} (${tl(top[0].net)})`, satirlar: top.map((a) => [a.name, `${qty(a.qty)} · ${tl(a.net)}`]), link: `/finans/satis-raporu${qs(p)}` };
  },
  async kritik_stok() {
    const prods = await db.product.findMany({ where: { deletedAt: null, minQty: { not: null } }, select: { id: true, name: true, minQty: true } });
    const ids = prods.map((x) => x.id);
    const [lv, res] = await Promise.all([db.stockLevel.groupBy({ by: ["productId"], where: { productId: { in: ids }, owner: "FIRMA" }, _sum: { quantity: true } }), reservedMap(db, ids)]);
    const on = new Map(lv.map((l) => [l.productId, n(l._sum.quantity)]));
    const low = prods.map((x) => ({ x, free: (on.get(x.id) ?? 0) - (res.get(x.id) ?? 0) })).filter((r) => r.free < n(r.x.minQty));
    return { metin: low.length ? `Minimumun altında ${say(low.length, "ürün")} var` : "Minimumun altında ürün yok", satirlar: low.slice(0, 8).map((r) => [r.x.name, `${qty(r.free)} (min ${qty(n(r.x.minQty))})`]), link: "/stok/raporlar?r=kritik" };
  },
  async stok_deger() {
    const products = await db.product.findMany({ where: { deletedAt: null }, select: { id: true, purchasePrice: true, purchaseCurrency: true } });
    const ids = products.map((x) => x.id);
    const [lv, costs] = await Promise.all([db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", productId: { in: ids } }, _sum: { quantity: true } }), averageCosts(db, { productIds: ids })]);
    const on = new Map(lv.map((l) => [l.productId, n(l._sum.quantity)]));
    let total = 0, noCost = 0;
    for (const x of products) {
      const st = on.get(x.id) ?? 0;
      const unit = costs.get(x.id)?.avg ?? (x.purchaseCurrency === "TRY" && x.purchasePrice != null ? n(x.purchasePrice) : null);
      if (st > 0 && unit == null) noCost++;
      if (unit != null && st > 0) total += Math.round(st * unit * 100) / 100;
    }
    return { metin: `Stok değeri: ${tl(total)} (KDV hariç, ortalama maliyetle)`, satirlar: noCost ? [["Maliyeti bilinmeyen ürün", say(noCost, "adet")]] : undefined, link: "/stok/maliyet" };
  },
  async yeni_musteri({ d, p }) {
    const k = await db.customer.count({ where: { deletedAt: null, createdAt: { gte: p!.from, lt: p!.to } } });
    return { metin: `${d!.etiket} eklenen müşteri: ${say(k, "adet")}`, link: "/musteriler" };
  },
  async musteri_sayisi() {
    const k = await db.customer.count({ where: { deletedAt: null } });
    return { metin: `Kayıtlı müşteri: ${say(k, "adet")}`, link: "/musteriler" };
  },
  async teklif({ d, p }) {
    const g = await db.quote.groupBy({ by: ["status"], where: { createdAt: { gte: p!.from, lt: p!.to } }, _count: { _all: true } });
    const k = g.reduce((s, x) => s + x._count._all, 0);
    const ST: Record<string, string> = { DRAFT: "Taslak", SENT: "Gönderildi", ACCEPTED: "Kabul edildi", REJECTED: "Reddedildi" };
    return { metin: `${d!.etiket} hazırlanan teklif: ${say(k, "adet")}`, satirlar: g.map((x) => [ST[x.status] ?? x.status, say(x._count._all, "adet")]), link: "/teklifler" };
  },
  async gorev({ u, d, p }) {
    const where: Prisma.TaskWhereInput = { assignedToId: u.id, status: "OPEN", dueAt: p ? { gte: p.from, lt: p.to } : { lt: addDays(dayStart(), 1) } };
    const t = await db.task.findMany({ where, orderBy: { dueAt: "asc" }, take: 8, select: { title: true, dueAt: true } });
    const k = await db.task.count({ where });
    return { metin: p ? `${d!.etiket} açık göreviniz: ${say(k, "adet")}` : `Bugünkü ve geciken açık göreviniz: ${say(k, "adet")}`, satirlar: t.map((x) => [x.title, isoDate(x.dueAt).split("-").reverse().join(".")]), link: "/takvim" };
  },
};

export const SORGU_IDS = Object.keys(SORGULAR);
export function sorguCalistir(id: string, c: Ctx) { return SORGULAR[id](c); }
