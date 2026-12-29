import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-29] İsimle sorulan sorularda kaydı bulur: cari, ürün, personel, il / ilçe, kasa / banka, depo, proje, servis no.
// Her soruda veritabanından okunur, hiçbir isim saklanmaz: yeni kaydedilen cari hemen sorulabilir. Binlerce kayıtta da hızlı olsun diye önce
// sözcüklerin ilk üç harfiyle (Türkçe harfsiz) süzülür, yalnız o adaylar karşılaştırılır; bulunamazsa yazım hatası için ilk harfle bir kez daha.
// Kapsam: müşterilerin hepsini göremeyen kişi (teknisyen) yalnız kendi açık servislerinin müşterilerinde arar; bulunamayan ile
// göremeyeceği kayıt aynı cevabı alır.
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { can, type CurrentUser } from "@/lib/auth";
import { fullName } from "@/lib/hr";
import { visibleWhere } from "@/lib/wo";
import { adEslestir, HITAP, type AdSonuc } from "./isim";
import type { Sozcuk } from "./cekirdek";

export type VarlikTur = "cari" | "urun" | "personel" | "yer" | "hesap" | "depo" | "proje" | "servis";
export type Varlik = { tur: VarlikTur; id: string; ad: string; ek?: string[]; /** Aynı adlıları ayırmak için: telefon, kod, ilçe */ alt?: string | null; userId?: string | null; employeeId?: string | null };
export const TUR_AD: Record<VarlikTur, string> = { cari: "cari", urun: "ürün", personel: "personel", yer: "il / ilçe", hesap: "kasa ya da banka", depo: "depo", proje: "proje", servis: "servis" };

const CI = Prisma.raw("COLLATE utf8mb4_general_ci");
const kac = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
/** Sözcüklerden herhangi birinin başını içeren kayıtlar için SQL koşulu */
function onSuz(alanlar: string[], bas: string[], kelimeBasi: boolean) {
  const kos = alanlar.flatMap((a) => bas.flatMap((b) => kelimeBasi
    ? [Prisma.sql`${Prisma.raw(a)} ${CI} LIKE ${`${kac(b)}%`}`, Prisma.sql`${Prisma.raw(a)} ${CI} LIKE ${`% ${kac(b)}%`}`]
    : [Prisma.sql`${Prisma.raw(a)} ${CI} LIKE ${`%${kac(b)}%`}`]));
  return Prisma.join(kos, " OR ");
}
type Satir = { id: string; ad: string; e1: string | null; e2: string | null; e3: string | null; e4: string | null; alt: string | null };

