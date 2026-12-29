// Genel arama (00-genel.md "Genel arama"): müşteri + servis + sayfalar. /ara sayfası ve Ctrl K penceresi ortak kullanır.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { phoneQuery } from "./format";
import { menuFor } from "./menu";

/** Sayfa ve işlem anahtar kelimeleri ("teklif", "kasa", "şifre" …) */
const KEYWORDS: Record<string, string[]> = {
  "/ayarlar/profil": ["şifre", "profil", "parola", "bildirim"],
  "/finans/kasalar": ["kasa", "nakit"],
  "/finans/alacaklar": ["alacak", "borç", "tahsilat"],
  "/teklifler": ["teklif", "pdf"],
  "/finans/bekleyenler": ["fatura", "e-fatura", "e-arşiv", "bekleyen", "tahsilat", "fatura kes"],
  "/stok": ["stok", "depo", "envanter"],
  "/finans/hakedisler": ["hakediş", "prim", "maaş"],
  "/santral/sms": ["sms", "mesaj"],
  "/periyodik-bakim": ["bakım", "hatırlatma", "filtre"],
  "/urunler/doviz-kuru": ["dolar", "kur", "döviz", "usd"],
  "/ayarlar/kullanicilar": ["kullanıcı", "personel", "teknisyen"],
  "/ayarlar/kilavuz": ["kılavuz", "yardım", "nasıl"],
};

export type PageHit = { label: string; href: string; group: string };

/** Kullanıcının yetkili olduğu sayfalar (menü + alt menüler) */
export function allowedPages(u: CurrentUser): PageHit[] {
  const out: PageHit[] = [{ label: "Profilim", href: "/ayarlar/profil", group: "Profil" }, { label: "Kılavuz", href: "/ayarlar/kilavuz", group: "Kılavuz" }];
  for (const m of menuFor((p) => can(u, ...p))) {
    out.push({ label: m.label, href: m.href, group: m.label });
    for (const c of m.children ?? []) if (c.href !== m.href && c.href !== "/ayarlar/profil") out.push({ label: `${m.label} · ${c.label}`, href: c.href, group: m.label });
  }
  return out.filter((p, i) => out.findIndex((x) => x.href === p.href) === i);
}

export function searchPages(u: CurrentUser, q: string): PageHit[] {
  // Türkçe harfler katlanır: "sifre" de "şifre"yi bulur
  const fold = (v: string) => v.toLocaleLowerCase("tr").replace(/ş/g, "s").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
  const t = fold(q);
  return allowedPages(u).filter((p) => fold(p.label).includes(t) || (KEYWORDS[p.href] ?? []).some((k) => fold(k).includes(t) || t.includes(fold(k))));
}

/** Türkçe harfsiz arama (2026-12-29 ekran incelemesi madde 4: "ayse" "Ayşe"yi bulmuyordu). Veritabanı düzeni
 *  utf8mb4_turkish_ci'de ş ≠ s, ğ ≠ g …; burada yalnız bu sorguda utf8mb4_general_ci ile karşılaştırılır: büyük / küçük harf ve
 *  ı / i / İ, ş / s, ğ / g, ü / u, ö / o, ç / c aynı sayılır. Sözün kaç harf içerdiğinden bağımsız tek sorgu; tablo zaten
 *  '%söz%' ile tarandığı için (dizin kullanılamaz) 10 bin müşteride de birkaç milisaniye. Ada göre sıralı ilk LIMIT kayıt döner;
 *  ekranda ada göre ilk 12 gösterildiğinden bunlar her zaman içindedir. byName: adda eşleşti (servis araması yalnız buna bakar). */
async function foldedCustomers(q: string, limit = 1000): Promise<{ id: string; byName: boolean }[]> {
  const pat = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = await db.$queryRaw<{ id: string; byName: number | bigint | boolean }[]>`
    SELECT c.id, (c.name COLLATE utf8mb4_general_ci LIKE ${pat}) AS byName FROM \`Customer\` c
    WHERE c.deletedAt IS NULL AND (c.name COLLATE utf8mb4_general_ci LIKE ${pat} OR EXISTS (SELECT 1 FROM \`CustomerAddress\` a WHERE a.customerId = c.id
      AND (a.city COLLATE utf8mb4_general_ci LIKE ${pat} OR a.district COLLATE utf8mb4_general_ci LIKE ${pat})))
    ORDER BY c.name LIMIT ${limit}`;
  return rows.map((r) => ({ id: r.id, byName: Number(r.byName) === 1 }));
}

export async function searchAll(u: CurrentUser, raw: string, take = 12) {
  const q = raw.trim();
  if (q.length < 2) return { customers: [], workOrders: [], pages: [] };
  const ph = phoneQuery(q);
  const usePh = ph && ph.length >= 3;
  const asNum = /^\d+$/.test(q) && Number(q) < 2147483647 ? Number(q) : null;
  const ownOnly = !can(u, "workorders.viewAll");
  const canCust = can(u, "customers.view"), canWo = can(u, "workorders.viewAll", "workorders.own");
  const folded = canCust || canWo ? await foldedCustomers(q) : [];
  const custWhere: Prisma.CustomerWhereInput = {
    deletedAt: null,
    OR: [
      { id: { in: folded.map((x) => x.id) } }, // ad, il, ilçe (Türkçe harfsiz)
      ...(usePh ? [{ phone: { contains: ph } }, { phone2: { contains: ph } }] : []),
      ...(asNum ? [{ customerNo: asNum }] : []),
    ],
  };
  const [customers, workOrders] = await Promise.all([
    canCust ? db.customer.findMany({ where: custWhere, include: { addresses: { where: { isPrimary: true }, take: 1 } }, orderBy: { name: "asc" }, take }) : Promise.resolve([]),
    canWo
      ? db.workOrder.findMany({
          where: {
            ...(ownOnly ? { technicianId: u.id } : {}),
            OR: [
              ...(asNum ? [{ orderNo: asNum }] : []),
              { customer: { name: { contains: q } } }, // silinmiş müşterinin servisi de bulunur
              { customerId: { in: folded.filter((x) => x.byName).map((x) => x.id) } }, // müşteri adı (Türkçe harfsiz)
              ...(usePh ? [{ customer: { phone: { contains: ph } } }] : []),
            ],
          },
          include: { customer: true, service: true },
          orderBy: { createdAt: "desc" },
          take,
        })
      : Promise.resolve([]),
  ]);
  return { customers, workOrders, pages: searchPages(u, q) };
}
