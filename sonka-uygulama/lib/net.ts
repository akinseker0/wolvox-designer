// Dış servislere giden istekler için ortak yardımcı: zaman aşımı, yerel/özel ağ adreslerini engelleme,
// yanıt gövdesini hata mesajına koymama (şifre, numara, kod sızmasın).
import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export class NetError extends Error {}

function privateIp(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const m = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return m ? privateIp(m[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

/** Ayar ekranından girilen adresler yerel ağa istek attırmasın. Geliştirmede ALLOW_PRIVATE_INTEGRATION_HOSTS=1 ile açılır. */
export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try { u = new URL(raw); } catch { throw new NetError("Adres geçersiz"); }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new NetError("Adres http ya da https ile başlamalı");
  if (u.username || u.password) throw new NetError("Adreste kullanıcı adı/şifre olmamalı");
  if (process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS === "1") return u;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) throw new NetError("Yerel ağ adresine istek gönderilmez");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => { throw new NetError("Sunucu adı çözülemedi"); });
  if (addrs.some((a) => privateIp(a.address))) throw new NetError("Yerel ağ adresine istek gönderilmez");
  return u;
}

export type NetRes = { status: number; text: string; json: unknown };

/** İstek gönderir; yönlendirmeyi izlemez, 10 sn'de keser. */
export async function send(url: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<NetRes> {
  await assertPublicUrl(url);
  let res: Response;
  try {
    res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(init.timeoutMs ?? 10_000), cache: "no-store" });
  } catch (e) {
    throw new NetError((e as Error)?.name === "TimeoutError" ? "Sağlayıcı zamanında yanıt vermedi" : "Sağlayıcıya bağlanılamadı");
  }
  const text = (await res.text().catch(() => "")).slice(0, 200_000);
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* düz metin */ }
  return { status: res.status, text, json };
}

/** Geliştirmede sağlayıcı adreslerini sahte sunucuya yönlendirir (MOCK_INTEGRATION_URL); canlıda boş bırakılır. */
export function base(real: string): string {
  const m = process.env.MOCK_INTEGRATION_URL;
  if (!m) return real;
  const u = new URL(real);
  return m.replace(/\/$/, "") + "/" + u.hostname + u.pathname.replace(/\/$/, "");
}

/** İkili yanıt da okuyan istek (PDF, ZIP). send ile aynı korumalar; gövde 20 MB'ta kesilir. */
export async function sendBytes(url: string, init: { method: "GET" | "POST"; headers?: Record<string, string>; body?: string; timeoutMs?: number }): Promise<{ status: number; bytes: Buffer; text: string }> {
  await assertPublicUrl(url);
  let res: Response;
  try {
    res = await fetch(url, { method: init.method, headers: init.headers, body: init.body, redirect: "manual", signal: AbortSignal.timeout(init.timeoutMs ?? 30_000), cache: "no-store" });
  } catch (e) {
    throw new NetError((e as Error)?.name === "TimeoutError" ? "Sağlayıcı zamanında yanıt vermedi" : "Sağlayıcıya bağlanılamadı");
  }
  const bytes = Buffer.from(await res.arrayBuffer().catch(() => new ArrayBuffer(0))).subarray(0, 20_000_000);
  return { status: res.status, bytes, text: bytes.subarray(0, 2_000_000).toString("utf8") };
}
