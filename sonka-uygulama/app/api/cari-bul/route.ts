// [MÜŞTERİ 2026-12-24] "Cari bul" penceresi (Wolvox Cari bul): arama yazmadan da açılan sayfalı, sıralanır cari listesi.
// Müşteri seçme kutusunu kullanabilen herkes açar (musteri-sec ile aynı yetkiler). Vergi no yalnız müşteri kartlarını
// görebilene (customers.view), bakiye yalnız cari hesapları görebilene (cari.view) döner.
import type { Prisma } from "@prisma/client";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone, showPhone } from "@/lib/format";
import { cariBalances, cariText } from "@/lib/cari-core";
import { PICK_PERMS } from "@/lib/pick-perms";

export const dynamic = "force-dynamic";
const PAGE = 50;
const SORT: Record<string, (d: "asc" | "desc") => Prisma.CustomerOrderByWithRelationInput[]> = {
  no: (d) => [{ customerNo: d }], ad: (d) => [{ name: d }], tel: (d) => [{ phone: d }, { name: "asc" }], vkn: (d) => [{ taxNumber: d }, { name: "asc" }],
};

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ error: "Oturum yok" }, { status: 401 });
  if (!PICK_PERMS.customer.some((p) => can(u, p))) return Response.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const g = (k: string) => (sp.get(k) ?? "").trim().slice(0, 80);
  const q = g("q"), il = g("il"), ilce = g("ilce"), tur = g("tur"), f = g("f");
  const dir: "asc" | "desc" = g("yon") === "desc" ? "desc" : "asc";
  const sort = g("sira") || "ad";
  const page = Math.max(1, Math.min(10000, Number(g("sayfa")) || 1));
  const showTax = can(u, "customers.view");
  const showBal = can(u, "cari.view");
  const digits = q.replace(/\D/g, "").replace(/^0/, "");
  const and: Prisma.CustomerWhereInput[] = [{ deletedAt: null }];
  if (q) and.push({ OR: [
    { name: { contains: q } }, { companyTitle: { contains: q } },
    ...(normPhone(q) && digits.length >= 3 ? [{ phone: { contains: digits } }, { phone2: { contains: digits } }] : []),
    ...(/^\d+$/.test(q) && Number(q) < 2147483647 ? [{ customerNo: Number(q) }] : []),
    ...(showTax && /^\d{3,}$/.test(q) ? [{ taxNumber: { contains: q } }, { nationalId: { contains: q } }] : []),
  ] });
  if (il || ilce) and.push({ addresses: { some: { isPrimary: true, deletedAt: null, ...(il ? { city: il } : {}), ...(ilce ? { district: ilce } : {}) } } });
  if (tur === "musteri") and.push({ isCustomer: true });
  if (tur === "tedarikci") and.push({ isSupplier: true });
  // sayfanın kendi süzgeci (CustomerPick'in where'i ile aynı): kendi = partner müşterisi olmayanlar
  if (f === "kendi") and.push({ partnerId: null });
  const where: Prisma.CustomerWhereInput = { AND: and };
  const bal = showBal ? await cariBalances(db) : null;
  const total = await db.customer.count({ where });
  let ids: string[] | null = null;
  // il / ilçe / bakiye sıralaması veritabanında yapılamıyor: süzülen kimlikler bellekte sıralanır
  if (sort === "il" || sort === "ilce" || (sort === "bakiye" && bal)) {
    const all = await db.customer.findMany({ where, select: { id: true, name: true, addresses: { where: { isPrimary: true }, take: 1, select: { city: true, district: true } } } });
    const key = (c: (typeof all)[number]) => sort === "bakiye" ? (bal!.get(c.id)?.balance ?? 0) : (sort === "il" ? c.addresses[0]?.city : c.addresses[0]?.district) ?? "";
    all.sort((a, b) => { const x = key(a), y = key(b); const r = typeof x === "number" ? x - (y as number) : String(x).localeCompare(String(y), "tr") || a.name.localeCompare(b.name, "tr"); return dir === "asc" ? r : -r; });
    ids = all.slice((page - 1) * PAGE, page * PAGE).map((c) => c.id);
  }
  const rows = await db.customer.findMany({
    where: ids ? { id: { in: ids } } : where,
    ...(ids ? {} : { orderBy: (SORT[sort] ?? SORT.ad)(dir), skip: (page - 1) * PAGE, take: PAGE }),
    select: { id: true, customerNo: true, name: true, phone: true, taxNumber: true, nationalId: true, isCustomer: true, isSupplier: true, addresses: { where: { isPrimary: true }, take: 1, select: { city: true, district: true } } },
  });
  if (ids) rows.sort((a, b) => ids!.indexOf(a.id) - ids!.indexOf(b.id));
  const places = page === 1 && g("ilk") === "1"
    ? await db.customerAddress.findMany({ where: { isPrimary: true, deletedAt: null, customer: { deletedAt: null } }, distinct: ["city", "district"], select: { city: true, district: true }, orderBy: [{ city: "asc" }, { district: "asc" }] })
    : undefined;
  return Response.json({
    total, page, pages: Math.max(1, Math.ceil(total / PAGE)), showTax, showBal, places,
    rows: rows.map((c) => {
      const a = c.addresses[0];
      const b = bal?.get(c.id)?.balance ?? 0;
      return {
        id: c.id, no: c.customerNo, name: c.name, phone: showPhone(c.phone), city: a?.city && a.city !== "—" ? a.city : "", district: a?.district && a.district !== "—" ? a.district : "",
        tax: showTax ? c.taxNumber ?? c.nationalId ?? "" : undefined, bal: showBal ? cariText(b) : undefined, kind: c.isSupplier ? (c.isCustomer ? "Müşteri, tedarikçi" : "Tedarikçi") : "Müşteri",
      };
    }),
  });
}
