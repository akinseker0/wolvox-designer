// Potansiyel müşteriler (18-potansiyel-gorevler-profil.md)
import type { LeadStatus } from "@prisma/client";

export const LEAD_TABS: [string, string][] = [
  ["", "Aranacaklar"], ["NO_ANSWER", "Ulaşılamadı"], ["CALLBACK", "Tekrar aranacak"], ["NOT_INTERESTED", "İlgilenmiyor"],
  ["WRONG_NUMBER", "Yanlış numara"], ["APPOINTMENT", "Randevu verildi"], ["CUSTOMER", "Müşteri oldu"], ["TUMU", "Tümü"],
];
export const LEAD_STATUS: Record<LeadStatus, string> = {
  NEW: "Aranacak", NO_ANSWER: "Ulaşılamadı", CALLBACK: "Tekrar aranacak", NOT_INTERESTED: "İlgilenmiyor", WRONG_NUMBER: "Yanlış numara", APPOINTMENT: "Randevu verildi", CUSTOMER: "Müşteri oldu",
};
export const LEAD_RESULTS: [LeadStatus, string][] = [
  ["NO_ANSWER", "Ulaşılamadı"], ["CALLBACK", "Tekrar ara"], ["APPOINTMENT", "Randevu oluştur"], ["CUSTOMER", "Müşteri olarak kaydet"], ["NOT_INTERESTED", "İlgilenmiyor"], ["WRONG_NUMBER", "Yanlış numara"],
];
/** "Aranacaklar": yeni + ulaşılamayan (ertesi gün) + tekrar arama zamanı gelen */
export const PENDING: LeadStatus[] = ["NEW", "NO_ANSWER", "CALLBACK"];
