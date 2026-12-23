import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

// [2026-12-23] Vergi bilgileri, cari türü ve açılış bakiyesi (B: cari bize borçlu, A: biz cariye borçluyuz) sütunlarıyla
export async function GET() {
  await requirePerm("customers.edit");
  return sheetResponse("ornek-cari-listesi.csv",
    ["Cari kodu", "Firma", "Adı Soyadı", "Telefon", "Telefon 2", "E-posta", "Vergi dairesi", "Vergi no", "TC kimlik no", "Adres", "İlçe", "İl", "Açıklama", "Grup", "Özel kod 1", "Özel kod 2", "Özel kod 3", "Cari türü", "Açılış bakiyesi", "B/A"], [
      ["120.001", "Örnek Ticaret Ltd. Şti.", "Ali Örnek", "0500 000 00 00", "", "ornek@ornek.com", "Kadıköy", "1234567890", "", "Örnek Mah. Örnek Sok. No:1", "Kadıköy", "İstanbul", "", "Bayi", "", "", "", "Müşteri", "1250,00", "B"],
      ["", "", "Ayşe Örnek", "0500 000 00 01", "", "", "", "", "", "Örnek Cad. No:5", "Üsküdar", "İstanbul", "Montaj istiyor", "Ev", "", "", "", "Müşteri", "", ""],
    ]);
}
