"use server";
// Telefon bildirimi aboneliği (Profil ayarları > Telefon bildirimleri)
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendPush, vapid, validEndpoint } from "@/lib/push";
import { allow } from "@/lib/rateLimit";

export async function pushPublicKey(): Promise<string> {
  await requireUser();
  return (await vapid()).publicKey;
}

export async function savePushSubscription(sub: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }, userAgent?: string): Promise<{ ok: boolean; error?: string }> {
  const me = await requireUser();
  const endpoint = String(sub?.endpoint ?? "");
  const p256dh = String(sub?.keys?.p256dh ?? ""), auth = String(sub?.keys?.auth ?? "");
  if (!validEndpoint(endpoint) || !/^[\w-]{20,200}$/.test(p256dh) || !/^[\w-]{8,100}$/.test(auth)) return { ok: false, error: "Bu tarayıcının bildirim aboneliği tanınmadı" };
  const count = await db.pushSubscription.count({ where: { userId: me.id, NOT: { endpoint } } });
  if (count >= 10) await db.pushSubscription.deleteMany({ where: { id: { in: (await db.pushSubscription.findMany({ where: { userId: me.id }, take: count - 9, select: { id: true } })).map((x) => x.id) } } });
  await db.pushSubscription.upsert({
    where: { endpoint },
    update: { userId: me.id, keys: { p256dh, auth }, userAgent: userAgent?.slice(0, 200) ?? null },
    create: { userId: me.id, endpoint, keys: { p256dh, auth }, userAgent: userAgent?.slice(0, 200) ?? null },
  });
  return { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<{ ok: boolean }> {
  const me = await requireUser();
  await db.pushSubscription.deleteMany({ where: { userId: me.id, endpoint: String(endpoint) } });
  return { ok: true };
}

export async function testPush(): Promise<{ ok: boolean; error?: string }> {
  const me = await requireUser();
  const bucket = `push:test:${me.id}`;
  if (!(await allow(bucket, 5, 10 * 60_000))) return { ok: false, error: "Çok sık denendi; birkaç dakika sonra tekrar deneyin" };
  const n = await sendPush(me.id, { title: "Deneme bildirimi", body: "Bildirimler bu cihazda çalışıyor.", url: "/ayarlar/profil" });
  return n ? { ok: true } : { ok: false, error: "Kayıtlı cihaz bulunamadı ya da bildirim servisi kabul etmedi" };
}
