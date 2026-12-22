import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";

export async function GET() {
  await requirePerm("earnings.pay");
  return sheetResponse("ornek-hakedis.csv", ["Tarih", "Personel", "Tür", "Servis no", "Hizmet", "Tutar"], [["01.12.2026", "Ad Soyad", "Servis", "", "Yol ücreti", "150,00"]]);
}
