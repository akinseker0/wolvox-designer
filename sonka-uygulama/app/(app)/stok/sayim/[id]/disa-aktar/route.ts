import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";

/** Sayım listesi: yer, kod, ürün, sistem, sayılan, fark, birim maliyet, fark tutarı */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("stock.manage");
  const { id } = await params;
  const c = await db.stockCount.findUnique({ where: { id }, include: { warehouse: true, lines: true } });
  if (!c) return new Response("Bulunamadı", { status: 404 });
  const prods = await db.product.findMany({ where: { id: { in: c.lines.map((l) => l.productId) } }, select: { id: true, name: true, code: true, barcode: true, locations: { where: { warehouseId: c.warehouseId } } } });
  const pm = new Map(prods.map((p) => [p.id, p]));
  const rows = c.lines.map((l) => {
    const p = pm.get(l.productId); const loc = p?.locations[0];
    const sys = n(l.systemQty), cnt = l.countedQty == null ? null : n(l.countedQty), cost = l.unitCost == null ? null : n(l.unitCost);
    const diff = cnt == null ? null : Math.round((cnt - sys) * 1000) / 1000;
    return [loc ? [loc.aisle, loc.rack, loc.bin].filter(Boolean).join("-") : "", p?.code ?? "", p?.barcode ?? "", p?.name ?? "", sys, cnt, diff, cost, diff != null && cost != null ? Math.round(diff * cost * 100) / 100 : null];
  });
  return sheetResponse(`sayim-${c.no ?? c.id}.xlsx`, ["Yer", "Kod", "Barkod", "Ürün", "Sistem", "Sayılan", "Fark", "Birim maliyet", "Fark tutarı"], rows);
}
