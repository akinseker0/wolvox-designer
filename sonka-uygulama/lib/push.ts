import "server-only";
import * as wpNs from "web-push";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";

// Telefon bildirimi (Web Push, VAPID). Anahtar çifti ilk kullanımda üretilip ayarlara yazılır (gizli anahtar şifreli).
// Ücretli servis ya da anahtar girmek gerekmez; tarayıcının kendi bildirim servisi kullanılır.

// CommonJS paket: Next ve tsx farklı sarmalıyor
const webpush = ((wpNs as unknown as { default?: typeof wpNs }).default ?? wpNs) as typeof wpNs;

const KEY = "push.vapid";
type Vapid = { publicKey: string; privateKey: string };

/** Abonelik adresi yalnızca bilinen tarayıcı bildirim servislerinden biri olabilir (sunucu başka yere istek atmasın). */
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "updates.push.services.mozilla.com", "push.services.mozilla.com", "web.push.apple.com", "notify.windows.com", "push.apple.com"];
export function validEndpoint(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.port && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch { return false; }
}

export async function vapid(): Promise<Vapid> {
  const row = await db.setting.findUnique({ where: { key: KEY } });
  if (row) { const v = row.value as Vapid; return { publicKey: v.publicKey, privateKey: decrypt(v.privateKey) }; }
  const k = webpush.generateVAPIDKeys();
  try {
    await db.setting.create({ data: { key: KEY, value: { publicKey: k.publicKey, privateKey: encrypt(k.privateKey) } } });
    return k;
  } catch {
    // Aynı anda başka bir süreç üretti; onunkini kullan
    const v = (await db.setting.findUniqueOrThrow({ where: { key: KEY } })).value as Vapid;
    return { publicKey: v.publicKey, privateKey: decrypt(v.privateKey) };
  }
}

export type PushMsg = { title: string; body: string; url?: string; tag?: string };

/** Kullanıcının tüm cihazlarına gönderir; süresi dolmuş abonelikleri siler. Gönderilen cihaz sayısını döner. */
export async function sendPush(userId: string, msg: PushMsg): Promise<number> {
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  if (!subs.length) return 0;
  const v = await vapid();
  const subject = process.env.APP_URL?.startsWith("https://") ? process.env.APP_URL : "mailto:bildirim@sonka.invalid";
  let ok = 0;
  for (const s of subs) {
    if (!validEndpoint(s.endpoint)) { await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {}); continue; }
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys as { p256dh: string; auth: string } }, JSON.stringify({ ...msg, tag: msg.tag ?? msg.url }), {
        vapidDetails: { subject, publicKey: v.publicKey, privateKey: v.privateKey }, TTL: 6 * 3600, timeout: 8000,
      });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
    }
  }
  return ok;
}

/** İş atandığında teknisyene bildirim (isteği bekletmez). Kendine atayana gönderilmez. */
export function notifyAssigned(technicianId: string | null | undefined, woIds: string[], byUserId: string) {
  if (!technicianId || technicianId === byUserId || !woIds.length) return;
  void (async () => {
    try {
      const wos = await db.workOrder.findMany({ where: { id: { in: woIds }, technicianId }, select: { id: true, orderNo: true, scheduledAt: true, customer: { select: { name: true } }, service: { select: { name: true } } } });
      if (!wos.length) return;
      const fmt = (d: Date | null) => d ? d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
      const msg: PushMsg = wos.length === 1
        ? { title: `Yeni servis: #${wos[0].orderNo}`, body: [wos[0].customer.name, wos[0].service?.name, fmt(wos[0].scheduledAt)].filter(Boolean).join(" · "), url: `/is-emirleri/${wos[0].id}` }
        : { title: `${wos.length} yeni servis atandı`, body: wos.slice(0, 4).map((w) => `#${w.orderNo} ${w.customer.name}`).join(", "), url: "/", tag: "yeni-isler" };
      await sendPush(technicianId, msg);
    } catch { /* bildirim gitmezse iş akışı etkilenmez */ }
  })();
}

/** Alacaklardan tahsilata gönderilen teknisyene bildirim */
export function notifyCollector(technicianId: string, woIds: string[], byUserId: string) {
  if (technicianId === byUserId || !woIds.length) return;
  void (async () => {
    try {
      const wos = await db.workOrder.findMany({ where: { id: { in: woIds }, collectorId: technicianId }, select: { orderNo: true, customer: { select: { name: true } } } });
      if (!wos.length) return;
      await sendPush(technicianId, { title: wos.length === 1 ? `Tahsilat: #${wos[0].orderNo}` : `${wos.length} serviste tahsilat`, body: wos.slice(0, 4).map((w) => `#${w.orderNo} ${w.customer.name}`).join(", "), url: "/", tag: "tahsilat" });
    } catch { /* bildirim gitmezse iş akışı etkilenmez */ }
  })();
}
