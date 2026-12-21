// Gece yedeğinin sunucu dışına kopyası. İki tür hedef, ek paket gerekmeden:
//  - S3 uyumlu depolama (Amazon S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO...): AWS imza sürüm 4 elle.
//  - WebDAV (Nextcloud, Yandex Disk, Koofr, birçok NAS): HTTP PUT / PROPFIND / DELETE, temel kimlik doğrulama.
// İstekler lib/net.ts korumalarıyla gider: adres denetlenir, yerel ağa gidilmez (geliştirmede ALLOW_PRIVATE_INTEGRATION_HOSTS=1).
// Yalnız uygulamanın kendi gece yedekleri (sonka-gece-*.sonkayedek) silinir; hedefteki başka dosyalara dokunulmaz.
import "server-only";
import { createHash, createHmac } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http from "node:http";
import https from "node:https";
import { assertPublicUrl, NetError, safeLookup } from "./net";

export type S3Cfg = { endpoint: string; region: string; bucket: string; prefix: string; accessKey: string; secretKey: string; pathStyle: boolean };
export type DavCfg = { url: string; user: string; password: string };
export type OffsiteCfg = { type: "none" } | ({ type: "s3" } & S3Cfg) | ({ type: "webdav" } & DavCfg);

const NIGHTLY = /^sonka-gece-[A-Za-z0-9-]+\.sonkayedek$/;
type Res = { status: number; text: string; headers: Record<string, string> };

/** İstek: gövde metin, bayt ya da dosya olabilir. Süre sınırı bağlantı sessiz kaldığında işler (büyük dosyalar için). */
async function request(raw: string, o: { method: string; headers?: Record<string, string>; body?: Buffer; file?: string; idleMs?: number }): Promise<Res> {
  const u = await assertPublicUrl(raw);
  const lib = u.protocol === "https:" ? https : http;
  const open = process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS === "1";
  const size = o.file ? (await stat(o.file)).size : o.body?.length;
  return new Promise<Res>((resolve, reject) => {
    const headers = { ...o.headers, ...(size != null ? { "content-length": String(size) } : {}) };
    const req = lib.request(u, { method: o.method, headers, ...(open ? {} : { lookup: safeLookup as never }) }, (res) => {
      const parts: Buffer[] = [];
      let n = 0;
      res.on("data", (c: Buffer) => { if (n < 2_000_000) { parts.push(c); n += c.length; } });
      res.on("end", () => {
        const h: Record<string, string> = {};
        for (const [k, v] of Object.entries(res.headers)) if (v != null) h[k] = Array.isArray(v) ? v.join(", ") : v;
        resolve({ status: res.statusCode ?? 0, text: Buffer.concat(parts).toString("utf8"), headers: h });
      });
      res.on("error", () => reject(new NetError("Hedeften yanıt okunamadı")));
    });
    req.setTimeout(o.idleMs ?? 60_000, () => req.destroy(Object.assign(new Error("timeout"), { name: "TimeoutError" })));
    req.on("error", (e: Error) => reject(e instanceof NetError ? e : new NetError(e.name === "TimeoutError" ? "Hedef zamanında yanıt vermedi" : "Hedefe bağlanılamadı")));
    if (o.file) createReadStream(o.file).on("error", (e) => req.destroy(e)).pipe(req);
    else { if (o.body) req.write(o.body); req.end(); }
  });
}

const fileSha = async (p: string) => { const h = createHash("sha256"); for await (const c of createReadStream(p)) h.update(c as Buffer); return h.digest("hex"); };
const hex = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const hmac = (k: Buffer | string, s: string) => createHmac("sha256", k).update(s).digest();
const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

// ─────────────── S3 ───────────────

function s3Url(c: S3Cfg, key: string, query: Record<string, string> = {}): URL {
  const ep = new URL(c.endpoint.replace(/\/+$/, ""));
  const keyPath = key ? key.split("/").map(enc).join("/") : "";
  const u = c.pathStyle ? new URL(`${ep.origin}/${enc(c.bucket)}/${keyPath}`) : new URL(`${ep.protocol}//${c.bucket}.${ep.host}/${keyPath}`);
  for (const [k, v] of Object.entries(query)) u.searchParams.set(k, v);
  return u;
}

