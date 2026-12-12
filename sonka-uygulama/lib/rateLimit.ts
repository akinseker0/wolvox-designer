import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

/** Son `windowMs` içinde bu kovaya kaç kayıt düşmüş. */
export async function hits(bucket: string, windowMs: number) {
  return db.rateHit.count({ where: { bucket, at: { gte: new Date(Date.now() - windowMs) } } });
}

export async function record(bucket: string) {
  await db.rateHit.create({ data: { bucket } });
  if (Math.random() < 0.02) await db.rateHit.deleteMany({ where: { at: { lt: new Date(Date.now() - 86400_000) } } });
}

/** Sınır aşılmadıysa sayar ve true döner; aşıldıysa false. */
export async function allow(bucket: string, limit: number, windowMs: number) {
  if ((await hits(bucket, windowMs)) >= limit) return false;
  await record(bucket);
  return true;
}

/**
 * İsteği gönderenin IP'si (hız sınırları ve işlem geçmişi için).
 * X-Forwarded-For'un SOLDAKİ değerleri tarayıcının kendisi yazabilir; güvenilir olan, önümüzdeki vekil sunucuların
 * (cPanel/Apache, nginx, Cloudflare…) SONA eklediği değerlerdir. TRUSTED_PROXY_HOPS = önümüzdeki vekil sayısı (varsayılan 1).
 */
export function pickClientIp(xff: string | null, realIp: string | null, hops = trustedHops()): string {
  const list = (xff ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (list.length) return list[Math.max(0, list.length - hops)] ?? "?";
  return realIp?.trim() || "?";
}

function trustedHops(): number {
  const n = Number(process.env.TRUSTED_PROXY_HOPS || 1);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 1;
}

export async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    return pickClientIp(h.get("x-forwarded-for"), h.get("x-real-ip")).slice(0, 64);
  } catch { return "?"; }
}
