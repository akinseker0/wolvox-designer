import { redirect } from "next/navigation";

/** Teknisyen performansı raporu müşteri isteğiyle kalktı (2026-12-17); eski bağlantı Kâr / Zarar sayfasına gider. Veri silinmedi. */
export default function TeknisyenPerformans() {
  redirect("/finans/kar");
}
