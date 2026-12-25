// [MÜŞTERİ 2026-12-25] Servis değerlendirmesi: servis bitince müşteriye giden, giriş gerektirmeyen bağlantı.
// Bağlantıdaki anahtar tahmin edilemez (24 bayt rastgele); sayfa yalnız firma adı, hizmet ve tarihi gösterir.
import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";

/** Servisin değerlendirme kaydı; yoksa oluşturur (yalnız biten servislerde çağrılır). */
export async function ratingFor(workOrderId: string) {
  const r = await db.serviceRating.findUnique({ where: { workOrderId } });
  if (r) return r;
  try {
    return await db.serviceRating.create({ data: { workOrderId, token: randomBytes(24).toString("base64url") } });
  } catch {
    return db.serviceRating.findUniqueOrThrow({ where: { workOrderId } }); // aynı anda iki istek
  }
}

/** APP_URL tanımlıysa tam bağlantı (SMS için); değilse boş. */
export function ratingUrlEnv(token: string): string {
  const u = (process.env.APP_URL ?? "").trim().replace(/\/$/, "");
  return u ? `${u}/degerlendirme/${token}` : "";
}

export const isDone = (status: string) => status === "DONE" || status === "COMPLETED";
