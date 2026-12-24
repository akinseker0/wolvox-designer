import { notFound, redirect } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";

// [MÜŞTERİ 2026-12-24] Ayrı POS tanımı kalktı: eski bağlantılar bankanın kartına gider.
export default async function PosDuzenle({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("settings.bankPos");
  const p = await db.posDevice.findUnique({ where: { id: (await params).id }, select: { bankAccountId: true } });
  if (!p) notFound();
  redirect(`/ayarlar/odeme/banka/${p.bankAccountId}`);
}
