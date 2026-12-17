import { redirect } from "next/navigation";

/** Eski "Fatura kesilecekler" sayfası Muhasebe > Bekleyenler'e taşındı (2026-12-17). */
export default function Kesilecek() {
  redirect("/finans/bekleyenler?sekme=fatura");
}
