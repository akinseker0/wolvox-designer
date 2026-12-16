import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { FEATURES } from "@/lib/features";

export async function GET() {
  await requirePerm("workorders.create");
  // Partner modülü kapalıyken firma sütunu yok
  const head = ["Adı Soyadı", "Telefon", "il", "İlçe", "Adres", "Hizmet", "Planlanan tarih", "Açıklama", ...(FEATURES.partner ? ["Firma (partner, boşsa kendi müşterimiz)"] : [])];
  const row = ["Örnek Kişi", "0500 000 00 00", "İstanbul", "Kadıköy", "Örnek Mah. No:1", "Filtre değişimi", "15.01.2027", "Sabah gelin", ...(FEATURES.partner ? [""] : [])];
  return sheetResponse("ornek-is-emirleri.csv", head, [row]);
}
