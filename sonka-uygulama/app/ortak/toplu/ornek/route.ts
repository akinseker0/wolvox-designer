import { requirePartner } from "@/lib/partnerPortal";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePartner();
  return sheetResponse("ornek-toplu-is.csv", ["Ad soyad", "Telefon", "İl", "İlçe", "Adres", "Hizmet", "Tarih", "Açıklama"], [["Örnek Müşteri", "", "İstanbul", "Kadıköy", "", "Filtre değişimi", "15.12.2026", ""]]);
}