async function cariler(u: CurrentUser, bas: string[], kb: boolean): Promise<Varlik[]> {
  const kapsam = await cariKapsam(u);
  if (kapsam && !kapsam.length) return [];
  const r = await db.$queryRaw<Satir[]>`
    SELECT c.id, c.name AS ad, c.companyTitle AS e1, c.phone AS alt, NULL AS e2, NULL AS e3, NULL AS e4 FROM \`Customer\` c
    WHERE c.deletedAt IS NULL ${kapsam ? Prisma.sql`AND c.id IN (${Prisma.join(kapsam)})` : Prisma.empty} AND (${onSuz(["c.name", "c.companyTitle"], bas, kb)})`;
  return r.map((x) => ({ tur: "cari", id: x.id, ad: x.ad, ek: [x.e1].filter((v): v is string => !!v), alt: x.alt }));
}
/** null = bütün cariler; dizi = yalnız bunlar (kendi açık servislerinin müşterileri) */
async function cariKapsam(u: CurrentUser): Promise<string[] | null> {
  if (can(u, "customers.view", "cari.view")) return null;
  if (!can(u, "workorders.own", "workorders.viewAll")) return [];
  return (await db.workOrder.findMany({ where: visibleWhere(u), select: { customerId: true }, distinct: ["customerId"] })).map((w) => w.customerId);
}
async function urunler(bas: string[], kb: boolean): Promise<Varlik[]> {
  const r = await db.$queryRaw<Satir[]>`
    SELECT p.id, p.name AS ad, p.code AS e1, k.name AS e2, b.name AS e3, p.barcode AS e4, p.code AS alt FROM \`Product\` p
    LEFT JOIN \`Category\` k ON k.id = p.categoryId LEFT JOIN \`Brand\` b ON b.id = p.brandId
    WHERE p.deletedAt IS NULL AND (${onSuz(["p.name", "p.code", "k.name", "b.name", "p.barcode"], bas, kb)})`;
  return r.map((x) => ({ tur: "urun", id: x.id, ad: x.ad, ek: [x.e1, x.e2, x.e3, x.e4].filter((v): v is string => !!v), alt: x.alt }));
}
/** Personel az sayıda olduğu için hepsi okunur: personel kartı + programa giren kişiler (bağlıysa tek kayıt) */
async function personeller(): Promise<Varlik[]> {
  const [emp, usr] = await Promise.all([
    db.employee.findMany({ select: { id: true, firstName: true, lastName: true, title: true, userId: true, active: true, user: { select: { name: true } } } }),
    db.user.findMany({ where: { OR: [{ isActive: true }, { techWorkOrders: { some: {} } }] }, select: { id: true, name: true, role: { select: { name: true } } } }),
  ]);
  const bagli = new Set(emp.map((e) => e.userId).filter(Boolean));
  return [
    ...emp.map((e): Varlik => ({ tur: "personel", id: `e-${e.id}`, ad: fullName(e), ek: e.user && e.user.name !== fullName(e) ? [e.user.name] : [], alt: e.active ? e.title : "Ayrıldı", employeeId: e.id, userId: e.userId })),
    ...usr.filter((x) => !bagli.has(x.id)).map((x): Varlik => ({ tur: "personel", id: `u-${x.id}`, ad: x.name, alt: x.role.name, userId: x.id })),
  ];
}
async function yerler(): Promise<Varlik[]> {
  const g = await db.customerAddress.groupBy({ by: ["city", "district"], where: { deletedAt: null, customer: { deletedAt: null } } });
  const out = new Map<string, Varlik>();
  for (const x of g) {
    if (x.city) out.set(`il-${x.city}`, { tur: "yer", id: `il-${x.city}`, ad: x.city, alt: "il" });
    if (x.district) out.set(`ilce-${x.city}|${x.district}`, { tur: "yer", id: `ilce-${x.city}|${x.district}`, ad: x.district, alt: x.city });
  }
  return [...out.values()];
}
async function hesaplar(): Promise<Varlik[]> {
  const [k, b] = await Promise.all([
    db.cashbox.findMany({ where: { active: true }, select: { id: true, name: true } }),
    db.bankAccount.findMany({ where: { closedAt: null, kind: { not: "KREDI_KARTI" } }, select: { id: true, name: true } }),
  ]);
  return [...k.map((x): Varlik => ({ tur: "hesap", id: `k-${x.id}`, ad: x.name, alt: "Kasa" })), ...b.map((x): Varlik => ({ tur: "hesap", id: `b-${x.id}`, ad: x.name, alt: "Banka" }))];
}
const depolar = async () => (await db.warehouse.findMany({ where: { isActive: true, type: { in: ["MERKEZ", "SUBE"] } }, select: { id: true, name: true } })).map((x): Varlik => ({ tur: "depo", id: x.id, ad: x.name }));
const projeler = async () => (await db.project.findMany({ select: { id: true, name: true, code: true, customer: { select: { name: true } } } })).map((x): Varlik => ({ tur: "proje", id: x.id, ad: x.name, ek: [x.code, x.customer.name].filter((v): v is string => !!v), alt: x.customer.name }));

/** Sorudaki servis numarası: 20260012, #20260012 */
const servisNo = (k: Sozcuk[]) => (k.length === 1 && /^20\d{6}$/.test(k[0].kok ?? k[0].t) ? Number(k[0].kok ?? k[0].t) : null);
/** Sorudaki telefon: 0532 123 45 67 */
const telefon = (k: Sozcuk[]) => { const s = k.map((x) => x.kok ?? x.t).join("").replace(/^\+?90(?=5)/, "").replace(/^0/, ""); return /^\d{7,10}$/.test(s) && k.every((x) => /^\d+$/.test(x.kok ?? x.t)) ? s : null; };

