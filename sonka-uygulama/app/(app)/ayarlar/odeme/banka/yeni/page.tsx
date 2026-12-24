import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-24] eski adres: Muhasebe > Bankalar
export default function EskiYeniBanka() {
  redirect("/finans/bankalar/yeni");
}
