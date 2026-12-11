import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("workorders.create");
  return sheetResponse("ornek-is-emirleri.csv", ["Adı Soyadı", "Telefon", "il", "İlçe", "Adres", "Hizmet", "Planlanan tarih", "Açıklama", "Firma (partner, boşsa kendi müşterimiz)"], [
    ["Örnek Kişi", "0500 000 00 00", "İstanbul", "Kadıköy", "Örnek Mah. No:1", "Filtre değişimi", "15.01.2027", "Sabah gelin", ""],
  ]);
}
