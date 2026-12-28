import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { FEATURES } from "@/lib/features";
import { n } from "@/lib/format";
import { stockRefs } from "@/lib/stockView";

/** Stok durumu; aynı biçimde toplu girişe geri yüklenebilir (Ürün adı; Miktar; Depo) */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "stock.export") || !can(u, "stock.viewAll", "stock.manage", "stock.ownVan")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  // Kişiye ait depo yok: stok görebilen herkes tüm depoları aktarır (sayfadaki gibi)
  const own = {};
  const sp = new URL(req.url).searchParams;
  const refs = await stockRefs();
  const rows = await db.stockLevel.findMany({
    where: { ...own, NOT: { quantity: 0 }, product: { deletedAt: null, ...(sp.get("q")?.trim() ? { OR: [{ name: { contains: sp.get("q")!.trim() } }, { code: { contains: sp.get("q")!.trim() } }, { barcode: { contains: sp.get("q")!.trim() } }] } : {}) }, /* [DENETİM] ekrandaki arama Excel'e de */ ...(sp.get("depo") ? { warehouseId: sp.get("depo")! } : {}), ...(sp.get("eksi") ? { quantity: { lt: 0 } } : {}) },
    include: { product: { include: { category: true, unit: true } }, warehouse: true }, orderBy: { product: { name: "asc" } },
  });
  return sheetResponse("stok-durumu.csv", ["Ürün adı", "Miktar", "Depo", "Açıklama", "Satış fiyatı", "Stok kodu", "Barkod", "Grup", "Birim", ...(FEATURES.partner ? ["Sahibi"] : [])],
    rows.map((l) => [l.product.name, n(l.quantity), l.warehouse.name, "", l.product.salePrice != null ? n(l.product.salePrice) : "", l.product.code, l.product.barcode, l.product.category?.name, l.product.unit?.name, ...(FEATURES.partner ? [refs.ownerName(l.owner, l.ownerPartnerId)] : [])]));
}
