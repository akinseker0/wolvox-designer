import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-24] Banka hesapları Muhasebe > Bankalar'a, kasa ve masraf merkezi tanımları Kasalar sayfasına taşındı.
export default function EskiBankaSayfasi() {
  redirect("/finans/bankalar");
}
