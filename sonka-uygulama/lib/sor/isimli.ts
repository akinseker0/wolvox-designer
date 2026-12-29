import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-29] İsimle sorulan soruların hesapları: katalog.ts > ISIMLI içindeki her id burada hesaplanır.
// Kayıt lib/sor/varlik.ts ile bulunur; rakamlar programın kendi sayfalarıyla aynı kaynaktan okunur.
// Tutar görme yetkisi (prices.view) olmayan kişiye hiçbir cevapta tutar yazılmaz.
import type { Prisma } from "@prisma/client";
import { addressLine } from "@/components/address";
import { WO_STATUS } from "@/components/ui";
import { can, seesMoney, type CurrentUser } from "@/lib/auth";
import { openItems } from "@/lib/cari-aging";
import { cariText, customerBalance } from "@/lib/cari-core";
import { cariStatement } from "@/lib/cari-statement";
import { DOC_TYPE, OPEN_STATUSES, isOwn, remaining } from "@/lib/cheque";
import { woWhere } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { addDays, allBalances, pendingEarnings } from "@/lib/finance";
import { dayStart, hhmm, money, n, qty, showPhone, tl } from "@/lib/format";
import { balancesByEmployee, LEAVE_TYPES, leaveStatus, salaryAt } from "@/lib/hr";
import { receivables } from "@/lib/ledger";
import { ORDER_STATUS } from "@/lib/order";
import { orderInclude, orderTotalTl } from "@/lib/orderData";
import { PROJECT_STATUS } from "@/lib/project";
import { QUOTE_STATUS } from "@/lib/quoteCalc";
import { quoteInclude, quoteNoText, quoteTotalTl } from "@/lib/quoteData";
import { byProduct, salesLines } from "@/lib/salesReport";
import { averageCosts } from "@/lib/stock-cost";
import { CONTRACT_STATUS } from "@/lib/service-core";
import { OPEN, visibleWhere } from "@/lib/wo";
import { aralik, faturaWhere, fatTop, FSEC, ilk, projeToplam, PSEC, saat, say, tarih, top, type Cevap, type Ctx } from "./sorgular";
import type { Varlik } from "./varlik";

type Satirlar = [string, string][];
const FIYAT_GOR = ["catalog.manage", "sales.pos", "quotes.manage", "orders.manage", "invoice.draft", "pricelists.manage"];
const STOK_GOR = ["stock.viewAll", "stock.ownVan", "stock.manage"];

/** Tutar yalnız görme yetkisi olana yazılır */
const tut = (u: CurrentUser, v: number) => (seesMoney(u) ? tl(v) : "");
const ekle = (a: string, b: string) => (b ? `${a} · ${b}` : a);
/** Cümle içinde dönem: "Bu ay" → "bu ay"; ay adı ve tarih aynen kalır */
const et = (d: Ctx["d"]) => (!d ? "" : /^(Bu|Dün|Yarın|Geçen|Gelecek|Son|Önümüz)/.test(d.etiket) ? d.etiket[0].toLocaleLowerCase("tr-TR") + d.etiket.slice(1) : d.etiket);
const don = (d: Ctx["d"]) => (d ? `${et(d)} ` : "");
/** Müşteri kartını açabilen karta, açamayan (teknisyen) kendi servisine gider */
async function cariLink(u: CurrentUser, id: string): Promise<Pick<Cevap, "link" | "linkAd">> {
  if (can(u, "customers.view")) return { link: `/musteriler/${id}`, linkAd: "Müşteri kartı" };
  if (can(u, "cari.view")) return { link: `/musteriler/${id}/cari`, linkAd: "Hesap hareketleri" };
  const w = await db.workOrder.findFirst({ where: { AND: [{ customerId: id }, visibleWhere(u)] }, orderBy: { scheduledAt: "asc" }, select: { id: true } });
  return w ? { link: `/is-emirleri/${w.id}`, linkAd: "Servisi aç" } : {};
}
const urunLink = (u: CurrentUser, v: Varlik): Pick<Cevap, "link" | "linkAd"> => can(u, "catalog.manage") ? { link: `/urunler?id=${v.id}`, linkAd: "Ürün kartı" } : can(u, ...STOK_GOR) ? { link: `/stok?q=${encodeURIComponent(v.ad)}`, linkAd: "Stok durumu" } : {};
const WSEC = { ...PSEC, doneAt: true, createdAt: true, requestType: true, service: { select: { name: true } } } as const;
const isTarihi = (w: { doneAt: Date | null; scheduledAt: Date | null; createdAt: Date }) => w.doneAt ?? w.scheduledAt ?? w.createdAt;

/** Carinin bakiyesi; hesap yetkisi olmayana müşteri kartındaki kalan borç */
async function bakiyeYaz(u: CurrentUser, id: string): Promise<{ metin: string; satirlar: Satirlar }> {
  if (!can(u, "cari.view")) { const r = await receivables({ customerId: id }); return { metin: r.total > 0 ? `kalan borcu ${tl(r.total)} (B)` : "borcu yok", satirlar: [] }; }
  const [b, items] = await Promise.all([customerBalance(db, id), openItems(db, { customerIds: [id] })]);
  const gec = items.filter((i) => i.due < dayStart() && i.open > 0);
  const s: Satirlar = [];
  // Cari bize borçlu değilse (A) vadesi geçmiş borç da yoktur; Cari hesaplar sayfası da yalnız bakiyeyi ve ileri tarihliyi yazar
  if (b.balance > 0.004) s.push(["Vadesi geçmiş", tl(top(gec.map((i) => i.open)))]);
  if (Math.abs(b.future) > 0.004) s.push(["İleri tarihli hareketler", cariText(b.future)]);
  return { metin: Math.abs(b.balance) < 0.005 ? "borcu da alacağı da yok" : b.balance > 0 ? `borcu ${cariText(b.balance)}` : `alacağı ${cariText(b.balance)}`, satirlar: s };
}
async function depoSatir(ids: string[]) {
  const [lv, loc] = await Promise.all([
    db.stockLevel.findMany({ where: { productId: { in: ids }, owner: "FIRMA", NOT: { quantity: 0 } }, select: { productId: true, quantity: true, warehouseId: true, warehouse: { select: { name: true } } }, orderBy: { quantity: "desc" } }),
    db.productLocation.findMany({ where: { productId: { in: ids } }, select: { productId: true, warehouseId: true, aisle: true, rack: true, bin: true, warehouse: { select: { name: true } } } }),
  ]);
  return { lv, loc };
}
const rafYaz = (l: { aisle: string | null; rack: string | null; bin: string | null }) => [l.aisle && `Koridor ${l.aisle}`, l.rack && `Raf ${l.rack}`, l.bin && `Göz ${l.bin}`].filter(Boolean).join(" · ");
const birimler = async (ids: string[]) => new Map((await db.product.findMany({ where: { id: { in: ids } }, select: { id: true, unit: { select: { name: true } } } })).map((p) => [p.id, (p.unit?.name ?? "adet").toLocaleLowerCase("tr-TR")]));

