import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { n } from "@/lib/format";
import { stockRefs } from "@/lib/stockView";

/** Stok durumu; aynı biçimde toplu girişe geri yüklenebilir (Stok adı; Miktar; Depo) */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "stock.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const refs = await stockRefs();
  const rows = await db.stockLevel.findMany({
    where: { NOT: { quantity: 0 }, product: { deletedAt: null }, ...(sp.get("depo") ? { warehouseId: sp.get("depo")! } : {}), ...(sp.get("eksi") ? { quantity: { lt: 0 } } : {}) },
    include: { product: { include: { category: true, unit: true } }, warehouse: true }, orderBy: { product: { name: "asc" } },
  });
  return sheetResponse("stok-durumu.csv", ["Stok adı", "Miktar", "Depo", "Açıklama", "Satış fiyatı", "Stok kodu", "Barkod", "Grup", "Birim", "Sahibi"],
    rows.map((l) => [l.product.name, n(l.quantity), l.warehouse.name, "", l.product.salePrice != null ? n(l.product.salePrice) : "", l.product.code, l.product.barcode, l.product.category?.name, l.product.unit?.name, refs.ownerName(l.owner, l.ownerPartnerId)]));
}
