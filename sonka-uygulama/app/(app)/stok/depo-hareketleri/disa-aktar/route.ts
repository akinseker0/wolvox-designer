import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { dtText, n } from "@/lib/format";
import { moveKindLabel, moveSources } from "@/lib/stockView";
import { depoWhere, reportWarehouses } from "@/lib/depoReport";

/** Depo hareketleri Excel'i: seçilen deponun hareketleri, giren ve çıkan ayrı sütunda */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "stock.export") || !can(u, "stock.viewAll", "stock.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const whs = await reportWarehouses();
  const depo = whs.find((w) => w.id === sp.depo);
  if (!depo) return NextResponse.json({ error: "Depo seçin" }, { status: 400 });
  const rows = await db.stockMovement.findMany({ where: depoWhere({ ...sp, depo: depo.id }), orderBy: { createdAt: "desc" }, take: 20000, include: { product: { select: { name: true, code: true, unit: { select: { name: true } } } }, user: { select: { name: true } } } });
  const src = await moveSources(rows);
  return sheetResponse("depo-hareketleri.csv", ["Depo", "Tarih", "İşlem", "Belge", "Stok kodu", "Ürün adı", "Giren", "Çıkan", "Birim", "Açıklama", "Yapan"],
    rows.map((m) => { const q = Number(m.quantity); return [depo.name, dtText(m.createdAt), moveKindLabel(m), src(m)?.label ?? (m.manual ? "Elle" : ""), m.product.code, m.product.name, q > 0 ? n(q) : null, q < 0 ? n(-q) : null, m.product.unit?.name, m.note, m.user?.name]; }));
}
