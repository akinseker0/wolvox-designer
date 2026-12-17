import { redirect } from "next/navigation";

// Ayrı "Saha" ekranı kaldırıldı (2026-12-17): internetsiz çalışma artık normal ekranlarda (app/(app)/cevrimdisi).
// Eski bağlantı ve bildirimler ana sayfaya (teknisyende atanan işler) gider.
export default function Saha() {
  redirect("/");
}
