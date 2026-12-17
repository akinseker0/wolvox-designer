import { redirect } from "next/navigation";

/** Departmanlar müşteri isteğiyle kalktı (2026-12-17); eski bağlantı personel listesine gider. */
export default function Departmanlar() {
  redirect("/personel");
}
