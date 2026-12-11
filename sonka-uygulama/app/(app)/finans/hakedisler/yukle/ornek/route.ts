import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("earnings.pay");
  return sheetResponse("ornek-hakedis.csv", ["Tarih", "Personel", "Tür", "İş no", "Hizmet", "Tutar"], [["01.12.2026", "Ad Soyad", "İş emri", "", "Yol ücreti", "150,00"]]);
}
