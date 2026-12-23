import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

// [2026-12-23] Açılış stoğu için de: Stok kodu, Stok adı, Birim, Miktar, Maliyet, Satış fiyatı, KDV, Depo, Açıklama
export async function GET() {
  await requirePerm("stock.manage");
  return sheetResponse("ornek-stok-listesi.csv", ["Stok kodu", "Stok adı", "Birim", "Miktar", "Maliyet", "Satış fiyatı", "KDV oranı", "Depo", "Açıklama"], [
    ["FLT-001", "Örnek filtre seti", "Adet", "10", "200", "500", "20", "Merkez Depo", "Açılış"],
  ]);
}
