import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-24] Ayrı POS tanımı kalktı: kartla ödeme bilgisi banka hesabının kartında (Muhasebe > Bankalar).
export default function YeniPos() {
  redirect("/finans/bankalar");
}
