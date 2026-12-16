import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { FEATURES } from "@/lib/features";
import { dt, n } from "@/lib/format";
import { moveKindLabel, stockRefs } from "@/lib/stockView";
import { movementWhere } from "@/lib/stockQuery";

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "stock.export") || !can(u, "stock.viewAll", "stock.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const refs = await stockRefs();
  const rows = await db.stockMovement.findMany({ where: movementWhere(sp), orderBy: { createdAt: "desc" }, take: 20000, include: { product: true, warehouse: true, user: { select: { name: true } } } });
  return sheetResponse("stok-hareketleri.csv", ["Tarih", "İşlem", "Ürün", "Stok kodu", "Miktar", "Birim maliyet", "Tutar", "Depo", ...(FEATURES.partner ? ["Sahibi"] : []), "Açıklama", "Yapan"],
    rows.map((m) => [dt(m.createdAt), moveKindLabel(m), m.product.name, m.product.code, n(m.quantity), m.unitCost != null ? n(m.unitCost) : null, m.amount != null ? n(m.amount) : null, m.warehouse.name, ...(FEATURES.partner ? [refs.ownerName(m.owner, m.ownerPartnerId)] : []), m.note, m.user?.name]));
}