const ODEME_TUR = new Set(["CARI_TAHSILAT", "IS_EMRI_TAHSILAT", "SATIS_TAHSILAT", "PROJE_TAHSILAT", "KIRALAMA_TAHSILAT", "MUSTERI_CEKI", "MUSTERI_SENEDI", "TEMINAT_TAHSIL"]);
const BIZIM_ODEME = new Set(["CARI_ODEME", "KENDI_CEKI", "KENDI_SENEDI", "CEK_CIRO", "TEMINAT_ODEME"]);

type ICtx = Ctx & { /** "merkez depoda" gibi sorulan depo */ depo?: Varlik };
type Tek = (v: Varlik, c: ICtx) => Promise<Cevap>;
export const ISIMLI_HESAP: Record<string, Tek> = {
  // ---- Cari ----
  async cari_borc(v, { u }) {
    const b = await bakiyeYaz(u, v.id);
    return { metin: `${v.ad}: ${b.metin}`, satirlar: b.satirlar, ...(can(u, "cari.view") ? { link: `/musteriler/${v.id}/cari`, linkAd: "Hesap hareketleri" } : await cariLink(u, v.id)) };
  },
  async cari_vade(v) {
    const gec = (await openItems(db, { customerIds: [v.id] })).filter((i) => i.open > 0 && i.due < dayStart()).sort((a, b) => +a.due - +b.due);
    return { metin: gec.length ? `${v.ad}: vadesi geçmiş borcu ${tl(top(gec.map((i) => i.open)))} (B)` : `${v.ad}: vadesi geçmiş borcu yok`, satirlar: ilk(gec.map((i) => [`${tarih(i.due)}${i.docNo ? ` · ${i.docNo}` : ""}`, tl(i.open)])), link: `/musteriler/${v.id}/cari`, linkAd: "Hesap hareketleri" };
  },
  async cari_hareket(v, { d, p }) {
    const s = await cariStatement(v.id, p ? { from: p.from, to: addDays(p.to, -1) } : {});
    const l = [...(s?.lines ?? [])].reverse();
    return { metin: l.length ? `${v.ad}: ${don(d)}${say(l.length, "hareket")}, bakiye ${cariText(d ? s!.end : s!.balance)}` : `${v.ad}: ${don(d)}hesap hareketi yok`, satirlar: ilk(l.map((x) => [`${tarih(x.date)} ${x.kindLabel}`, x.debit ? `${tl(x.debit)} (B)` : `${tl(x.credit)} (A)`])), link: `/musteriler/${v.id}/cari`, linkAd: "Hesap hareketleri" };
  },
  async cari_odeme(v, { d, p }) {
    // Cari hesap hareketlerindeki tahsilat satırları (servis, satış, proje, cari tahsilatı, alınan çek / senet)
    const s = await cariStatement(v.id, p ? { from: p.from, to: addDays(p.to, -1) } : {});
    const h = [...(s?.lines ?? [])].reverse(), l = h.filter((x) => x.credit > 0 && ODEME_TUR.has(x.kind)), biz = h.filter((x) => x.debit > 0 && BIZIM_ODEME.has(x.kind));
    const link = { link: `/musteriler/${v.id}/cari`, linkAd: "Hesap hareketleri" };
    const bizS: Satirlar = biz.length ? [["Bizim son ödememiz", `${tarih(biz[0].date)} · ${tl(biz[0].debit)}`]] : [];
    if (!l.length) return { metin: biz.length ? `${v.ad}: ${don(d)}bize ödemesi yok, bizim son ödememiz ${tarih(biz[0].date)}, ${tl(biz[0].debit)}` : `${v.ad}: ${don(d)}ödemesi yok`, ...link };
    return { metin: d ? `${v.ad}: ${et(d)} ${tl(top(l.map((x) => x.credit)))} ödedi` : `${v.ad}: son ödemesi ${tarih(l[0].date)}, ${tl(l[0].credit)}`, satirlar: [...(ilk(l.map((x): [string, string] => [`${tarih(x.date)} ${x.kindLabel}`, tl(x.credit)]), 6) ?? []), ...bizS], ...link };
  },
  async cari_telefon(v, { u }) {
    const c = await db.customer.findUniqueOrThrow({ where: { id: v.id }, select: { phone: true, phone2: true, contacts: { orderBy: { isPrimary: "desc" }, select: { name: true, phone: true } } } });
    const t = [c.phone, c.phone2].filter((x): x is string => !!x);
    return { metin: t.length ? `${v.ad}: ${t.map(showPhone).join(", ")}` : `${v.ad}: kayıtlı telefon yok`, satirlar: ilk(can(u, "customers.view") ? c.contacts.filter((x) => x.phone).map((x) => [x.name, showPhone(x.phone)]) : []), ...(await cariLink(u, v.id)) };
  },
  async cari_adres(v, { u }) {
    const l = await db.customerAddress.findMany({ where: { customerId: v.id, deletedAt: null, ...(can(u, "customers.view", "cari.view") ? {} : { workOrders: { some: visibleWhere(u) } }) }, orderBy: { isPrimary: "desc" } });
    return { metin: l.length ? `${v.ad}: ${addressLine(l[0])}` : `${v.ad}: kayıtlı adres yok`, satirlar: [...(l[0]?.addressNote ? [["Adres tarifi", l[0].addressNote] as [string, string]] : []), ...l.slice(1, 5).map((a): [string, string] => [a.label ?? "Diğer adres", addressLine(a)])], ...(await cariLink(u, v.id)) };
  },
  async cari_vergi(v, { u }) {
    const c = await db.customer.findUniqueOrThrow({ where: { id: v.id }, select: { taxNumber: true, taxOffice: true, nationalId: true, email: true, companyTitle: true } });
    // numaralar yalnız satırlarda: soru kayıtlarına yalnız "metin" yazılır
    const s = ([["Unvan", c.companyTitle], ["Vergi no", c.taxNumber || "yazılmamış"], ["Vergi dairesi", c.taxOffice], ["TC kimlik no", c.nationalId], ["E-posta", c.email]] as [string, string | null][]).filter((x): x is [string, string] => !!x[1]);
    return { metin: s.length ? `${v.ad}: kartındaki bilgiler` : `${v.ad}: vergi ve e-posta bilgisi yazılmamış`, satirlar: s, ...(await cariLink(u, v.id)) };
  },
  async cari_servis(v, { u, d, p }) {
    const l = (await db.workOrder.findMany({ where: { customerId: v.id, status: { not: "CANCELLED" } }, select: WSEC })).filter((w) => !p || (isTarihi(w) >= p.from && isTarihi(w) < p.to)).sort((a, b) => +isTarihi(b) - +isTarihi(a));
    const bit = l.filter((w) => w.doneAt), acik = l.filter((w) => !w.doneAt).length;
    return { metin: l.length ? `${v.ad}: ${don(d)}${say(l.length, "servis")}${bit.length ? `, son biten ${tarih(bit[0].doneAt)}` : ""}${acik ? `, ${acik} açık` : ""}` : `${v.ad}: ${don(d)}servis kaydı yok`, satirlar: ilk(l.map((w) => [`${tarih(isTarihi(w))} ${w.service.name}`, [WO_STATUS[w.status], w.technician?.name].filter(Boolean).join(" · ")]), 6), ...(await cariLink(u, v.id)) };
  },
  async cari_servis_plan(v, { u, d, p }) {
    const l = await db.workOrder.findMany({ where: { AND: [{ customerId: v.id, status: { in: OPEN }, ...(p ? { scheduledAt: aralik(p) } : {}) }, visibleWhere(u)] }, orderBy: [{ scheduledAt: { sort: "asc", nulls: "last" } }, { appointmentAt: "asc" }], select: WSEC });
    const yaz = (w: (typeof l)[number]) => `${w.scheduledAt ? tarih(w.scheduledAt) : "tarih verilmemiş"}${w.appointmentAt ? ` ${hhmm(w.appointmentAt)}` : ""}, ${w.technician?.name ?? "teknisyen atanmamış"}`;
    if (l.length) return { metin: `${v.ad}: ${yaz(l[0])}`, satirlar: [["Hizmet", l[0].service.name], ...l.slice(1, 5).map((w): [string, string] => [w.service.name, yaz(w)])], link: `/is-emirleri/${l[0].id}`, linkAd: "Servisi aç" };
    const son = can(u, "workorders.viewAll") ? await db.workOrder.findFirst({ where: { customerId: v.id, doneAt: { not: null }, status: { not: "CANCELLED" } }, orderBy: { doneAt: "desc" }, select: { doneAt: true, technician: { select: { name: true } } } }) : null;
    return { metin: `${v.ad}: ${don(d)}planlı servisi yok`, satirlar: son ? [["Son biten servis", `${tarih(son.doneAt)}${son.technician ? ` · ${son.technician.name}` : ""}`]] : [], ...(await cariLink(u, v.id)) };
  },
  async cari_cihaz(v, { u }) {
    const l = await db.customerDevice.findMany({ where: { customerId: v.id, active: true }, orderBy: { createdAt: "desc" }, select: { label: true, brand: true, model: true, serialNo: true, installedAt: true, warrantyEnd: true } });
    return { metin: l.length ? `${v.ad}: ${say(l.length, "cihaz")}` : `${v.ad}: kayıtlı cihaz yok`, satirlar: ilk(l.map((x) => [[x.label, x.brand, x.model].filter(Boolean).join(" "), [x.serialNo && `Seri ${x.serialNo}`, x.installedAt && `kurulum ${tarih(x.installedAt)}`, x.warrantyEnd && `garanti ${x.warrantyEnd < dayStart() ? "bitti " : ""}${tarih(x.warrantyEnd)}`, !x.warrantyEnd && "garanti tarihi yazılmamış"].filter(Boolean).join(" · ")])), ...(await cariLink(u, v.id)) };
  },
  async cari_bakim(v, { u }) {
    const [r, k, s] = await Promise.all([
      db.maintenanceReminder.findMany({ where: { customerId: v.id, status: "OPEN" }, orderBy: { dueDate: "asc" }, select: { dueDate: true, note: true, device: { select: { label: true } } } }),
      db.deviceComponent.findMany({ where: { active: true, nextDueAt: { not: null }, device: { customerId: v.id, active: true } }, orderBy: { nextDueAt: "asc" }, select: { name: true, nextDueAt: true } }),
      db.workOrder.findFirst({ where: { customerId: v.id, requestType: "BAKIM", doneAt: { not: null }, status: { not: "CANCELLED" } }, orderBy: { doneAt: "desc" }, select: { doneAt: true } }),
    ]);
    const ilkT = [r[0]?.dueDate, k[0]?.nextDueAt].filter((x): x is Date => !!x).sort((a, b) => +a - +b)[0];
    return { metin: ilkT ? `${v.ad}: sıradaki bakım ya da filtre değişimi ${tarih(ilkT)}${ilkT < dayStart() ? " (tarihi geçmiş)" : ""}` : `${v.ad}: planlı bakımı yok`, satirlar: [...r.slice(0, 3).map((x): [string, string] => [`Bakım${x.device ? ` · ${x.device.label}` : ""}`, tarih(x.dueDate)]), ...k.slice(0, 5).map((x): [string, string] => [x.name, tarih(x.nextDueAt)]), ...(s ? [["Son bakım servisi", tarih(s.doneAt)] as [string, string]] : [])], ...(await cariLink(u, v.id)) };
  },
  async cari_fatura(v, { u, d, p }) {
    const l = await db.invoice.findMany({ where: { customerId: v.id, status: "SENT", cancelledAt: null, ...(p ? { OR: [{ issuedAt: aralik(p) }, { issuedAt: null, createdAt: aralik(p) }] } : {}) }, orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }], select: { ...FSEC, id: true, docType: true, docNo: true, invoiceNo: true, issuedAt: true, createdAt: true } });
    const s = l.filter((x) => !x.docType && x.type !== "IADE"), ad = (x: (typeof l)[number]) => (x.docType ? (x.docType === "ALIS" ? "Alış" : x.docType === "MASRAF" ? "Masraf" : "Alış iade") : x.type === "IADE" ? "İade" : "Satış");
    return { metin: l.length ? `${v.ad}: ${don(d)}${ekle(`${s.length} satış faturası`, tut(u, fatTop(s)))}` : `${v.ad}: ${don(d)}fatura yok`, satirlar: ilk(l.map((x) => [`${tarih(x.issuedAt ?? x.createdAt)} ${ad(x)} ${x.invoiceNo ?? x.docNo ?? ""}`.trim(), tut(u, fatTop([x])) || "—"]), 6), link: `/fatura/satislar?q=${encodeURIComponent(v.ad)}`, linkAd: "Faturaları" };
  },
  async cari_ciro(v, { u, d, p }) {
    const l = byProduct(await salesLines({ from: p!.from, to: p!.to, musteri: v.id })).sort((a, b) => b.net - a.net);
    return { metin: l.length ? `${v.ad}: ${ekle(`${et(d)} yapılan satış ${say(l.length, "kalem")}`, seesMoney(u) ? `${tl(top(l.map((x) => x.net)))} (KDV hariç)` : "")}` : `${v.ad}: ${et(d)} kesilmiş satış faturası yok`, satirlar: ilk(l.map((x) => [x.name, ekle(qty(x.qty), tut(u, x.net))])), link: `/finans/satis-raporu?bas=${p!.bas}&bit=${p!.bit}&musteri=${v.id}`, linkAd: "Satış raporu" };
  },
  async cari_teklif(v, { u, d, p }) {
    const l = await db.quote.findMany({ where: { customerId: v.id, supersededAt: null, ...(p ? { createdAt: aralik(p) } : {}) }, include: quoteInclude, orderBy: { createdAt: "desc" } });
    return { metin: l.length ? `${v.ad}: ${don(d)}${say(l.length, "teklif")}, son durum ${QUOTE_STATUS[l[0].status].toLocaleLowerCase("tr-TR")}` : `${v.ad}: ${don(d)}teklif yok`, satirlar: ilk(l.map((q) => [`${tarih(q.createdAt)} #${quoteNoText(q)}`, ekle(QUOTE_STATUS[q.status], tut(u, quoteTotalTl(q)))]), 6), link: l.length ? `/teklifler/${l[0].id}` : "/teklifler", linkAd: l.length ? "Son teklifi aç" : "Teklifler" };
  },
  async cari_siparis(v, { u, d, p }) {
    const l = await db.salesOrder.findMany({ where: { customerId: v.id, ...(p ? { date: aralik(p) } : {}) }, include: orderInclude, orderBy: { date: "desc" } });
    return { metin: l.length ? `${v.ad}: ${don(d)}${say(l.length, "sipariş")}, sonuncusu ${ORDER_STATUS[l[0].status].toLocaleLowerCase("tr-TR")}${l[0].deliveryDate ? `, teslim ${tarih(l[0].deliveryDate)}` : ""}` : `${v.ad}: ${don(d)}sipariş yok`, satirlar: ilk(l.map((o) => [`${tarih(o.date)} ${o.docNo}`, ekle(ORDER_STATUS[o.status], tut(u, orderTotalTl(o)))]), 6), link: l.length ? `/siparisler/${l[0].id}` : "/siparisler", linkAd: l.length ? "Siparişi aç" : "Siparişler" };
  },
  async cari_cek(v, { u, p, d }) {
    const l = await db.cheque.findMany({ where: { customerId: v.id, ...(p ? { dueDate: aralik(p) } : { status: { in: OPEN_STATUSES } }) }, orderBy: { dueDate: "asc" } });
    return { metin: l.length ? `${v.ad}: ${ekle(`${p ? `${et(d)} vadeli` : "açıkta"} ${say(l.length, "çek / senet")}`, tut(u, top(l.map(remaining))))}` : `${v.ad}: ${p ? `${et(d)} vadeli` : "açıkta"} çek / senet yok`, satirlar: ilk(l.map((c) => [`${tarih(c.dueDate)} ${isOwn(c.docType) ? "Verilen" : "Alınan"} · ${DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? ""}`, tut(u, remaining(c)) || c.serialNo]), 6), link: `/finans/cek-senet?q=${encodeURIComponent(v.ad)}`, linkAd: "Çek / senet" };
  },
  async cari_sozlesme(v, { u }) {
    const l = await db.maintenanceContract.findMany({ where: { customerId: v.id }, orderBy: { endDate: "desc" }, select: { status: true, startDate: true, endDate: true } });
    const a = l.find((x) => x.status === "AKTIF") ?? l[0];
    return { metin: a ? `${v.ad}: bakım sözleşmesi ${CONTRACT_STATUS[a.status].toLocaleLowerCase("tr-TR")}, bitiş ${tarih(a.endDate)}` : `${v.ad}: bakım sözleşmesi yok`, satirlar: ilk(l.map((x) => [`${tarih(x.startDate)} - ${tarih(x.endDate)}`, CONTRACT_STATUS[x.status]]), 5), ...(await cariLink(u, v.id)) };
  },
  async cari_alis(v, { u, d, p }) {
    const l = await db.invoice.findMany({ where: { customerId: v.id, docType: "ALIS", status: "SENT", cancelledAt: null, ...(p ? { issuedAt: aralik(p) } : {}) }, orderBy: { issuedAt: "desc" }, select: { ...FSEC, id: true, docNo: true, issuedAt: true, items: { orderBy: { lineNo: "asc" }, select: { name: true, quantity: true, unit: true } } } });
    if (!l.length) return { metin: `${v.ad}: ${don(d)}alış faturası yok`, link: "/fatura/alis", linkAd: "Alış faturaları" };
    return { metin: d ? `${v.ad}: ${ekle(`${et(d)} ${say(l.length, "alış faturası")}`, tut(u, fatTop(l)))}` : `${v.ad}: ${ekle(`son alış ${tarih(l[0].issuedAt)}`, tut(u, fatTop([l[0]])))} (KDV dahil)`, satirlar: ilk((d ? l.flatMap((x) => x.items) : l[0].items).map((x) => [x.name, `${qty(x.quantity)} ${(x.unit ?? "adet").toLocaleLowerCase("tr-TR")}`])), link: `/fatura/alis/${l[0].id}`, linkAd: "Son alış faturası" };
  },
  async cari_not(v, { u }) {
    const [c, l] = await Promise.all([db.customer.findUniqueOrThrow({ where: { id: v.id }, select: { notesText: true } }), db.customerNote.findMany({ where: { customerId: v.id }, orderBy: { createdAt: "desc" }, take: 5, select: { text: true, createdAt: true } })]);
    const kis = (s: string) => (s.length > 160 ? `${s.slice(0, 160)}…` : s);
    return { metin: l.length || c.notesText ? `${v.ad}: ${say(l.length + (c.notesText ? 1 : 0), "not")}` : `${v.ad}: not yok`, satirlar: [...(c.notesText ? [["Kart notu", kis(c.notesText)] as [string, string]] : []), ...l.map((x): [string, string] => [tarih(x.createdAt), kis(x.text)])], ...(await cariLink(u, v.id)) };
  },
  async cari_kart(v, { u }) {
    const c = await db.customer.findUniqueOrThrow({ where: { id: v.id }, select: { phone: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" }, take: 1 } } });
    const s: Satirlar = [];
    if (c.phone) s.push(["Telefon", showPhone(c.phone)]);
    if (can(u, "customers.view", "cari.view") && c.addresses[0]) s.push(["Adres", [c.addresses[0].district, c.addresses[0].city].filter(Boolean).join(" / ")]);
    if (seesMoney(u) && can(u, "cari.view")) s.push(["Bakiye", cariText((await customerBalance(db, v.id)).balance)]);
    const w = await db.workOrder.findMany({ where: { AND: [{ customerId: v.id, status: { in: OPEN } }, visibleWhere(u)] }, orderBy: { scheduledAt: { sort: "asc", nulls: "last" } }, select: { scheduledAt: true } });
    if (can(u, "workorders.viewAll", "workorders.own")) s.push(["Açık servis", w.length ? `${w.length} · ${w[0].scheduledAt ? tarih(w[0].scheduledAt) : "tarihsiz"}` : "Yok"]);
    return { metin: v.ad, satirlar: s, ...(await cariLink(u, v.id)) };
  },
  // ---- Ürün ----
  async urun_stok(v, { u, depo }) {
    const [{ lv, loc }, b, p] = await Promise.all([depoSatir([v.id]), birimler([v.id]), db.product.findUniqueOrThrow({ where: { id: v.id }, select: { minQty: true } })]);
    const t = lv.reduce((s, l) => s + n(l.quantity), 0), br = b.get(v.id);
    const bu = depo ? lv.filter((l) => l.warehouseId === depo.id).reduce((a, l) => a + n(l.quantity), 0) : 0;
    return { metin: depo ? `${v.ad}: ${depo.ad} içinde ${qty(bu)} ${br} (toplam ${qty(t)})` : `${v.ad}: stokta ${qty(t)} ${br}`, satirlar: [...lv.map((l): [string, string] => { const r = loc.find((x) => x.warehouseId === l.warehouseId); return [`${l.warehouse.name}${r && rafYaz(r) ? ` · ${rafYaz(r)}` : ""}`, qty(l.quantity)]; }), ...(p.minQty != null ? [["Minimum", `${qty(p.minQty)}${t < n(p.minQty) ? " (altında)" : ""}`] as [string, string]] : [])], ...urunLink(u, v) };
  },
  async urun_fiyat(v, { u }) {
    const p = await db.product.findUniqueOrThrow({ where: { id: v.id }, select: { salePrice: true, pricesIncludeVat: true, vatRate: true, saleDiscountPct: true, priceListLines: { select: { price: true, priceList: { select: { name: true } } } } } });
    if (p.salePrice == null) return { metin: `${v.ad}: satış fiyatı yazılmamış`, ...urunLink(u, v) };
    return { metin: `${v.ad}: ${tl(p.salePrice)} (${p.pricesIncludeVat ? "KDV dahil" : `+ %${p.vatRate} KDV`})`, satirlar: [...(p.saleDiscountPct && n(p.saleDiscountPct) ? [["Tanımlı iskonto", `%${qty(p.saleDiscountPct)}`] as [string, string]] : [])], ...urunLink(u, v) };
  },
  async urun_alis(v, { u }) {
    const [p, c, son] = await Promise.all([
      db.product.findUniqueOrThrow({ where: { id: v.id }, select: { purchasePrice: true, purchaseCurrency: true } }), averageCosts(db, { productIds: [v.id] }),
      db.invoiceLine.findFirst({ where: { productId: v.id, invoice: { docType: "ALIS", status: "SENT", cancelledAt: null } }, orderBy: [{ invoice: { issuedAt: "desc" } }], select: { net: true, quantity: true, invoice: { select: { id: true, buyerName: true, issuedAt: true, currency: true, customer: { select: { name: true } } } } } }),
    ]);
    const s: Satirlar = [], birim = son && n(son.quantity) ? n(son.net) / n(son.quantity) : null, avg = c.get(v.id)?.avg;
    if (son) s.push(["Son alış", `${tarih(son.invoice.issuedAt)} · ${son.invoice.customer?.name ?? son.invoice.buyerName ?? "—"}`]);
    if (p.purchasePrice != null) s.push(["Karttaki alış fiyatı", money(p.purchasePrice, p.purchaseCurrency)]);
    if (avg != null) s.push(["Ortalama maliyet", tl(avg)]);
    return { metin: birim != null ? `${v.ad}: son alış ${money(birim, son!.invoice.currency)} (KDV hariç)` : p.purchasePrice != null ? `${v.ad}: karttaki alış fiyatı ${money(p.purchasePrice, p.purchaseCurrency)}` : `${v.ad}: alış fiyatı yazılmamış, alış faturası da yok`, satirlar: birim == null && p.purchasePrice != null ? s.filter((x) => x[0] !== "Karttaki alış fiyatı") : s, ...urunLink(u, v) };
  },
  async urun_satis(v, { u, d, p }) {
    const l = (await salesLines({ from: p!.from, to: p!.to, urun: `P:${v.id}` }));
    const a = byProduct(l)[0], b = (await birimler([v.id])).get(v.id);
    return { metin: a ? `${v.ad}: ${et(d)} ${qty(a.qty)} ${b} satıldı${seesMoney(u) ? `, ${tl(a.net)} (KDV hariç)` : ""}` : `${v.ad}: ${et(d)} kesilmiş faturada yok`, link: `/finans/satis-raporu?bas=${p!.bas}&bit=${p!.bit}&q=${encodeURIComponent(v.ad)}`, linkAd: "Satış raporu" };
  },
  async urun_raf(v, { u }) {
    const [p, { loc }] = await Promise.all([db.product.findUniqueOrThrow({ where: { id: v.id }, select: { shelf: true } }), depoSatir([v.id])]);
    const r = loc.filter((l) => rafYaz(l));
    return { metin: r.length ? `${v.ad}: ${rafYaz(r[0])} (${r[0].warehouse.name})` : p.shelf ? `${v.ad}: raf ${p.shelf}` : `${v.ad}: raf yeri yazılmamış`, satirlar: r.slice(1).map((l) => [l.warehouse.name, rafYaz(l)]), ...urunLink(u, v) };
  },
  async urun_kart(v, c) {
    const s: Satirlar = [];
    const p = await db.product.findUniqueOrThrow({ where: { id: v.id }, select: { code: true, salePrice: true, pricesIncludeVat: true, vatRate: true, brand: { select: { name: true } }, category: { select: { name: true } } } });
    if (can(c.u, ...STOK_GOR)) { const { lv } = await depoSatir([v.id]); s.push(["Stokta", `${qty(lv.reduce((a, l) => a + n(l.quantity), 0))} ${(await birimler([v.id])).get(v.id)}`]); }
    if (seesMoney(c.u) && can(c.u, ...FIYAT_GOR) && p.salePrice != null) s.push(["Satış fiyatı", `${tl(p.salePrice)} ${p.pricesIncludeVat ? "(KDV dahil)" : `(+ %${p.vatRate} KDV)`}`]);
    if (p.code) s.push(["Stok kodu", p.code]);
    if (p.brand || p.category) s.push(["Marka / kategori", [p.brand?.name, p.category?.name].filter(Boolean).join(" / ")]);
    return { metin: v.ad, satirlar: s, ...urunLink(c.u, v) };
  },
  // ---- Personel ----
  async personel_program(v, { d, p }) {
    if (!v.userId) return { metin: `${v.ad}: kullanıcı hesabı bağlı değil, üzerinde servis yok` };
    const [l, gec] = await Promise.all([
      db.workOrder.findMany({ where: { technicianId: v.userId, status: { in: OPEN }, scheduledAt: aralik(p!) }, orderBy: [{ scheduledAt: "asc" }, { appointmentAt: "asc" }], select: WSEC }),
      db.workOrder.count({ where: { technicianId: v.userId, status: { in: OPEN }, scheduledAt: { lt: dayStart() } } }),
    ]);
    const bit = d!.key === "bugun" || p!.to <= dayStart() ? await db.workOrder.count({ where: woWhere("tamamlanan", p!, v.userId)! }) : 0;
    return { metin: `${v.ad}: ${et(d)} ${l.length ? `${say(l.length, "servis")} var` : "planlı servisi yok"}`, satirlar: [...(ilk(l.map((w): [string, string] => [`${saat(w, p!)}${w.customer.name}`, w.address?.district ?? w.service.name]), 10) ?? []), ...(bit ? [["Bitirdiği", say(bit, "servis")] as [string, string]] : []), ...(gec && d!.key === "bugun" ? [["Günü geçmiş, bitmemiş", say(gec, "servis")] as [string, string]] : [])], link: "/takvim", linkAd: "Takvim" };
  },
  async personel_biten(v, { d, p }) {
    const l = v.userId ? await db.workOrder.findMany({ where: woWhere("tamamlanan", p!, v.userId)!, orderBy: { doneAt: "desc" }, select: WSEC }) : [];
    return { metin: `${v.ad}: ${et(d)} ${say(l.length, "servis")} bitirdi`, satirlar: ilk(l.map((w) => [`${tarih(isTarihi(w))} ${w.customer.name}`, w.service.name]), 6), link: `/personel/is-yuku?bas=${p!.bas}&bit=${p!.bit}`, linkAd: "İş yükü" };
  },
  async personel_izin(v, { d, p }) {
    if (!v.employeeId) return { metin: `${v.ad}: personel kartı yok, izin tutulmuyor`, link: "/personel/izinler", linkAd: "İzinler" };
    const e = await db.employee.findUniqueOrThrow({ where: { id: v.employeeId }, select: { annualLeaveDays: true, leaveCarryOver: true, leaves: { orderBy: { startDate: "asc" } } } });
    const s = leaveStatus(e, e.leaves), g = (x: number) => `${x.toLocaleString("tr-TR")} gün`, t0 = dayStart();
    const simdi = e.leaves.find((l) => l.startDate < addDays(t0, 1) && l.endDate >= t0), sonra = e.leaves.find((l) => l.startDate >= addDays(t0, 1));
    if (p && d!.key !== "bugun") {
      const l = e.leaves.filter((x) => x.startDate < p.to && x.endDate >= p.from);
      return { metin: `${v.ad}: ${et(d)} ${l.length ? "izni var" : "izni yok"}`, satirlar: [...l.map((x): [string, string] => [LEAVE_TYPES[x.type] ?? x.type, `${tarih(x.startDate)} - ${tarih(x.endDate)}`]), ["Kalan yıllık izin", g(s.left)]], link: "/personel/izinler", linkAd: "İzinler" };
    }
    return { metin: `${v.ad}: ${simdi ? `bugün izinli (${LEAVE_TYPES[simdi.type] ?? simdi.type}, ${tarih(simdi.endDate)} dahil), ` : ""}kalan yıllık izni ${g(s.left)}`, satirlar: [["Hakkı", g(s.right)], ["Kullandığı", g(s.used)], ...(sonra ? [["Sıradaki izni", `${tarih(sonra.startDate)} - ${tarih(sonra.endDate)}`] as [string, string]] : [])], link: "/personel/izinler", linkAd: "İzinler" };
  },
  async personel_maas(v) {
    if (!v.employeeId) return { metin: `${v.ad}: personel kartı yok, maaş tutulmuyor` };
    const [e, b] = await Promise.all([db.employeeSalary.findMany({ where: { employeeId: v.employeeId } }), balancesByEmployee([v.employeeId])]);
    const m = salaryAt(e), x = b.get(v.employeeId);
    return { metin: m ? `${v.ad}: maaşı ${tl(m.amount)}` : `${v.ad}: maaş yazılmamış`, satirlar: [["Ödenecek", tl(x?.owed ?? 0)], ["Açık avans", tl(x?.advance ?? 0)]], link: `/personel/${v.employeeId}`, linkAd: "Personel kartı" };
  },
  async personel_hakedis(v) {
    const x = v.userId ? (await pendingEarnings()).find((g) => g.userId === v.userId) : undefined;
    return { metin: `${v.ad}: ödenecek hakedişi ${tl(n(x?._sum.amount))}`, link: "/finans/hakedisler?status=PENDING", linkAd: "Hakedişler" };
  },
  async personel_telefon(v) {
    const [e, us] = await Promise.all([v.employeeId ? db.employee.findUnique({ where: { id: v.employeeId }, select: { mobile: true, phone: true } }) : null, v.userId ? db.user.findUnique({ where: { id: v.userId }, select: { phone: true } }) : null]);
    const t = [...new Set([e?.mobile, us?.phone, e?.phone].filter((x): x is string => !!x).map(showPhone))];
    return { metin: t.length ? `${v.ad}: ${t.join(", ")}` : `${v.ad}: kayıtlı telefon yok`, ...(v.employeeId ? { link: `/personel/${v.employeeId}`, linkAd: "Personel kartı" } : {}) };
  },
  async personel_zimmet(v) {
    const l = v.employeeId ? await db.assetAssignment.findMany({ where: { employeeId: v.employeeId, returnedAt: null }, orderBy: { givenAt: "desc" } }) : [];
    return { metin: l.length ? `${v.ad}: zimmetinde ${say(l.length, "eşya")} var` : `${v.ad}: zimmetli eşyası yok`, satirlar: ilk(l.map((x) => [`${x.name}${x.serialNo ? ` · ${x.serialNo}` : ""}`, tarih(x.givenAt)])), ...(v.employeeId ? { link: `/personel/${v.employeeId}`, linkAd: "Personel kartı" } : {}) };
  },
  async personel_puan(v, { d, p }) {
    const l = v.userId ? await db.serviceRating.findMany({ where: { stars: { not: null }, workOrder: { technicianId: v.userId }, ...(p ? { ratedAt: aralik(p) } : {}) }, orderBy: { ratedAt: "desc" }, select: { stars: true, workOrder: { select: { customer: { select: { name: true } } } } } }) : [];
    if (!l.length) return { metin: `${v.ad}: ${don(d)}değerlendirme yok`, link: "/is-emirleri/degerlendirmeler", linkAd: "Değerlendirmeler" };
    return { metin: `${v.ad}: ${don(d)}ortalama ${(l.reduce((s, x) => s + x.stars!, 0) / l.length).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} / 5 (${say(l.length, "değerlendirme")})`, satirlar: l.slice(0, 5).map((x) => [x.workOrder.customer.name, `${x.stars} yıldız`]), link: `/is-emirleri/degerlendirmeler?teknisyen=${v.userId}`, linkAd: "Değerlendirmeler" };
  },
  async personel_kart(v, { u }) {
    const s: Satirlar = [], t0 = dayStart(), hr = can(u, "hr.view", "hr.manage", "hr.salary");
    if (v.alt) s.push(["Görevi", v.alt]);
    if (hr) { const e = v.employeeId ? await db.employee.findUnique({ where: { id: v.employeeId }, select: { mobile: true, phone: true } }) : null; const t = e?.mobile ?? e?.phone; if (t) s.push(["Telefon", showPhone(t)]); }
    if (v.userId && can(u, "workorders.viewAll")) s.push(["Bugünkü servisi", say(await db.workOrder.count({ where: { technicianId: v.userId, status: { in: OPEN }, scheduledAt: { gte: t0, lt: addDays(t0, 1) } } }), "adet")]);
    return { metin: v.ad, satirlar: s, ...(hr && v.employeeId ? { link: `/personel/${v.employeeId}`, linkAd: "Personel kartı" } : {}) };
  },
  // ---- Yer, hesap, depo, proje, servis no ----
  async yer_servis(v, { d, p }) {
    const l = await db.workOrder.findMany({ where: { status: { in: OPEN }, address: yerWhere(v), ...(p ? { scheduledAt: aralik(p) } : {}) }, orderBy: [{ scheduledAt: { sort: "asc", nulls: "last" } }], select: WSEC });
    return { metin: `${v.ad}: ${don(d)}${say(l.length, "açık servis")}`, satirlar: ilk(l.map((w) => [`${w.scheduledAt ? `${tarih(w.scheduledAt)} ` : ""}${w.customer.name}`, w.technician?.name ?? "Atanmamış"])), link: "/is-emirleri/tum", linkAd: "Servisler" };
  },
  async yer_musteri(v) {
    const where: Prisma.CustomerWhereInput = { deletedAt: null, isCustomer: true, addresses: { some: { deletedAt: null, ...yerWhere(v) } } };
    const [k, l] = await Promise.all([db.customer.count({ where }), db.customer.findMany({ where, orderBy: { name: "asc" }, take: 8, select: { name: true, phone: true } })]);
    return { metin: `${v.ad}: ${say(k, "müşteri")}`, satirlar: [...l.map((c): [string, string] => [c.name, c.phone ? showPhone(c.phone) : "—"]), ...(k > l.length ? [["…", `ve ${k - l.length} müşteri daha`] as [string, string]] : [])], link: "/musteriler/sorgula", linkAd: "Müşteriler" };
  },
  async hesap_bakiye(v, { u }) {
    const { boxBal, bankBal } = await allBalances(), id = v.id.slice(2), kasa = v.id.startsWith("k-");
    return { metin: `${v.ad}: ${tl(kasa ? boxBal(id) : bankBal(id))}`, ...(kasa ? { link: `/finans/kasalar/${id}`, linkAd: "Kasa hareketleri" } : can(u, "settings.bankPos") ? { link: `/finans/bankalar/${id}`, linkAd: "Banka hareketleri" } : {}) };
  },
  async depo_stok(v) {
    const l = await db.stockLevel.findMany({ where: { warehouseId: v.id, NOT: { quantity: 0 }, product: { deletedAt: null } }, orderBy: { quantity: "desc" }, select: { quantity: true, product: { select: { name: true } } } });
    return { metin: `${v.ad}: ${say(l.length, "çeşit")}, ${qty(l.reduce((s, x) => s + n(x.quantity), 0))} adet`, satirlar: ilk(l.map((x) => [x.product.name, qty(x.quantity)])), link: `/stok?depo=${v.id}`, linkAd: "Stok durumu" };
  },
  async proje_durum(v, { u }) {
    const r = await db.project.findUniqueOrThrow({ where: { id: v.id }, include: { items: true, collections: true } });
    const [t] = await projeToplam([r]);
    return { metin: `${v.ad}: ${PROJECT_STATUS[r.status].toLocaleLowerCase("tr-TR")}${seesMoney(u) ? `, kârı ${tl(t.profit)}` : ""}`, satirlar: seesMoney(u) ? [["Gelir", tl(t.income)], ["Gider", tl(t.cost)], ["Tahsil edilen", tl(t.collected)], ["Kalan", tl(t.rest)]] : [], link: `/projeler/${v.id}`, linkAd: "Projeyi aç" };
  },
  async servis_durum(v, { u }) {
    const w = await db.workOrder.findFirstOrThrow({ where: { AND: [{ id: v.id }, visibleWhere(u)] }, select: { ...WSEC, orderNo: true, totalAmount: true } });
    return { metin: `Servis #${w.orderNo}: ${WO_STATUS[w.status]}`, satirlar: [["Müşteri", w.customer.name], ["Hizmet", w.service.name], ["Teknisyen", w.technician?.name ?? "Atanmamış"], [w.doneAt ? "Bitiş" : "Planlanan", w.doneAt ? tarih(w.doneAt) : `${tarih(w.scheduledAt)}${w.appointmentAt ? ` ${hhmm(w.appointmentAt)}` : ""}`], ...(seesMoney(u) ? [["Tutar", tl(w.totalAmount)] as [string, string]] : [])], link: `/is-emirleri/${w.id}`, linkAd: "Servisi aç" };
  },
};
ISIMLI_HESAP.servis_kart = ISIMLI_HESAP.servis_durum;

function yerWhere(v: Varlik): Prisma.CustomerAddressWhereInput {
  if (v.id.startsWith("il-")) return { city: v.id.slice(3) };
  const [city, district] = v.id.slice(5).split("|");
  return { city, district };
}

/** Birden çok ürün tutunca hepsinin tek satırlık özeti ("membran" → bütün membranlar) */
export const COKLU_HESAP: Record<string, (l: Varlik[], c: ICtx) => Promise<Satirlar>> = {
  async urun_stok(l, { depo }) {
    const ids = l.map((v) => v.id), [{ lv }, b] = await Promise.all([depoSatir(ids), birimler(ids)]);
    const t = new Map<string, number>();
    for (const x of lv) if (!depo || x.warehouseId === depo.id) t.set(x.productId, (t.get(x.productId) ?? 0) + n(x.quantity));
    return l.map((v) => [v.ad, `${qty(t.get(v.id) ?? 0)} ${b.get(v.id)}`]);
  },
  async urun_fiyat(l) {
    const p = new Map((await db.product.findMany({ where: { id: { in: l.map((v) => v.id) } }, select: { id: true, salePrice: true, pricesIncludeVat: true, vatRate: true } })).map((x) => [x.id, x]));
    return l.map((v) => { const x = p.get(v.id); return [v.ad, x?.salePrice == null ? "Yazılmamış" : `${tl(x.salePrice)}${x.pricesIncludeVat ? "" : " + KDV"}`]; });
  },
  async urun_satis(l, { p }) {
    const s = new Map(byProduct(await salesLines({ from: p!.from, to: p!.to })).map((x) => [x.key, x])), b = await birimler(l.map((v) => v.id));
    return l.map((v) => [v.ad, `${qty(s.get(`P:${v.id}`)?.qty ?? 0)} ${b.get(v.id)}`]);
  },
};
