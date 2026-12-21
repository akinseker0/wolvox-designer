import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("customers.edit");
  return sheetResponse("ornek-musteri-listesi.csv", ["Firma", "Adı Soyadı", "İletişim", "İletişim 2.", "Adres", "İlçe", "il", "Açıklama", "Grup", "Özel kod 1", "Özel kod 2", "Özel kod 3"], [
    ["", "Örnek Kişi", "0500 000 00 00", "", "Örnek Mah. Örnek Sok. No:1", "Kadıköy", "İstanbul", "Montaj istiyor", "Ev", "", "", ""],
  ]);
}
