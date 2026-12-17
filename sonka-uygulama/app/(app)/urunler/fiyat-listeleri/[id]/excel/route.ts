import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { priceListRows } from "@/lib/priceListExport";

// [MÜŞTERİ REVİZE 2026-12-17] Fiyat listesini Excel'e aktar
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getUser();
  if (!u || !can(u, "pricelists.manage", "catalog.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const d = await priceListRows((await params).id);
  if (!d) return NextResponse.json({ error: "Liste bulunamadı" }, { status: 404 });
  const kdv = d.l.pricesIncludeVat ? "KDV dahil" : "KDV hariç";
  return sheetResponse(`fiyat-listesi-${d.l.name}`, ["Ürün kodu", "Barkod", "Ürün", "Birim", "KDV %", `Liste fiyatı (${d.cur}, ${kdv})`, "İskonto %", `Net fiyat (${d.cur})`],
    d.rows.map((r) => [r.code, r.barcode, r.name, r.unit, r.vat, r.price, r.disc || null, r.net]));
}