export type AramaSonuc = { tam: AdSonuc<Varlik>[]; kismi: AdSonuc<Varlik>[] };
const BOS: AramaSonuc = { tam: [], kismi: [] };

/** Kalan sözcüklerle bu türden kayıt arar. yan: konuya / döneme sayılmış ama isimde de olabilecek sözcükler. */
export async function varlikAra(u: CurrentUser, tur: VarlikTur, kalan: Sozcuk[], yan: Sozcuk[]): Promise<AramaSonuc> {
  if (!kalan.length) return BOS;
  if (tur === "servis") {
    const no = servisNo(kalan);
    const w = no ? await db.workOrder.findFirst({ where: { AND: [{ orderNo: no }, visibleWhere(u)] }, select: { id: true, orderNo: true } }) : null;
    return w ? { tam: [{ kayit: { tur, id: w.id, ad: `Servis #${w.orderNo}` }, tutan: 1, puan: 3, kesin: true, ozgu: true, tamAd: true, yan: 0 }], kismi: [] } : BOS;
  }
  if (tur === "cari") {
    const tel = telefon(kalan);
    if (tel) {
      const kapsam = await cariKapsam(u);
      const r = await db.customer.findMany({ where: { deletedAt: null, ...(kapsam ? { id: { in: kapsam } } : {}), OR: [{ phone: { contains: tel } }, { phone2: { contains: tel } }] }, select: { id: true, name: true, phone: true }, take: 7 });
      return { tam: r.map((x) => ({ kayit: { tur, id: x.id, ad: x.name, alt: x.phone }, tutan: 1, puan: 3, kesin: true, ozgu: true, tamAd: true, yan: 0 })), kismi: [] };
    }
  }
  if (tur !== "cari" && tur !== "urun") {
    const l = tur === "personel" ? await personeller() : tur === "yer" ? await yerler() : tur === "hesap" ? await hesaplar() : tur === "depo" ? await depolar() : await projeler();
    return adEslestir(kalan, l, yan);
  }
  const ara = kalan.filter((k) => !HITAP.has(k.t)), s = (ara.length ? ara : kalan).map((k) => k.kok ?? k.t);
  const oku = (bas: string[], kb: boolean) => (tur === "cari" ? cariler(u, bas, kb) : urunler(bas, kb));
  const r = adEslestir(kalan, await oku([...new Set(s.map((x) => x.slice(0, 3)))], false), yan);
  if (r.tam.length) return r;
  // yazım hatası ilk üç harfte olabilir ("mhemet"): aynı harfle başlayanlar
  const r2 = adEslestir(kalan, await oku([...new Set(s.filter((x) => /^[a-z]/.test(x)).map((x) => x[0]))].concat(s.filter((x) => /^\d/.test(x)).slice(0, 2)), true), yan);
  return r2.tam.length ? r2 : { tam: [], kismi: r.kismi };
}

/** Seçilen kaydı (düğmeyle gelen kimlik) kişinin görebildikleri içinde yeniden okur; göremiyorsa null */
export async function varlikOku(u: CurrentUser, tur: VarlikTur, id: string): Promise<Varlik | null> {
  switch (tur) {
    case "cari": {
      const kapsam = await cariKapsam(u);
      if (kapsam && !kapsam.includes(id)) return null;
      const c = await db.customer.findFirst({ where: { id, deletedAt: null }, select: { id: true, name: true, phone: true } });
      return c ? { tur, id: c.id, ad: c.name, alt: c.phone } : null;
    }
    case "urun": { const p = await db.product.findFirst({ where: { id, deletedAt: null }, select: { id: true, name: true, code: true } }); return p ? { tur, id: p.id, ad: p.name, alt: p.code } : null; }
    case "servis": { const w = await db.workOrder.findFirst({ where: { AND: [{ id }, visibleWhere(u)] }, select: { id: true, orderNo: true } }); return w ? { tur, id: w.id, ad: `Servis #${w.orderNo}` } : null; }
    default: {
      const l = tur === "personel" ? await personeller() : tur === "yer" ? await yerler() : tur === "hesap" ? await hesaplar() : tur === "depo" ? await depolar() : tur === "proje" ? await projeler() : [];
      return l.find((x) => x.id === id) ?? null;
    }
  }
}
