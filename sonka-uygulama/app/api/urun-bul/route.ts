// [MÜŞTERİ 2026-12-24] "Ürün bul" penceresi (Wolvox stok bul): arama yazmadan da açılan sayfalı, sıralanır ürün listesi.
// Belgeye ürün ekleyebilen herkes açar. Alış fiyatı yalnız alış ekranında (alis=1) ve alış ya da katalog yetkisi olana döner.
import type { Prisma } from "@prisma/client";
import { getUser, can, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { PICK_PERMS } from "@/lib/pick-perms";

export const dynamic = "force-dynamic";
const PAGE = 50;
const SORT: Record<string, (d: "asc" | "desc") => Prisma.ProductOrderByWithRelationInput[]> = {
  kod: (d) => [{ code: d }, { name: "asc" }], barkod: (d) => [{ barcode: d }, { name: "asc" }], ad: (d) => [{ name: d }],
  fiyat: (d) => [{ salePrice: d }, { name: "asc" }], alis: (d) => [{ purchasePrice: d }, { name: "asc" }],
};

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ error: "Oturum yok" }, { status: 401 });
  if (!PICK_PERMS.product.some((p) => can(u, p))) return Response.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const g = (k: string) => (sp.get(k) ?? "").trim().slice(0, 80);
  const q = g("q"), grup = g("grup");
  const dir: "asc" | "desc" = g("yon") === "desc" ? "desc" : "asc";
  let sort = g("sira") || "ad";
  const page = Math.max(1, Math.min(10000, Number(g("sayfa")) || 1));
  const showBuy = g("alis") === "1" && can(u, "purchase.manage", "catalog.manage");
  const money = seesMoney(u); // [MÜŞTERİ 2026-12-25] teknisyen fiyat görmez
  if ((sort === "alis" && !showBuy) || (sort === "fiyat" && !money)) sort = "ad";
  const levels = await db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA" }, _sum: { quantity: true } });
  const qty = new Map(levels.map((s) => [s.productId, n(s._sum.quantity)]));
  const and: Prisma.ProductWhereInput[] = [{ deletedAt: null }];
  if (q) and.push({ OR: [{ name: { contains: q } }, { code: { contains: q } }, { barcode: { contains: q } }, { model: { contains: q } }] });
  if (grup) and.push({ OR: [{ categoryId: grup }, { category: { parentId: grup } }] });
  if (g("stokta") === "1") and.push({ id: { in: [...qty].filter(([, v]) => v > 0).map(([k]) => k) } });
  const where: Prisma.ProductWhereInput = { AND: and };
  const total = await db.product.count({ where });
  let ids: string[] | null = null;
  if (sort === "stok" || sort === "grup") {
    const all = await db.product.findMany({ where, select: { id: true, name: true, category: { select: { name: true } }, brand: { select: { name: true } } } });
    const key = (p: (typeof all)[number]) => sort === "stok" ? qty.get(p.id) ?? 0 : [p.brand?.name, p.category?.name].filter(Boolean).join(" ");
    all.sort((a, b) => { const x = key(a), y = key(b); const r = typeof x === "number" ? x - (y as number) : String(x).localeCompare(String(y), "tr") || a.name.localeCompare(b.name, "tr"); return dir === "asc" ? r : -r; });
    ids = all.slice((page - 1) * PAGE, page * PAGE).map((p) => p.id);
  }
  const rows = await db.product.findMany({
    where: ids ? { id: { in: ids } } : where,
    ...(ids ? {} : { orderBy: (SORT[sort] ?? SORT.ad)(dir), skip: (page - 1) * PAGE, take: PAGE }),
    select: { id: true, code: true, barcode: true, name: true, salePrice: true, purchasePrice: true, pricesIncludeVat: true, category: { select: { name: true } }, brand: { select: { name: true } }, unit: { select: { name: true } } },
  });
  if (ids) rows.sort((a, b) => ids!.indexOf(a.id) - ids!.indexOf(b.id));
  const groups = page === 1 && g("ilk") === "1" ? await db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : undefined;
  return Response.json({
    total, page, pages: Math.max(1, Math.ceil(total / PAGE)), showBuy, showPrice: money, groups,
    rows: rows.map((p) => ({
      id: p.id, code: p.code ?? "", barcode: p.barcode ?? "", name: p.name, group: [p.brand?.name, p.category?.name].filter(Boolean).join(" · "),
      qty: qty.get(p.id) ?? 0, unit: p.unit?.name ?? "", price: money && p.salePrice != null ? n(p.salePrice) : null, vatIncl: p.pricesIncludeVat,
      buy: showBuy && p.purchasePrice != null ? n(p.purchasePrice) : undefined,
    })),
  });
}
