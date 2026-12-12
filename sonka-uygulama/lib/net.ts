// Dış servislere giden istekler için ortak yardımcı: zaman aşımı, yerel/özel ağ adreslerini engelleme,
// yanıt gövdesini hata mesajına koymama (şifre, numara, kod sızmasın).
import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export class NetError extends Error {}

/** IPv6 adresini 8 adet 16 bitlik parçaya açar (sonunda noktalı IPv4 olabilir); geçersizse null. */
function v6Words(ip: string): number[] | null {
  let v = ip.toLowerCase().split("%")[0];
  const m4 = v.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/);
  if (m4) {
    const o = m4[2].split(".").map(Number);
    if (o.some((x) => x > 255)) return null;
    v = `${m4[1]}${((o[0] << 8) | o[1]).toString(16)}:${((o[2] << 8) | o[3]).toString(16)}`;
  }
  const halves = v.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null;
  const words = [...head, ...Array(fill).fill("0"), ...tail].map((h) => parseInt(h, 16));
  return words.length === 8 && words.every((w) => Number.isInteger(w) && w >= 0 && w <= 0xffff) ? words : null;
}

function privateV4(ip: string): boolean {
  const o = ip.split(".").map(Number);
  if (o.length !== 4 || o.some((x) => !Number.isInteger(x) || x < 0 || x > 255)) return true;
  const [a, b, c] = o;
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b <= 127) // taşıyıcı NAT
    || (a === 169 && b === 254) // bağlantı yerel / bulut meta veri servisi
    || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
    || (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 198 && (b === 18 || b === 19)) // IETF, kıyaslama ağı
    || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
}

/** Yerel, özel, ayrılmış ya da içinde yerel IPv4 taşıyabilen adresler (IPv4-eşlemli, NAT64, 6to4, Teredo dahil). */
export function privateIp(ip: string): boolean {
  if (isIP(ip) === 4) return privateV4(ip);
  if (isIP(ip) !== 6) return true;
  const w = v6Words(ip);
  if (!w) return true;
  const v4 = (hi: number, lo: number) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  const zero = (n: number) => w.slice(0, n).every((x) => x === 0);
  if (zero(8)) return true; // ::
  if (zero(7) && w[7] === 1) return true; // ::1
  if (zero(5) && (w[5] === 0xffff || w[5] === 0)) return privateV4(v4(w[6], w[7])); // ::ffff:a.b.c.d, ::a.b.c.d
  if (w[0] === 0x64 && w[1] === 0xff9b) return privateV4(v4(w[6], w[7])); // NAT64
  if (w[0] === 0x2002) return privateV4(v4(w[1], w[2])); // 6to4
  if (w[0] === 0x2001 && w[1] === 0) return true; // Teredo
  if (w[0] === 0x2001 && w[1] === 0xdb8) return true; // belgeleme
  if (w[0] === 0x100 && w[1] === 0 && w[2] === 0 && w[3] === 0) return true; // 100::/64
  if ((w[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 benzersiz yerel
  if ((w[0] & 0xffc0) === 0xfe80 || (w[0] & 0xffc0) === 0xfec0) return true; // bağlantı / site yerel
  if ((w[0] & 0xff00) === 0xff00) return true; // çoklu yayın
  return false;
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
