import { redirect } from "next/navigation";

// [MÜŞTERİ 2026-12-24] eski adres: Muhasebe > Bankalar
export default async function EskiBankaDuzenle({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/finans/bankalar/${encodeURIComponent((await params).id)}`);
}
