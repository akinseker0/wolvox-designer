import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-18] Roller ve yetkiler Personel > Yetkiler'e taşındı; eski adres oraya gider.
export default function EskiRoller() {
  redirect("/personel/yetkiler");
}
