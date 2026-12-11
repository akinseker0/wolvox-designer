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

export async function clientIp(): Promise<string> {
  try {
    const h = await headers();
    return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "?";
  } catch { return "?"; }
}
