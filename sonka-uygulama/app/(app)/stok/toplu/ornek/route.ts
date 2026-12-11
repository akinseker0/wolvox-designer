import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("stock.manage");
  return sheetResponse("ornek-stok-girisi.csv", ["Stok adı", "Miktar", "Depo", "Açıklama", "Satış fiyatı"], [["Örnek filtre seti", "10", "Merkez Depo", "Ekim alımı", ""]]);
}
