"use server";
// [MÜŞTERİ 2026-12-25] Müşterinin servis değerlendirmesi (oturum gerekmez; bağlantıdaki anahtar yeterli). Bir kez yapılır.
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function submitRating(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  if (!/^[\w-]{20,64}$/.test(token)) redirect("/degerlendirme/yok");
  const stars = Number(fd.get("stars"));
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 1000);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) redirect(`/degerlendirme/${token}?hata=1`);
  // yalnız biten, iptal edilmemiş servis ve henüz değerlendirilmemiş bağlantı
  await db.serviceRating.updateMany({
    where: { token, stars: null, workOrder: { status: { in: ["DONE", "COMPLETED"] } } },
    data: { stars, comment: comment || null, ratedAt: new Date() },
  });
  redirect(`/degerlendirme/${token}`);
}
