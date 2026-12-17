// Genel arama (00-genel.md "Genel arama"): müşteri + iş emri + sayfalar. /ara sayfası ve Ctrl K penceresi ortak kullanır.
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

export async function searchAll(u: CurrentUser, raw: string, take = 12) {
  const q = raw.trim();
  if (q.length < 2) return { customers: [], workOrders: [], pages: [] };
  const ph = phoneQuery(q);
  const usePh = ph && ph.length >= 3;
  const asNum = /^\d+$/.test(q) && Number(q) < 2147483647 ? Number(q) : null;
  const ownOnly = !can(u, "workorders.viewAll");
  const custWhere: Prisma.CustomerWhereInput = {
    deletedAt: null,
    OR: [
      { name: { contains: q, mode: "insensitive" } },
      ...(usePh ? [{ phone: { contains: ph } }, { phone2: { contains: ph } }] : []),
      ...(asNum ? [{ customerNo: asNum }] : []),
      { addresses: { some: { OR: [{ district: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }] } } },
    ],
  };
  const [customers, workOrders] = await Promise.all([
    can(u, "customers.view") ? db.customer.findMany({ where: custWhere, include: { addresses: { where: { isPrimary: true }, take: 1 } }, orderBy: { name: "asc" }, take }) : Promise.resolve([]),
    can(u, "workorders.viewAll", "workorders.own")
      ? db.workOrder.findMany({
          where: {
            ...(ownOnly ? { technicianId: u.id } : {}),
            OR: [
              ...(asNum ? [{ orderNo: asNum }] : []),
              { customer: { name: { contains: q, mode: "insensitive" } } },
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
