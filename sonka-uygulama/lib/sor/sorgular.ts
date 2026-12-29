import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-22] Sonka'nın soru hesapları. Katalogdaki (lib/sor/katalog.ts) her id burada hesaplanır.
// Hesaplar programın kendi ekranlarıyla aynıdır: ana sayfa kutuları (lib/dashboard.ts), kâr / zarar (lib/profit.ts),
// satış raporu (lib/salesReport.ts), stok maliyet ve kritik stok sayfaları, kasalar. Başka projeye taşırken bu dosya o projeye göre yazılır.
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { dayStart, hhmm, n, qty, tl, isoDate } from "@/lib/format";
import { addDays, allBalances, pendingEarnings } from "@/lib/finance";
import { openItems } from "@/lib/cari-aging";
import { OPEN_STATUSES, isOwn, remaining } from "@/lib/cheque";
import { bakimWhere, dashPayments, woWhere, type DashPeriod } from "@/lib/dashboard";
import { karZarar, profit } from "@/lib/profit";
import { workload } from "@/lib/workload";
import { salesLines, byBrand, byCategory, byCustomer, byProduct } from "@/lib/salesReport";
import { totalsOf } from "@/lib/invoice";
import { reservedMap } from "@/lib/stockExtra";
import { averageCosts } from "@/lib/stock-cost";
import { can, type CurrentUser } from "@/lib/auth";
import { cariBalances } from "@/lib/cari-core";
import { receivables } from "@/lib/ledger";
import { vatReport } from "@/lib/vatReport";
import { ledgerEntries, shiftMonth } from "@/lib/incomeExpense";
import { cardSummaries } from "@/lib/cards";
import { allRates } from "@/lib/fx";
import { balancesByEmployee, fullName, LEAVE_TYPES, leaveStatus, personnelCost, trYear } from "@/lib/hr";
import { lateWhere, technicians } from "@/lib/wo";
import { REQUEST_TYPE } from "@/lib/service-core";
import { quoteInclude, quoteNoText, quoteParty, quoteTotalTl } from "@/lib/quoteData";
import { orderInclude, orderTotalTl } from "@/lib/orderData";
import { wbLineLeft } from "@/lib/waybill-core";
import { poLeft } from "@/lib/purchaseOrder";
import { projectTotals } from "@/lib/project";
import { projectExtras, projectServices, withServices } from "@/lib/projectCosts";
import { loans } from "@/app/(app)/finans/krediler/query";
import type { Donem } from "./cekirdek";

/** adimlar: "nasıl yapılır" cevabının adımları; linkAd: bağlantının adı (yoksa "Ayrıntıyı aç") */
export type Cevap = { metin: string; baslik?: string; satirlar?: [string, string][]; adimlar?: string[]; link?: string; linkAd?: string; link2?: string; link2Ad?: string };
export type Ctx = { u: CurrentUser; d: Donem | null; p: DashPeriod | null };

const OPEN_WO = ["CENTER", "ASSIGNED", "POSTPONED"] as const;
export const say = (k: number, ad: string) => `${k.toLocaleString("tr-TR")} ${ad}`;
export const qs = (p: DashPeriod | null, extra: Record<string, string> = {}) => {
  const s = new URLSearchParams(p?.bas ? { bas: p.bas, bit: p.bit! } : {});
  for (const [k, v] of Object.entries(extra)) s.set(k, v);
  const t = s.toString(); return t ? `?${t}` : "";
};
/** Donem → ana sayfa dönemiyle aynı tip (bas / bit dahil) */
export function periyot(d: Donem): DashPeriod {
  return { key: "aralik", from: dayStart(d.bas), to: addDays(dayStart(d.bit), 1), label: d.etiket, bas: d.bas, bit: d.bit };
}
export const kur = (v: { currency?: string | null; fxRate?: Parameters<typeof n>[0] }) => (v.currency && v.currency !== "TRY" ? n(v.fxRate) || 1 : 1);

const ODEME: Record<string, string> = { CASH: "Nakit", CARD: "Kart", TRANSFER: "Havale / EFT", OTHER: "Diğer", CHECK: "Çek" };
export const top = (l: number[]) => Math.round(l.reduce((a, b) => a + b, 0) * 100) / 100;
/** İlk satırlar + "ve N tane daha" */
export function ilk(l: [string, string][], k = 8): [string, string][] | undefined {
  if (!l.length) return undefined;
  return l.length > k ? [...l.slice(0, k), ["…", `ve ${l.length - k} tane daha`]] : l;
}
export const tarih = (x: Date | null | undefined) => (x ? isoDate(x).split("-").reverse().join(".") : "—");
export const aralik = (p: DashPeriod) => ({ gte: p.from, lt: p.to });
/** Kesilmiş satış / iade faturaları (Satış faturaları sayfasıyla aynı kayıtlar) */
export const faturaWhere = (p: DashPeriod): Prisma.InvoiceWhereInput => ({ direction: "GIDEN", docType: null, OR: [{ issuedAt: aralik(p) }, { issuedAt: null, createdAt: aralik(p) }] });
export const fatTop = (l: { totals: unknown; currency: string; fxRate: Parameters<typeof n>[0] }[]) => top(l.map((x) => totalsOf(x.totals as Prisma.JsonValue).total * kur(x)));
export const FSEC = { type: true, totals: true, currency: true, fxRate: true } as const;
/** Program listesinde görünen servis bilgisi */
export const PSEC = { id: true, orderNo: true, status: true, scheduledAt: true, appointmentAt: true, customer: { select: { name: true } }, technician: { select: { name: true } }, address: { select: { district: true } } } as const;
/** Satır başı: tek günlük dönemde saat, uzun dönemde tarih */
export const saat = (w: { scheduledAt: Date | null; appointmentAt: Date | null }, p: DashPeriod) => (p.to.getTime() - p.from.getTime() > 86400000 ? `${tarih(w.scheduledAt)} ` : "") + (w.appointmentAt ? `${hhmm(w.appointmentAt)} ` : "");
const isSatir = (w: { customer: { name: string }; technician: { name: string } | null }): [string, string] => [w.customer.name, w.technician?.name ?? "Atanmamış"];
/** Projeler sayfasıyla aynı toplamlar (masraf faturası, gider payı ve bağlı servisler dahil) */
export async function projeToplam<T extends Parameters<typeof projectTotals>[0] & { id: string }>(rows: T[]) {
  const ids = rows.map((r) => r.id);
  const [ex, sv] = await Promise.all([projectExtras(ids), projectServices(ids)]);
  return rows.map((r) => { const b = projectTotals(r), x = ex.filter((e) => e.projectId === r.id).reduce((a, e) => a + e.amount, 0); return withServices({ ...b, cost: b.cost + x, profit: b.profit - x }, sv.filter((y) => y.projectId === r.id)); });
}
const adlar = async (ids: string[]) => new Map((await db.customer.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));

