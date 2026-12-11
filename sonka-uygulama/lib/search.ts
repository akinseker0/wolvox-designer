// Genel arama (00-genel.md "Genel arama"): müşteri + iş emri + sayfalar. /ara sayfası ve Ctrl K penceresi ortak kullanır.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { phoneQuery } from "./format";
import { MENU } from "./menu";

/** Sayfa ve işlem anahtar kelimeleri ("teklif", "kasa", "şifre" …) */
const KEYWORDS: Record<string, string[]> = {
  "/ayarlar/profil": ["şifre", "profil", "parola", "bildirim"],
  "/finans/kasalar": ["kasa", "nakit"],
  "/finans/alacaklar": ["alacak", "borç", "tahsilat"],
  "/teklifler": ["teklif", "pdf"],
  "/fatura/kesilecek": ["fatura", "e-fatura", "e-arşiv"],
  "/stok": ["stok", "depo", "envanter"],
  "/finans/hakedisler": ["hakediş", "prim", "maaş"],
  "/santral/sms": ["sms", "mesaj"],
  "/periyodik-bakim": ["bakım", "hatırlatma", "filtre"],
  "/urunler/doviz-kuru": ["dolar", "kur", "döviz", "usd"],
  "/ayarlar/kullanicilar": ["kullanıcı", "personel", "teknisyen"],
};

export type PageHit = { label: string; href: string; group: string };

/** Kullanıcının yetkili olduğu sayfalar (menü + alt menüler) */
export function allowedPages(u: CurrentUser): PageHit[] {
  const out: PageHit[] = [];
  for (const m of MENU) {
    if (m.perms.length && !can(u, ...m.perms)) continue;
    out.push({ label: m.label, href: m.href, group: m.label });
    for (const c of m.children ?? []) if (c.href !== m.href) out.push({ label: `${m.label} · ${c.label}`, href: c.href, group: m.label });
  }
  return out;
}

export function searchPages(u: CurrentUser, q: string): PageHit[] {
  const t = q.toLocaleLowerCase("tr");
  return allowedPages(u).filter((p) => p.label.toLocaleLowerCase("tr").includes(t) || (KEYWORDS[p.href] ?? []).some((k) => k.includes(t) || t.includes(k)));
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
