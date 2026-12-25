import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-25] Görevler ve hatırlatmalar yalnız Takvim'de: eski görev listesi adresi takvime gider.
// Görevin kendi sayfası (/gorevler/[id]: görüşme kaydı, erteleme, bitirme) duruyor.
export default function Gorevler() { redirect("/takvim"); }