/** Alış faturaları (elle girilen ve gelen e-Fatura) ile alış iadeleri */
const alislar = (p: DashPeriod) => db.invoice.findMany({ where: { direction: "GELEN", cancelledAt: null, OR: [{ docType: null }, { docType: { in: ["ALIS", "ALIS_IADE"] } }], AND: [{ OR: [{ issuedAt: aralik(p) }, { issuedAt: null, createdAt: aralik(p) }] }] }, select: { ...FSEC, docType: true } });

const SORGULAR: Record<string, (c: Ctx) => Promise<Cevap>> = {
  async hasilat({ d, p }) {
    const [r, inv] = await Promise.all([profit(p!.from, p!.to), db.invoice.findMany({ where: { ...faturaWhere(p!), status: "SENT", cancelledAt: null, type: { not: "IADE" } }, select: FSEC })]);
    // [MÜŞTERİ 2026-12-25] projeye bağlı servisler de hasılattır (Kâr / Zarar listesinde değil, projede sayılır)
    // [2026-12-29] Kâr / Zarar sayfasıyla aynı satırlar: KDV hariç ürün satışı + işçilik − iade
    return { metin: `${d!.etiket} hasılat: ${tl(r.revenue + r.projectWoRevenue)} (KDV hariç)`, satirlar: [["Ürün satışı", tl(r.productNet)], ["İşçilik ve hizmet", tl(r.serviceNet)], ...(r.returnNet ? [["İadeler", tl(r.returnNet)] as [string, string]] : []), ["Kesilen satış faturası (KDV dahil)", `${inv.length} · ${tl(fatTop(inv))}`], ["Biten servis", say(r.woCount + r.projectWoCount, "adet")], ["Mağaza satışı", say(r.saleCount, "adet")], ...(r.projectWoCount ? [["Projeye bağlı servis", tl(r.projectWoRevenue)] as [string, string]] : [])], link: `/finans/kar${qs(p)}` };
  },
  async kar({ d, p }) {
    // [2026-12-29] Kâr / Zarar sayfasının akışıyla aynı: ürün kârı, sonra net kâr (KDV hariç)
    const r = await karZarar(p!.from, p!.to);
    return { metin: `${d!.etiket} net kâr: ${tl(r.net)}`, satirlar: [["Ürün kârı", tl(r.productProfit)], ["İşçilik ve hizmet geliri", tl(r.serviceNet)], ...(r.externalCost ? [["Dış servis", tl(r.externalCost)] as [string, string]] : []), ["Hakediş ve primler", tl(r.earning + r.bonus)], ...(r.project.count ? [["Proje kârı", tl(r.project.amount)] as [string, string]] : []), ...(r.otherIncome ? [["Diğer gelirler", tl(r.otherIncome)] as [string, string]] : []), ["Giderler", tl(r.expenseTotal)]], link: `/finans/kar${qs(p)}` };
  },
  async tahsilat({ d, p }) {
    // [2026-12-29] ana sayfadaki Tahsilat kutusuyla aynı kaynak: servis / satış tahsilatı + cari tahsilat, çek tahsili, proje tahsilatı
    const l = await dashPayments(p!, 100000);
    const by = new Map<string, number>();
    for (const x of l) by.set(x.method, (by.get(x.method) ?? 0) + x.amount);
    return { metin: `${d!.etiket} tahsilat: ${tl(top(l.map((x) => x.amount)))}`, satirlar: [["Tahsilat sayısı", say(l.length, "adet")], ...[...by].map(([k, v]): [string, string] => [ODEME[k] ?? k, tl(v)])], link: `/${qs(p, { liste: "tahsilat" })}` };
  },
  async tahsilat_kim({ d, p }) {
    const l = await dashPayments(p!, 100000);
    const by = new Map<string, number>();
    for (const x of l) by.set(x.customer, (by.get(x.customer) ?? 0) + x.amount);
    if (!l.length) return { metin: `${d!.etiket} tahsilat yok.` };
    return { metin: `${d!.etiket} ödeme yapan: ${say(by.size, "müşteri")}, ${tl(top([...by.values()]))}`, satirlar: ilk([...by].sort((a, b) => b[1] - a[1]).map(([k, v]) => [k === "—" ? "Müşteri seçilmedi" : k, tl(v)])), link: `/${qs(p, { liste: "tahsilat" })}` };
  },
  async gider({ d, p }) {
    // [2026-12-29] Kâr / Zarar'daki giderlerle aynı kayıtlar (masraf faturaları KDV hariç, Gelir / gider raporu kaynakları)
    const r = await karZarar(p!.from, p!.to);
    const e = r.expenses;
    return { metin: `${d!.etiket} gider: ${tl(r.expenseTotal)}`, satirlar: [["Gelir / gider kayıtları", tl(e.ledger)], ["Masraf faturaları (KDV hariç)", tl(e.masraf)], ...(e.staff ? [["Personel maaşı, prim ve SGK", tl(e.staff)] as [string, string]] : []), ...(e.bank ? [["Banka masrafı ve faiz", tl(e.bank)] as [string, string]] : []), ...(r.otherIncome ? [["Diğer gelirler (satış dışı)", tl(r.otherIncome)] as [string, string]] : [])], link: `/finans/kar${qs(p)}` };
  },
  async satis_fatura({ d, p }) {
    const range = { gte: p!.from, lt: p!.to };
    const inv = await db.invoice.findMany({ where: { direction: "GIDEN", docType: null, status: "SENT", cancelledAt: null, OR: [{ issuedAt: range }, { issuedAt: null, createdAt: range }] }, select: { type: true, totals: true, currency: true, fxRate: true } });
    const iade = inv.filter((x) => x.type === "IADE");
    const sum = (l: typeof inv) => l.reduce((s, x) => s + totalsOf(x.totals).total * kur(x), 0);
    return { metin: `${d!.etiket} kesilen satış faturaları: ${say(inv.length - iade.length, "fatura")}, ${tl(sum(inv) - sum(iade))} (KDV dahil)`, satirlar: iade.length ? [["İade faturası", `${iade.length} · ${tl(sum(iade))}`], ["İadeler düşülünce", tl(sum(inv) - 2 * sum(iade))]] : undefined, link: "/fatura/satislar" };
  },
  async alis_fatura({ d, p }) {
    const inv = await alislar(p!);
    const iade = inv.filter((x) => x.docType === "ALIS_IADE");
    const sum = (l: typeof inv) => l.reduce((s, x) => s + totalsOf(x.totals).total * kur(x), 0);
    return { metin: `${d!.etiket} alış faturaları: ${say(inv.length - iade.length, "fatura")}, ${tl(sum(inv) - sum(iade))} (KDV dahil)`, satirlar: iade.length ? [["Alış iadesi", `${iade.length} · ${tl(sum(iade))}`], ["İadeler düşülünce", tl(sum(inv) - 2 * sum(iade))]] : undefined, link: "/fatura/alis" };
  },
  async satis_ozet({ d, p }) {
    const [hep, sale, wo] = await Promise.all([
      db.invoice.findMany({ where: { ...faturaWhere(p!), status: "SENT", cancelledAt: null }, select: FSEC }),
      db.sale.aggregate({ _sum: { total: true }, _count: true, where: { cancelledAt: null, createdAt: aralik(p!) } }),
      db.workOrder.aggregate({ _sum: { totalAmount: true }, _count: true, where: woWhere("tamamlanan", p!)! }),
    ]);
    const iade = hep.filter((x) => x.type === "IADE"), inv = hep.filter((x) => x.type !== "IADE");
    return { metin: `${d!.etiket} kesilen satış faturası: ${say(inv.length, "adet")}, ${tl(fatTop(inv))} (KDV dahil)`, satirlar: [...(iade.length ? [["İade faturası", `${iade.length} · ${tl(fatTop(iade))}`] as [string, string], ["İadeler düşülünce", tl(fatTop(inv) - fatTop(iade))] as [string, string]] : []), ["Mağaza satışı", `${say(sale._count, "adet")} · ${tl(n(sale._sum.total))}`], ["Biten servis", `${say(wo._count, "adet")} · ${tl(n(wo._sum.totalAmount))}`]], link: `/finans/satis-raporu${qs(p)}` };
  },
  async fatura_ozet({ d, p }) {
    const inv = await db.invoice.findMany({ where: { ...faturaWhere(p!), status: "SENT", cancelledAt: null }, select: FSEC });
    const s = inv.filter((x) => x.type !== "IADE"), i = inv.filter((x) => x.type === "IADE");
    const [taslak, al] = await Promise.all([
      db.invoice.count({ where: { direction: "GIDEN", docType: null, status: "DRAFT" } }),
      alislar(p!),
    ]);
    return { metin: `${d!.etiket} kesilen satış faturası: ${say(s.length, "adet")}, ${tl(fatTop(s))} (KDV dahil)`, satirlar: [["İade faturası", `${i.length} · ${tl(fatTop(i))}`], ["Alış faturası", `${al.filter((x) => x.docType !== "ALIS_IADE").length} · ${tl(fatTop(al.filter((x) => x.docType !== "ALIS_IADE")))}`], ["Taslakta bekleyen", say(taslak, "adet")]], link: "/fatura/satislar" };
  },
  async masraf_fatura({ d, p }) {
    const l = await db.invoice.findMany({ where: { docType: "MASRAF", status: "SENT", cancelledAt: null, issuedAt: aralik(p!) }, select: FSEC });
    return { metin: `${d!.etiket} masraf faturaları: ${say(l.length, "fatura")}, ${tl(fatTop(l))} (KDV dahil)`, link: "/fatura/alis" };
  },
  async iade_fatura({ d, p }) {
    const l = await db.invoice.findMany({ where: { ...faturaWhere(p!), status: "SENT", cancelledAt: null, type: "IADE" }, select: { ...FSEC, buyerName: true } });
    return { metin: `${d!.etiket} satış iade faturası: ${say(l.length, "adet")}, ${tl(fatTop(l))} (KDV dahil)`, satirlar: ilk(l.map((x) => [x.buyerName ?? "—", tl(fatTop([x]))])), link: "/fatura/satislar" };
  },
  async iptal_fatura({ d, p }) {
    const l = await db.invoice.findMany({ where: { ...faturaWhere(p!), status: "CANCELLED" }, select: { ...FSEC, buyerName: true } });
    return { metin: `${d!.etiket} kesilip iptal edilen fatura: ${say(l.length, "adet")}`, satirlar: ilk(l.map((x) => [x.buyerName ?? "—", tl(fatTop([x]))])), link: "/fatura/satislar" };
  },
  async taslak_fatura() {
    const l = await db.invoice.findMany({ where: { direction: "GIDEN", docType: null, status: "DRAFT" }, orderBy: { createdAt: "desc" }, select: { ...FSEC, buyerName: true } });
    return { metin: `Taslakta bekleyen fatura: ${say(l.length, "adet")}`, satirlar: ilk(l.map((x) => [x.buyerName ?? "—", tl(fatTop([x]))])), link: "/fatura/taslaklar" };
  },
  async faturasiz() {
    // Muhasebe > Fatura bekleyenler sekmesindeki sayıyla aynı
    const [w, s] = await Promise.all([
      db.workOrder.aggregate({ _count: true, _sum: { totalAmount: true }, where: { invoiceStatus: "PENDING", status: { not: "CANCELLED" } } }),
      db.sale.aggregate({ _count: true, _sum: { total: true }, where: { invoiceStatus: "PENDING", cancelledAt: null } }),
    ]);
    return { metin: `Faturası kesilmeyen: ${say(w._count + s._count, "kayıt")}, ${tl(n(w._sum.totalAmount) + n(s._sum.total))}`, satirlar: [["Servis", `${w._count} · ${tl(n(w._sum.totalAmount))}`], ["Mağaza satışı", `${s._count} · ${tl(n(s._sum.total))}`]], link: "/finans/bekleyenler?sekme=fatura" };
  },
  async tahsilat_bekleyen() {
    const r = await receivables();
    const l = [...r.woRows.map((w): [string, number] => [`${w.customer.name} · Servis #${w.orderNo}`, w.remaining]), ...r.saleRows.map((w): [string, number] => [`${w.customer?.name ?? "Müşteri seçilmedi"} · Satış #${w.saleNo}`, w.remaining])].sort((a, b) => b[1] - a[1]);
    return { metin: `Parası alınmamış ${say(l.length, "servis / satış")} var, kalan ${tl(r.total)}`, satirlar: ilk(l.map(([a, b]) => [a, tl(b)])), link: "/finans/bekleyenler?sekme=tahsilat" };
  },
  async kdv({ d, p }) {
    const r = await vatReport(p!.bas!, p!.bit!);
    return { metin: r.payable >= 0 ? `${d!.etiket} ödenecek KDV: ${tl(r.payable)}` : `${d!.etiket} devreden KDV: ${tl(-r.payable)}`, satirlar: [["Satıştan hesaplanan", tl(r.sales.vat)], ...(r.sales.withholding ? [["Tevkif edilen", tl(-r.sales.withholding)] as [string, string]] : []), ["Alıştan indirilecek", tl(r.purch.vat)]], link: `/fatura/kdv-raporu${qs(p)}` };
  },
  async cari_ozet() {
    // Cari hesaplar sayfasındaki iki toplam
    const b = [...(await cariBalances(db)).values()];
    return { metin: `Carilerin borcu (B): ${tl(top(b.map((x) => Math.max(0, x.balance))))}`, satirlar: [["Carilerin alacağı (A)", tl(top(b.map((x) => Math.max(0, -x.balance))))]], link: "/finans/cari" };
  },
  async en_borclu() {
    const b = [...(await cariBalances(db))].filter(([, v]) => v.balance > 0.004).sort((x, y) => y[1].balance - x[1].balance).slice(0, 10);
    const ad = await adlar(b.map(([k]) => k));
    if (!b.length) return { metin: "Borçlu cari yok." };
    return { metin: `En çok borcu olan: ${ad.get(b[0][0]) ?? "?"}, ${tl(b[0][1].balance)} (B)`, satirlar: b.slice(0, 8).map(([k, v]) => [ad.get(k) ?? "?", tl(v.balance)]), link: "/finans/cari?yon=borclu" };
  },
  async gider_dagilim({ d, p }) {
    const r = (await ledgerEntries(isoDate(p!.from).slice(0, 7), isoDate(new Date(p!.to.getTime() - 1)).slice(0, 7))).filter((e) => e.kind === "EXPENSE" && e.day >= p!.from && e.day < p!.to);
    const by = new Map<string, number>();
    for (const e of r) by.set(e.category, (by.get(e.category) ?? 0) + e.amount);
    const l = [...by].sort((a, b) => b[1] - a[1]);
    if (!l.length) return { metin: `${d!.etiket} gider kaydı yok.`, link: "/finans/gelir-gider" };
    return { metin: `${d!.etiket} en çok gider: ${l[0][0]}, ${tl(l[0][1])}`, satirlar: ilk(l.map(([k, v]) => [k, tl(v)])), link: "/finans/gelir-gider/rapor" };
  },
  async para() {
    const { boxes, banks, boxBal, bankBal } = await allBalances();
    const k = top(boxes.map((b) => boxBal(b.id))), b = top(banks.map((x) => bankBal(x.id)));
    return { metin: `Kasa ve bankadaki toplam: ${tl(k + b)}`, satirlar: [["Kasalar", tl(k)], ["Bankalar", tl(b)]], link: "/finans/kasalar" };
  },
  async kredi() {
    const r = await loans(true);
    const next = r.filter((x) => x.next).sort((a, b) => +a.next!.dueDate - +b.next!.dueDate)[0];
    return { metin: `Kalan kredi borcu: ${tl(top(r.map((x) => x.leftTotal)))} (${r.length} kredi, faiz ve vergi dahil)`, satirlar: [["Kalan anapara", tl(top(r.map((x) => x.leftPrincipal)))], ...(next ? [["Sıradaki taksit", `${tarih(next.next!.dueDate)} · ${tl(n(next.next!.total))}`] as [string, string]] : [])], link: "/finans/krediler" };
  },
  async kredi_karti() {
    const c = await cardSummaries();
    return { metin: `Kredi kartı borcu: ${tl(top(c.map((x) => x.debt)))} (gelecek taksitler dahil)`, satirlar: ilk(c.map((x) => [x.name, tl(x.debt)])), link: "/finans/kredi-kartlari" };
  },
  async hakedis_bekleyen() {
    const g = await pendingEarnings();
    const ad = new Map((await db.user.findMany({ where: { id: { in: g.map((x) => x.userId!) } }, select: { id: true, name: true } })).map((x) => [x.id, x.name]));
    return { metin: `Ödenecek hakediş: ${tl(top(g.map((x) => n(x._sum.amount))))}`, satirlar: ilk(g.sort((a, b) => n(b._sum.amount) - n(a._sum.amount)).map((x) => [ad.get(x.userId!) ?? "?", tl(n(x._sum.amount))])), link: "/finans/hakedisler?status=PENDING" };
  },
  async hakedisim({ u }) {
    const r = await db.earning.aggregate({ _sum: { amount: true }, _count: true, where: { status: "PENDING", type: { not: "FIRMA_PAYI" }, userId: u.id } });
    return { metin: `Bekleyen hakedişiniz: ${tl(n(r._sum.amount))} (${r._count} kayıt)`, link: "/finans/hakedisler" };
  },
  async personel_borc() {
    const [bal, emps] = await Promise.all([balancesByEmployee(), db.employee.findMany({ select: { id: true, firstName: true, lastName: true } })]);
    const ad = new Map(emps.map((e) => [e.id, fullName(e)]));
    const l = [...bal].filter(([, v]) => v.owed || v.advance);
    return { metin: `Personele ödenecek: ${tl(top(l.map(([, v]) => v.owed)))}, açık avans: ${tl(top(l.map(([, v]) => v.advance)))}`, satirlar: ilk(l.map(([k, v]) => [ad.get(k) ?? "?", `${tl(v.owed)}${v.advance ? ` · avans ${tl(v.advance)}` : ""}`])), link: "/personel/odemeler" };
  },
  async personel_maliyet({ d, p }) {
    const ay = isoDate(p!.from).slice(0, 7), son = isoDate(new Date(p!.to.getTime() - 1)).slice(0, 7);
    let m = ay; const rows: Awaited<ReturnType<typeof personnelCost>> = [];
    for (let i = 0; i < 24 && m <= son; i++) { rows.push(...(await personnelCost(m))); m = shiftMonth(m, 1); }
    const s = (k: "salary" | "prim" | "overtime" | "expense" | "sgk" | "earnings" | "total") => top(rows.map((r) => r[k]));
    return { metin: `${d!.etiket} personel maliyeti: ${tl(s("total"))}`, satirlar: ([["Maaş", s("salary")], ["Prim ve ek ödeme", s("prim")], ["Fazla mesai", s("overtime")], ["Masraf", s("expense")], ["SGK", s("sgk")], ["Hakediş", s("earnings")]] as [string, number][]).filter((x) => x[1]).map(([a, b]) => [a, tl(b)]), link: `/personel/rapor?ay=${ay}` };
  },
  async doviz() {
    const r = await allRates();
    const AD: Record<string, string> = { USD: "Dolar", EUR: "Euro", GBP: "Sterlin", CHF: "İsviçre frangı" };
    const f = (x: number) => `₺${x.toLocaleString("tr-TR", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
    const l = Object.entries(r).filter(([k]) => k !== "TRY");
    if (!l.length) return { metin: "Kayıtlı döviz kuru yok.", link: "/urunler/doviz-kuru" };
    const son = await db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" }, select: { createdAt: true } });
    return { metin: r.USD ? `Dolar satış kuru: ${f(r.USD)}` : "Dolar kuru kayıtlı değil. Kayıtlı kurlar:", satirlar: [...l.filter(([k]) => k !== "USD").map(([k, v]): [string, string] => [AD[k] ?? k, f(v)]), ...(son ? [["Dolar kuru güncellendi", tarih(son.createdAt)] as [string, string]] : [])], link: "/urunler/doviz-kuru" };
  },
  async magaza_satis({ d, p }) {
    const r = await db.sale.aggregate({ _sum: { total: true }, _count: true, where: { cancelledAt: null, createdAt: { gte: p!.from, lt: p!.to } } });
    return { metin: `${d!.etiket} mağaza satışı: ${say(r._count, "satış")}, ${tl(n(r._sum.total))}`, link: `/finans/kar${qs(p)}` };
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
    const m = new Map<string, number>();
    for (const i of late) m.set(i.customerId, (m.get(i.customerId) ?? 0) + i.open);
    const by = [...m].sort((a, b) => b[1] - a[1]), ad = await adlar(by.slice(0, 8).map(([k]) => k));
    return { metin: `Vadesi geçmiş borç (B): ${tl(late.reduce((s, i) => s + i.open, 0))} (${by.length} müşteri)`, satirlar: ilk(by.map(([k, v]) => [ad.get(k) ?? "?", tl(v)])), link: "/finans/cari/yaslandirma" };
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
  /** Kasalar sayfasındaki "Dönemde giren / çıkan" ile aynı toplama */
  async kasa_giris_cikis({ d, p }) {
    const [{ boxes }, l] = await Promise.all([allBalances(), db.cashMovement.findMany({ where: { cashboxId: { not: null }, createdAt: { gte: p!.from, lt: p!.to } }, select: { cashboxId: true, amount: true } })]);
    const m = new Map<string, [number, number]>();
    for (const x of l) { const a = n(x.amount), k = m.get(x.cashboxId!) ?? [0, 0]; k[a > 0 ? 0 : 1] += Math.abs(a); m.set(x.cashboxId!, k); }
    const ad = new Map(boxes.map((b) => [b.id, b.technician?.name ?? b.partner?.name ?? b.name]));
    return { metin: `${d!.etiket} kasalara giren ${tl(top([...m.values()].map((x) => x[0])))}, çıkan ${tl(top([...m.values()].map((x) => x[1])))}`, satirlar: ilk([...m].map(([k, v]) => [ad.get(k) ?? "Kasa", `giren ${tl(v[0])} · çıkan ${tl(v[1])}`])), link: `/finans/kasalar${qs(p)}` };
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
  async servis_acilan(c) {
    const { d, p } = c;
    // "yarın kaç servis var": ileri tarih için açılan değil planlanan servisler
    if (p!.from >= addDays(dayStart(), 1)) return { ...(await SORGULAR.program(c)), baslik: "Servis programı" };
    const plan = await db.workOrder.count({ where: { status: { not: "CANCELLED" }, scheduledAt: aralik(p!) } });
    const k = await db.workOrder.count({ where: woWhere("is", p!)! });
    return { metin: `${d!.etiket} açılan servis: ${say(k, "adet")}`, satirlar: [["Bu tarihe planlanan", say(plan, "adet")]], link: `/${qs(p, { liste: "is" })}` };
  },
  async bekleyen({ d, p }) {
    if (p) { const k = await db.workOrder.count({ where: woWhere("bekleyen", p)! }); return { metin: `${d!.etiket} bekleyen servis: ${say(k, "adet")}`, link: `/${qs(p, { liste: "bekleyen" })}` }; }
    const [k, late] = await Promise.all([db.workOrder.count({ where: { status: { in: [...OPEN_WO] } } }), db.workOrder.count({ where: { status: { in: [...OPEN_WO] }, scheduledAt: { lt: dayStart() } } })]);
    return { metin: `Bekleyen servis: ${say(k, "adet")}`, satirlar: [["Planlanan günü geçmiş", say(late, "adet")]], link: "/is-emirleri/tum" };
  },
  async program({ d, p }) {
    const l = await db.workOrder.findMany({ where: { status: { in: [...OPEN_WO] }, scheduledAt: aralik(p!) }, orderBy: [{ scheduledAt: "asc" }, { appointmentAt: "asc" }], select: PSEC });
    return { metin: `${d!.etiket} planlanan servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map((w) => [`${saat(w, p!)}${w.customer.name}`, w.technician?.name ?? "Atanmamış"]), 12), link: "/takvim" };
  },
  async kapanmamis() {
    const k = await db.workOrder.count({ where: { status: "DONE" } });
    return { metin: `Bitmiş, henüz kapatılmamış servis: ${say(k, "adet")}`, link: "/is-emirleri/yapilan" };
  },
  async geciken_servis() {
    const l = await db.workOrder.findMany({ where: lateWhere(), orderBy: { scheduledAt: "asc" }, select: PSEC });
    return { metin: `Günü geçmiş, bitmemiş servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map((w) => [`${w.customer.name}${w.technician ? ` · ${w.technician.name}` : ""}`, tarih(w.scheduledAt ?? w.appointmentAt)])), link: "/is-emirleri/geciken" };
  },
  async ertelenen() {
    const l = await db.workOrder.findMany({ where: { status: "POSTPONED" }, orderBy: { scheduledAt: "asc" }, select: PSEC });
    return { metin: `Ertelenen servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map((w) => [w.customer.name, tarih(w.scheduledAt)])), link: "/is-emirleri/ertelenen" };
  },
  async iptal_servis({ d, p }) {
    const k = await db.workOrder.count({ where: { status: "CANCELLED", createdAt: aralik(p!) } });
    return { metin: `${d!.etiket} açılıp iptal edilen servis: ${say(k, "adet")}`, link: "/is-emirleri/iptal" };
  },
  async servis_tur({ d, p }) {
    const g = await db.workOrder.groupBy({ by: ["requestType"], where: woWhere("is", p!)!, _count: { _all: true } });
    const k = g.reduce((s, x) => s + x._count._all, 0);
    return { metin: `${d!.etiket} açılan servis: ${say(k, "adet")}`, satirlar: g.sort((a, b) => b._count._all - a._count._all).map((x) => [REQUEST_TYPE[x.requestType] ?? x.requestType, say(x._count._all, "adet")]), link: `/${qs(p, { liste: "is" })}` };
  },
  async en_cok_is({ d, p }) {
    const l = (await workload(p!.from, p!.to)).rows.filter((r) => r.biten).sort((a, b) => b.biten - a.biten);
    if (!l.length) return { metin: `${d!.etiket} biten servis yok.`, link: "/personel/is-yuku" };
    return { metin: `${d!.etiket} en çok iş bitiren: ${l[0].name} (${say(l[0].biten, "servis")})`, satirlar: ilk(l.map((r) => [r.name, say(r.biten, "servis")])), link: `/personel/is-yuku${qs(p)}` };
  },
  async bos_personel({ d, p }) {
    const [t, g] = await Promise.all([technicians(), db.workOrder.groupBy({ by: ["technicianId"], where: { status: { in: [...OPEN_WO] }, scheduledAt: aralik(p!) }, _count: { _all: true } })]);
    const dolu = new Set(g.map((x) => x.technicianId)), bos = t.filter((x) => !dolu.has(x.id));
    return { metin: bos.length ? `${d!.etiket} planlı servisi olmayan: ${bos.map((x) => x.name).slice(0, 10).join(", ")}` : `${d!.etiket} her teknisyenin planlı servisi var.`, link: "/personel/is-yuku" };
  },
  async puan({ d, p }) {
    const l = await db.serviceRating.findMany({ where: { stars: { not: null }, ...(p ? { ratedAt: aralik(p) } : {}) }, orderBy: { ratedAt: "desc" }, select: { stars: true, comment: true, workOrder: { select: { customer: { select: { name: true } } } } } });
    if (!l.length) return { metin: d ? `${d.etiket} değerlendirme yok.` : "Henüz değerlendirme yok.", link: "/is-emirleri/degerlendirmeler" };
    const o = l.reduce((s, x) => s + (x.stars ?? 0), 0) / l.length;
    return { metin: `${d ? `${d.etiket} ortalama` : "Ortalama"} puan: ${o.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} / 5 (${say(l.length, "değerlendirme")})`, satirlar: l.slice(0, 5).map((x) => [x.workOrder.customer.name, `${x.stars} yıldız`]), link: "/is-emirleri/degerlendirmeler" };
  },
  async en_cok_servis({ d, p }) {
    const g = (await db.workOrder.groupBy({ by: ["customerId"], where: woWhere("is", p!)!, _count: { _all: true } })).sort((a, b) => b._count._all - a._count._all).slice(0, 8);
    const ad = await adlar(g.map((x) => x.customerId));
    if (!g.length) return { metin: `${d!.etiket} açılan servis yok.` };
    return { metin: `${d!.etiket} en çok servis açılan: ${ad.get(g[0].customerId) ?? "?"} (${say(g[0]._count._all, "servis")})`, satirlar: g.map((x) => [ad.get(x.customerId) ?? "?", say(x._count._all, "servis")]), link: "/is-emirleri/tum" };
  },
  async islerim({ u, d, p }) {
    const l = await db.workOrder.findMany({ where: { technicianId: u.id, status: { in: ["ASSIGNED", "POSTPONED"] }, ...(p ? { scheduledAt: aralik(p) } : {}) }, orderBy: [{ scheduledAt: "asc" }, { appointmentAt: "asc" }], select: PSEC });
    return { metin: `${d ? `${d.etiket} size atanmış` : "Size atanmış açık"} servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map((w) => [`${p ? saat(w, p) : ""}${w.customer.name}`, p ? w.address?.district ?? "" : `${tarih(w.scheduledAt)}${w.appointmentAt ? ` ${hhmm(w.appointmentAt)}` : ""}`]), 12), link: can(u, "workorders.viewAll") ? "/is-emirleri/tum" : "/" };
  },
  async islerim_biten({ u, d, p }) {
    const k = await db.workOrder.count({ where: { AND: [woWhere("tamamlanan", p!)!, { technicianId: u.id }] } });
    return { metin: `${d!.etiket} bitirdiğiniz servis: ${say(k, "adet")}` };
  },
  async filtre_degisim({ d, p }) {
    const l = await db.deviceComponent.findMany({ where: { active: true, device: { active: true, customer: { deletedAt: null } }, nextDueAt: p ? aralik(p) : { lt: addDays(dayStart(), 1) } }, orderBy: { nextDueAt: "asc" }, select: { name: true, nextDueAt: true, device: { select: { customer: { select: { name: true } } } } } });
    return { metin: d ? `${d.etiket} değişecek filtre / parça: ${say(l.length, "adet")}` : `Değişim zamanı gelmiş ya da geçmiş filtre / parça: ${say(l.length, "adet")}`, satirlar: ilk(l.map((x) => [`${x.device.customer.name} · ${x.name}`, tarih(x.nextDueAt)])), link: `/musteriler/cihazlar?tur=filtre${p ? "" : "&gecmis=1"}` };
  },
  async sozlesme({ d, p }) {
    if (p) {
      const l = await db.maintenanceContract.findMany({ where: { status: { in: ["AKTIF", "ASKIDA"] }, endDate: aralik(p) }, orderBy: { endDate: "asc" }, select: { endDate: true, customer: { select: { name: true } } } });
      return { metin: `${d!.etiket} süresi dolan bakım sözleşmesi: ${say(l.length, "adet")}`, satirlar: ilk(l.map((x) => [x.customer.name, tarih(x.endDate)])), link: "/periyodik-bakim/sozlesmeler" };
    }
    const [k, b] = await Promise.all([db.maintenanceContract.count({ where: { status: "AKTIF" } }), db.maintenanceContract.count({ where: { status: "AKTIF", endDate: { gte: dayStart(), lt: addDays(dayStart(), 31) } } })]);
    return { metin: `Aktif bakım sözleşmesi: ${say(k, "adet")}`, satirlar: [["30 gün içinde süresi dolacak", say(b, "adet")]], link: "/periyodik-bakim/sozlesmeler" };
  },
  async en_cok_alan({ d, p }) {
    const l = byCustomer(await salesLines({ from: p!.from, to: p!.to })).sort((a, b) => b.net - a.net);
    if (!l.length) return { metin: `${d!.etiket} kesilmiş satış faturası yok.` };
    return { metin: `${d!.etiket} en çok satış yapılan: ${l[0].name} (${tl(l[0].net)}, KDV hariç)`, satirlar: l.slice(0, 8).map((a) => [a.name, tl(a.net)]), link: `/finans/satis-raporu${qs(p, { tab: "musteri" })}` };
  },
  async satis_kategori({ d, p }) {
    const s = await salesLines({ from: p!.from, to: p!.to });
    const k = byCategory(s).slice(0, 5), m = byBrand(s).slice(0, 3);
    if (!k.length) return { metin: `${d!.etiket} kesilmiş satış faturası yok.` };
    return { metin: `${d!.etiket} en çok satan kategori: ${k[0].name} (${tl(k[0].net)}, KDV hariç)`, satirlar: [...k.map((a): [string, string] => [a.name, tl(a.net)]), ...m.map((a): [string, string] => [`Marka: ${a.name}`, tl(a.net)])], link: `/finans/satis-raporu${qs(p, { tab: "kategori" })}` };
  },
  async stokta_yok() {
    const [prods, lv] = await Promise.all([db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }), db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", product: { deletedAt: null } }, _sum: { quantity: true } })]);
    const on = new Map(lv.map((l) => [l.productId, n(l._sum.quantity)]));
    const l = prods.filter((x) => (on.get(x.id) ?? 0) <= 0);
    return { metin: l.length ? `Stokta kalmayan ürün: ${say(l.length, "adet")}` : "Stokta kalmayan ürün yok.", satirlar: ilk(l.map((x) => [x.name, qty(on.get(x.id) ?? 0)])), link: "/urunler" };
  },
  async eksi_stok() {
    const l = await db.stockLevel.findMany({ where: { quantity: { lt: 0 }, product: { deletedAt: null } }, orderBy: { quantity: "asc" }, select: { quantity: true, product: { select: { name: true } }, warehouse: { select: { name: true } } } });
    return { metin: l.length ? `Eksiye düşen stok: ${say(l.length, "satır")}` : "Eksi stok yok.", satirlar: ilk(l.map((x) => [`${x.product.name} · ${x.warehouse.name}`, qty(x.quantity)])), link: "/stok/eksi" };
  },
  async hareketsiz() {
    // /stok/raporlar?r=hareketsiz ile aynı: son 90 günde çıkışı olmayan, stokta duran ürünler
    const since = new Date(Date.now() - 90 * 86400000);
    const lv = (await db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", product: { deletedAt: null } }, _sum: { quantity: true } })).filter((l) => n(l._sum.quantity) > 0);
    const ids = lv.map((l) => l.productId);
    const last = ids.length ? await db.stockMovement.groupBy({ by: ["productId"], where: { productId: { in: ids }, owner: "FIRMA", quantity: { lt: 0 }, kind: { notIn: ["TRANSFER", "ADJUST"] } }, _max: { createdAt: true } }) : [];
    const lm = new Map(last.map((l) => [l.productId, l._max.createdAt]));
    const idle = lv.filter((l) => { const t = lm.get(l.productId); return !t || t < since; });
    const ad = new Map((await db.product.findMany({ where: { id: { in: idle.map((l) => l.productId) } }, select: { id: true, name: true } })).map((x) => [x.id, x.name]));
    return { metin: `Son 90 günde çıkışı olmayan ürün: ${say(idle.length, "adet")}`, satirlar: ilk(idle.map((l) => [ad.get(l.productId) ?? "?", qty(n(l._sum.quantity))])), link: "/stok/raporlar?r=hareketsiz" };
  },
  async urun_sayisi({ u }) {
    const [k, l] = await Promise.all([db.product.count({ where: { deletedAt: null } }), db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", product: { deletedAt: null } }, _sum: { quantity: true } })]);
    return { metin: `Kayıtlı ürün: ${say(k, "çeşit")}`, satirlar: [["Stokta olan", say(l.filter((x) => n(x._sum.quantity) > 0).length, "çeşit")]], link: can(u, "stock.viewAll", "stock.ownVan", "stock.manage") ? "/stok" : "/urunler" };
  },
  async depo_ozet() {
    const [whs, g] = await Promise.all([db.warehouse.findMany({ where: { isActive: true, type: { not: "PARTNER" } }, select: { id: true, name: true, type: true } }), db.stockLevel.groupBy({ by: ["warehouseId"], where: { NOT: { quantity: 0 }, product: { deletedAt: null } }, _sum: { quantity: true }, _count: { _all: true } })]);
    const m = new Map(g.map((x) => [x.warehouseId, x]));
    const l = whs.filter((w) => m.has(w.id) || w.type === "MERKEZ" || w.type === "SUBE");
    return { metin: `Depolardaki toplam: ${qty(l.reduce((s, w) => s + n(m.get(w.id)?._sum.quantity), 0))} adet`, satirlar: ilk(l.map((w) => [w.name, `${qty(n(m.get(w.id)?._sum.quantity))} adet · ${m.get(w.id)?._count._all ?? 0} çeşit`])), link: "/stok" };
  },
  async tedarikci_sayisi() {
    const k = await db.customer.count({ where: { deletedAt: null, isSupplier: true } });
    return { metin: `Kayıtlı tedarikçi: ${say(k, "adet")}`, link: "/musteriler/sorgula" };
  },
  async cihaz_sayisi() {
    const k = await db.customerDevice.count({ where: { active: true, customer: { deletedAt: null } } });
    return { metin: `Müşterilerde kayıtlı cihaz: ${say(k, "adet")}`, link: "/musteriler/cihazlar" };
  },
  async potansiyel({ u }) {
    const w: Prisma.LeadWhereInput = can(u, "leads.manage") ? {} : { assigneeId: u.id };
    const [y, t] = await Promise.all([db.lead.count({ where: { ...w, status: { in: ["NEW", "NO_ANSWER"] } } }), db.lead.count({ where: { ...w, status: "CALLBACK" } })]);
    return { metin: `Aranacak potansiyel müşteri: ${say(y + t, "firma")}`, satirlar: [["Yeni ya da ulaşılamayan", say(y, "firma")], ["Tekrar aranacak", say(t, "firma")]], link: "/musteriler/potansiyel" };
  },
  async teklif_acik() {
    const now = new Date();
    const l = await db.quote.findMany({ where: { supersededAt: null, status: { in: ["DRAFT", "SENT"] } }, include: quoteInclude, orderBy: { createdAt: "desc" } });
    const acik = l.filter((q) => !q.validUntil || q.validUntil >= now);
    return { metin: `Açık teklif: ${say(acik.length, "adet")}, ${tl(top(acik.map(quoteTotalTl)))}`, satirlar: [...(ilk(acik.map((q): [string, string] => [`#${quoteNoText(q)} · ${quoteParty(q).name}`, tl(quoteTotalTl(q))]), 6) ?? []), ["Süresi geçmiş", say(l.length - acik.length, "adet")]], link: "/teklifler?g=acik" };
  },
  async siparis() {
    const now = new Date();
    const l = await db.salesOrder.findMany({ where: { status: { in: ["ACIK", "KISMI"] } }, include: orderInclude, orderBy: { date: "desc" } });
    return { metin: `Açık satış siparişi: ${say(l.length, "adet")}, ${tl(top(l.map(orderTotalTl)))}`, satirlar: [["Teslimi geciken", say(l.filter((o) => o.deliveryDate && o.deliveryDate < now).length, "adet")], ...(ilk(l.map((o): [string, string] => [`${o.docNo} · ${o.customer.name}`, tarih(o.deliveryDate)]), 6) ?? [])], link: "/siparisler" };
  },
  async satin_alma() {
    const l = await db.purchaseOrder.findMany({ where: { status: { in: ["ACIK", "KISMI"] } }, include: { supplier: { select: { name: true } }, lines: true }, orderBy: { date: "desc" } });
    const tut = (o: (typeof l)[number]) => o.lines.reduce((s, x) => s + poLeft(x) * n(x.unitPrice) * (1 - n(x.discountPct) / 100) * (1 + x.vatRate / 100), 0);
    return { metin: `Açık satın alma siparişi: ${say(l.length, "adet")}, gelmesi beklenen ${tl(top(l.map(tut)))} (KDV dahil)`, satirlar: ilk(l.map((o) => [`${o.docNo} · ${o.supplier.name}`, tarih(o.deliveryDate)])), link: "/satin-alma?durum=acik" };
  },
  async irsaliye() {
    const [y, w] = await Promise.all([
      db.waybill.count({ where: { status: "SEVK" } }),
      db.waybill.findMany({ where: { cancelledAt: null, type: { not: "TRANSFER" }, projectId: null }, select: { lines: { select: { quantity: true, invoicedQty: true, projectItemId: true } } } }),
    ]);
    const f = w.filter((x) => x.lines.some((l) => wbLineLeft(l) > 0)).length;
    return { metin: `Faturalanmamış irsaliye: ${say(f, "adet")}`, satirlar: [["Teslim bekleyen", say(y, "adet")]], link: "/irsaliye?g=faturasiz" };
  },
  async proje() {
    const rows = await db.project.findMany({ where: { status: "DEVAM" }, include: { items: true, collections: true }, orderBy: { startDate: "desc" } });
    const t = await projeToplam(rows);
    return { metin: `Devam eden proje: ${say(rows.length, "adet")}`, satirlar: ilk(rows.map((r, i) => [r.name, `kâr ${tl(t[i].profit)} · kalan ${tl(t[i].rest)}`])), link: "/projeler?durum=DEVAM" };
  },
  async personel_sayisi() {
    const [k, t] = await Promise.all([db.employee.count({ where: { active: true } }), technicians()]);
    return { metin: `Çalışan personel: ${say(k, "kişi")}`, satirlar: [["Servis atanabilen teknisyen", say(t.length, "kişi")]], link: "/personel" };
  },
  async izinli({ d, p }) {
    const l = await db.leaveRecord.findMany({ where: { startDate: { lt: p!.to }, endDate: { gte: p!.from } }, orderBy: { startDate: "asc" }, select: { type: true, startDate: true, endDate: true, employee: { select: { firstName: true, lastName: true } } } });
    return { metin: l.length ? `${d!.etiket} izinde olan: ${say(l.length, "kişi")}` : `${d!.etiket} izinde olan yok.`, satirlar: ilk(l.map((x) => [fullName(x.employee), `${LEAVE_TYPES[x.type] ?? x.type}, ${tarih(x.endDate)} dahil`])), link: "/personel/izinler" };
  },
  async izin_kalan() {
    const e = await db.employee.findMany({ where: { active: true }, include: { leaves: true }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] });
    return { metin: `${trYear()} yılı kalan yıllık izinler`, satirlar: ilk(e.map((x) => [fullName(x), `${leaveStatus(x, x.leaves).left.toLocaleString("tr-TR")} gün`]), 15), link: "/personel/izinler" };
  },
  async acil({ d, p }) {
    const l = await db.workOrder.findMany({ where: p ? woWhere("acil", p)! : { status: { in: [...OPEN_WO] }, priority: "ACIL" }, orderBy: { scheduledAt: "asc" }, select: PSEC }), k = l.length;
    return { metin: p ? `${d!.etiket} açılan acil servis işi: ${say(k, "adet")}` : `Bitmemiş acil servis işi: ${say(k, "adet")}`, satirlar: ilk(l.map(isSatir)), link: p ? `/${qs(p, { liste: "acil" })}` : "/is-emirleri/acil" };
  },
  async biten({ d, p }) {
    const l = await db.workOrder.findMany({ where: woWhere("tamamlanan", p!)!, orderBy: { doneAt: "desc" }, select: PSEC });
    return { metin: `${d!.etiket} biten servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map(isSatir)), link: `/${qs(p, { liste: "tamamlanan" })}` };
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
    const l = await db.workOrder.findMany({ where: { status: "CENTER" }, orderBy: { createdAt: "asc" }, select: PSEC });
    return { metin: `Atanmamış servis: ${say(l.length, "adet")}`, satirlar: ilk(l.map((w) => [w.customer.name, w.scheduledAt ? tarih(w.scheduledAt) : "tarihsiz"])), link: "/is-emirleri/merkez" };
  },
  async bakim({ d, p }) {
    const where = p ? bakimWhere(p) : { status: "OPEN" as const, dueDate: { lt: addDays(dayStart(), 1) }, customer: { deletedAt: null } };
    const l = await db.maintenanceReminder.findMany({ where, orderBy: { dueDate: "asc" }, select: { dueDate: true, customer: { select: { name: true } } } }), k = l.length;
    return { metin: p ? `${d!.etiket} bakımı gelen: ${say(k, "müşteri / cihaz")}` : `Bakım zamanı gelmiş ya da geçmiş: ${say(k, "müşteri / cihaz")}`, satirlar: ilk(l.map((x) => [x.customer.name, tarih(x.dueDate)])), link: p ? `/${qs(p, { liste: "bakim" })}` : "/periyodik-bakim" };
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
    return { metin: `${d!.etiket} en çok satan: ${top[0].name} (${tl(top[0].net)}, KDV hariç)`, satirlar: top.map((a) => [a.name, `${qty(a.qty)} · ${tl(a.net)}`]), link: `/finans/satis-raporu${qs(p, { tab: "urun" })}` };
  },
  async kritik_stok() {
    // /stok/raporlar?r=kritik ile aynı: ürün geneli min ve depo bazında min
    const prods = await db.product.findMany({ where: { deletedAt: null, OR: [{ minQty: { not: null } }, { locations: { some: { minQty: { not: null } } } }] }, select: { id: true, name: true, minQty: true, locations: { select: { warehouseId: true, minQty: true } } } });
    const ids = prods.map((x) => x.id);
    const [lv, res] = await Promise.all([db.stockLevel.groupBy({ by: ["productId", "warehouseId"], where: { productId: { in: ids }, owner: "FIRMA" }, _sum: { quantity: true } }), reservedMap(db, ids)]);
    const on = new Map<string, number>(), wh = new Map<string, number>();
    for (const l of lv) { const v = n(l._sum.quantity); on.set(l.productId, (on.get(l.productId) ?? 0) + v); wh.set(`${l.productId}:${l.warehouseId}`, v); }
    const low = prods.map((x) => {
      const free = (on.get(x.id) ?? 0) - (res.get(x.id) ?? 0);
      if (x.minQty != null && free < n(x.minQty)) return { ad: x.name, q: free, min: n(x.minQty) };
      const l = x.locations.find((y) => y.minQty != null && (wh.get(`${x.id}:${y.warehouseId}`) ?? 0) < n(y.minQty));
      return l ? { ad: x.name, q: wh.get(`${x.id}:${l.warehouseId}`) ?? 0, min: n(l.minQty) } : null;
    }).filter((x): x is { ad: string; q: number; min: number } => !!x);
    return { metin: low.length ? `Minimumun altında ${say(low.length, "ürün")} var` : "Minimumun altında ürün yok", satirlar: ilk(low.map((r) => [r.ad, `${qty(r.q)} (min ${qty(r.min)})`])), link: "/stok/raporlar?r=kritik" };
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
    const where = { deletedAt: null, createdAt: { gte: p!.from, lt: p!.to } };
    const [k, l] = await Promise.all([db.customer.count({ where }), db.customer.findMany({ where, orderBy: { createdAt: "desc" }, take: 8, select: { name: true, createdAt: true } })]);
    return { metin: `${d!.etiket} eklenen müşteri: ${say(k, "adet")}`, satirlar: l.map((c) => [c.name, tarih(c.createdAt)]), link: "/musteriler/sorgula" };
  },
  async musteri_sayisi() {
    const k = await db.customer.count({ where: { deletedAt: null } });
    return { metin: `Kayıtlı müşteri: ${say(k, "adet")}`, link: "/musteriler/sorgula" };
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