/** AWS imza sürüm 4: Authorization ve x-amz-* başlıkları. */
export function s3Sign(c: Pick<S3Cfg, "region" | "accessKey" | "secretKey">, method: string, u: URL, payloadHash: string, now = new Date(), extra: Record<string, string> = {}) {
  const amzDate = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const day = amzDate.slice(0, 8);
  const headers: Record<string, string> = { host: u.host, "x-amz-content-sha256": payloadHash, "x-amz-date": amzDate, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k.toLowerCase(), v])) };
  const names = Object.keys(headers).sort();
  const query = [...u.searchParams.entries()].map(([k, v]) => [enc(k), enc(v)]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("&");
  const canon = [method, u.pathname || "/", query, names.map((n) => `${n}:${headers[n].trim().replace(/\s+/g, " ")}\n`).join(""), names.join(";"), payloadHash].join("\n");
  const scope = `${day}/${c.region}/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, hex(canon)].join("\n");
  const key = hmac(hmac(hmac(hmac(`AWS4${c.secretKey}`, day), c.region), "s3"), "aws4_request");
  const sig = createHmac("sha256", key).update(toSign).digest("hex");
  return { ...headers, authorization: `AWS4-HMAC-SHA256 Credential=${c.accessKey}/${scope}, SignedHeaders=${names.join(";")}, Signature=${sig}` };
}

const s3Err = (r: Res) => {
  const code = /<Code>([^<]{1,80})<\/Code>/.exec(r.text)?.[1];
  const map: Record<string, string> = { AccessDenied: "erişim reddedildi (anahtarın bu klasöre yazma izni var mı?)", NoSuchBucket: "klasör (bucket) bulunamadı", InvalidAccessKeyId: "erişim anahtarı tanınmadı", SignatureDoesNotMatch: "gizli anahtar yanlış", AuthorizationHeaderMalformed: "bölge (region) yanlış olabilir" };
  return new NetError(`Depolama hatası ${r.status}${code ? `: ${map[code] ?? code}` : ""}`);
};
const pfx = (c: S3Cfg) => (c.prefix ? `${c.prefix.replace(/^\/+|\/+$/g, "")}/` : "");

async function s3Put(c: S3Cfg, name: string, o: { file?: string; body?: Buffer }) {
  const u = s3Url(c, pfx(c) + name);
  const hash = o.file ? await fileSha(o.file) : hex(o.body ?? Buffer.alloc(0));
  const r = await request(u.toString(), { method: "PUT", headers: s3Sign(c, "PUT", u, hash, new Date(), { "content-type": "application/octet-stream" }), ...o });
  if (r.status < 200 || r.status >= 300) throw s3Err(r);
}
async function s3Delete(c: S3Cfg, name: string) {
  const u = s3Url(c, pfx(c) + name);
  const r = await request(u.toString(), { method: "DELETE", headers: s3Sign(c, "DELETE", u, hex("")) });
  if (r.status !== 204 && r.status !== 200 && r.status !== 404) throw s3Err(r);
}
async function s3List(c: S3Cfg): Promise<{ name: string; at: Date }[]> {
  const out: { name: string; at: Date }[] = [];
  let token = "";
  for (let i = 0; i < 50; i++) {
    const u = s3Url(c, "", { "list-type": "2", prefix: `${pfx(c)}sonka-gece-`, ...(token ? { "continuation-token": token } : {}) });
    const r = await request(u.toString(), { method: "GET", headers: s3Sign(c, "GET", u, hex("")) });
    if (r.status !== 200) throw s3Err(r);
    for (const m of r.text.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const key = /<Key>([^<]+)<\/Key>/.exec(m[1])?.[1] ?? "";
      const at = new Date(/<LastModified>([^<]+)<\/LastModified>/.exec(m[1])?.[1] ?? "");
      const name = key.slice(pfx(c).length);
      if (NIGHTLY.test(name) && !isNaN(+at)) out.push({ name, at });
    }
    token = /<IsTruncated>true<\/IsTruncated>/.test(r.text) ? /<NextContinuationToken>([^<]+)<\/NextContinuationToken>/.exec(r.text)?.[1] ?? "" : "";
    if (!token) break;
  }
  return out;
}

// ─────────────── WebDAV ───────────────

const davUrl = (c: DavCfg, name: string) => `${c.url.replace(/\/+$/, "")}/${enc(name)}`;
const davAuth = (c: DavCfg) => ({ authorization: `Basic ${Buffer.from(`${c.user}:${c.password}`).toString("base64")}` });
const davErr = (r: Res) => new NetError(`WebDAV hatası ${r.status}${r.status === 401 ? ": kullanıcı adı ya da şifre yanlış" : r.status === 404 || r.status === 409 ? ": klasör bulunamadı (adresin sonu var olan bir klasör olmalı)" : r.status === 507 ? ": yer kalmadı" : ""}`);

async function davPut(c: DavCfg, name: string, o: { file?: string; body?: Buffer }) {
  const r = await request(davUrl(c, name), { method: "PUT", headers: { ...davAuth(c), "content-type": "application/octet-stream" }, ...o });
  if (r.status < 200 || r.status >= 300) throw davErr(r);
}
async function davDelete(c: DavCfg, name: string) {
  const r = await request(davUrl(c, name), { method: "DELETE", headers: davAuth(c) });
  if ((r.status < 200 || r.status >= 300) && r.status !== 404) throw davErr(r);
}
async function davList(c: DavCfg): Promise<{ name: string; at: Date }[]> {
  const body = Buffer.from(`<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop><d:getlastmodified/></d:prop></d:propfind>`);
  const r = await request(`${c.url.replace(/\/+$/, "")}/`, { method: "PROPFIND", headers: { ...davAuth(c), depth: "1", "content-type": "application/xml" }, body });
  if (r.status !== 207) throw davErr(r);
  const out: { name: string; at: Date }[] = [];
  for (const m of r.text.matchAll(/<(?:[\w-]+:)?response\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?response>/g)) {
    const href = /<(?:[\w-]+:)?href>([^<]+)<\/(?:[\w-]+:)?href>/.exec(m[1])?.[1] ?? "";
    const at = new Date(/<(?:[\w-]+:)?getlastmodified>([^<]+)<\/(?:[\w-]+:)?getlastmodified>/.exec(m[1])?.[1] ?? "");
    let name = "";
    try { name = decodeURIComponent(href.replace(/\/+$/, "").split("/").pop() ?? ""); } catch { continue; }
    if (NIGHTLY.test(name) && !isNaN(+at)) out.push({ name, at });
  }
  return out;
}

// ─────────────── Ortak ───────────────

export function offsiteLabel(c: OffsiteCfg): string {
  if (c.type === "s3") { try { return `S3: ${new URL(c.endpoint).host} / ${c.bucket}${c.prefix ? `/${c.prefix}` : ""}`; } catch { return "S3"; } }
  if (c.type === "webdav") { try { const u = new URL(c.url); return `WebDAV: ${u.host}${u.pathname}`; } catch { return "WebDAV"; } }
  return "Kapalı";
}

export async function offsiteUpload(c: OffsiteCfg, file: string, name: string) {
  if (c.type === "s3") return s3Put(c, name, { file });
  if (c.type === "webdav") return davPut(c, name, { file });
}

/** Hedefteki gece yedeklerinden keepDays'ten eskileri siler (en yeni keepMin tanesi kalır). Silinen sayısını döner. */
export async function offsitePrune(c: OffsiteCfg, keepDays: number, keepMin = 3): Promise<number> {
  if (c.type === "none") return 0;
  const list = (c.type === "s3" ? await s3List(c) : await davList(c)).sort((a, b) => +b.at - +a.at);
  const cutoff = Date.now() - keepDays * 86400_000;
  let n = 0;
  for (const [i, f] of list.entries()) {
    if (i < keepMin || +f.at >= cutoff) continue;
    if (c.type === "s3") await s3Delete(c, f.name); else await davDelete(c, f.name);
    n++;
  }
  return n;
}

/** Bağlantı denemesi: küçük bir dosya yazar, listeler, siler. */
export async function offsiteTest(c: OffsiteCfg): Promise<string> {
  if (c.type === "none") return "Hedef seçilmedi";
  const name = `sonka-baglanti-denemesi-${Date.now()}.txt`;
  const body = Buffer.from(`Sonka yedek hedefi denemesi ${new Date().toISOString()}\n`);
  if (c.type === "s3") { await s3Put(c, name, { body }); await s3List(c); await s3Delete(c, name); }
  else { await davPut(c, name, { body }); await davList(c); await davDelete(c, name); }
  return `Bağlantı tamam: ${offsiteLabel(c)} (deneme dosyası yazıldı ve silindi)`;
}
