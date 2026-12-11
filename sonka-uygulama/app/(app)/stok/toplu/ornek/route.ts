import { requirePerm } from "@/lib/auth";
import { csvResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("stock.manage");
  return csvResponse("ornek-stok-girisi.csv", ["Stok adı", "Miktar", "Depo", "Açıklama", "Satış fiyatı"], [["Örnek filtre seti", "10", "Merkez Depo", "Ekim alımı", ""]]);
}
