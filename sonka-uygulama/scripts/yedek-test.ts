// Yedeğin sunucu dışı kopyası için testler: AWS imza örnekleri ve sahte S3 / WebDAV sunucularıyla yükleme, listeleme, silme.
// Gerçek bir depolama hizmetine istek gitmez. Çalıştırma: npx tsx --conditions=react-server scripts/yedek-test.ts
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS = "1";
import { s3Sign, offsiteUpload, offsitePrune, offsiteTest } from "../lib/offsite";

async function main() {

let ok = 0;
const t = async (ad: string, fn: () => Promise<void> | void) => { await fn(); ok++; console.log(`✓ ${ad}`); };
const E = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const AWS = { region: "us-east-1", accessKey: "AKIAIOSFODNN7EXAMPLE", secretKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" };
const DATE = new Date("2013-05-24T00:00:00Z");

await t("AWS örneği: GET nesne (Range başlıklı)", () => {
  const h = s3Sign(AWS, "GET", new URL("https://examplebucket.s3.amazonaws.com/test.txt"), E, DATE, { Range: "bytes=0-9" });
  assert.match(h.authorization, /Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41$/);
  assert.match(h.authorization, /SignedHeaders=host;range;x-amz-content-sha256;x-amz-date,/);
});
await t("AWS örneği: liste (sorgu parametreli)", () => {
  const h = s3Sign(AWS, "GET", new URL("https://examplebucket.s3.amazonaws.com/?max-keys=2&prefix=J"), E, DATE);
  assert.match(h.authorization, /Signature=34b48302e7b5fa45bde8084f4b7868a86f0a534bc59db6670ed5711ef69dc6f7$/);
});

// ── Sahte S3: imzayı aynı yöntemle yeniden hesaplar, nesneleri bellekte tutar ──
const store = new Map<string, { body: Buffer; at: Date }>();
const SEC = { region: "auto", accessKey: "TESTKEY", secretKey: "gizli/anahtar+1" };
const s3 = http.createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const body = Buffer.concat(chunks);
  const u = new URL(req.url!, `http://${req.headers.host}`);
  const sent = String(req.headers["x-amz-content-sha256"]);
  const extra: Record<string, string> = req.headers["content-type"] ? { "content-type": String(req.headers["content-type"]) } : {};
  const expect = s3Sign(SEC, req.method!, u, sent, new Date(String(req.headers["x-amz-date"]).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, "$1-$2-$3T$4:$5:$6Z")), extra);
  if (expect.authorization !== req.headers.authorization) { res.writeHead(403); return res.end("<Error><Code>SignatureDoesNotMatch</Code></Error>"); }
  if (req.method === "PUT" && createHash("sha256").update(body).digest("hex") !== sent) { res.writeHead(400); return res.end("<Error><Code>XAmzContentSHA256Mismatch</Code></Error>"); }
  const key = decodeURIComponent(u.pathname.replace(/^\/kova\/?/, ""));
  if (req.method === "PUT") { store.set(key, { body, at: new Date() }); res.writeHead(200); return res.end(); }
  if (req.method === "DELETE") { store.delete(key); res.writeHead(204); return res.end(); }
  if (req.method === "GET" && u.searchParams.get("list-type") === "2") {
    const p = u.searchParams.get("prefix") ?? "";
    const items = [...store.entries()].filter(([k]) => k.startsWith(p)).map(([k, v]) => `<Contents><Key>${k}</Key><LastModified>${v.at.toISOString()}</LastModified></Contents>`).join("");
    res.writeHead(200); return res.end(`<ListBucketResult><IsTruncated>false</IsTruncated>${items}</ListBucketResult>`);
  }
  res.writeHead(400); res.end();
});
await new Promise<void>((r) => s3.listen(0, "127.0.0.1", r));
const s3Port = (s3.address() as { port: number }).port;
const S3 = { type: "s3" as const, endpoint: `http://127.0.0.1:${s3Port}`, bucket: "kova", prefix: "sonka", pathStyle: true, ...SEC };

const dir = await mkdtemp(path.join(tmpdir(), "yedek-test-"));
const f1 = path.join(dir, "a.sonkayedek");
await writeFile(f1, Buffer.alloc(3 * 1024 * 1024, 7));

await t("S3: bağlantı denemesi deneme dosyasını yazar ve siler", async () => {
  assert.match(await offsiteTest(S3), /Bağlantı tamam/);
  assert.equal(store.size, 0);
});
await t("S3: 3 MB yedek yüklenir, içerik aynı", async () => {
  await offsiteUpload(S3, f1, "sonka-gece-20261221-0300-ab12.sonkayedek");
  const o = store.get("sonka/sonka-gece-20261221-0300-ab12.sonkayedek");
  assert.ok(o); assert.equal(o!.body.length, 3 * 1024 * 1024);
});
await t("S3: saklama süresi: eskiler silinir, en yeni 3 kalır, başka dosyaya dokunulmaz", async () => {
  const old = new Date(Date.now() - 40 * 86400_000);
  for (let i = 1; i <= 5; i++) store.set(`sonka/sonka-gece-2026110${i}-0300-aaaa.sonkayedek`, { body: Buffer.from("x"), at: new Date(+old + i) });
  store.set("sonka/baska-dosya.txt", { body: Buffer.from("x"), at: old });
  const n = await offsitePrune(S3, 14);
  assert.equal(n, 3);
  assert.ok(store.has("sonka/baska-dosya.txt"));
  assert.ok(store.has("sonka/sonka-gece-20261221-0300-ab12.sonkayedek"));
});
await t("S3: yanlış gizli anahtar anlaşılır bir hata verir", async () => {
  await assert.rejects(offsiteTest({ ...S3, secretKey: "yanlis" }), /gizli anahtar yanlış/);
});

// ── Sahte WebDAV ──
const dav = new Map<string, { body: Buffer; at: Date }>();
const AUTH = `Basic ${Buffer.from("ali:sifre").toString("base64")}`;
const ds = http.createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  if (req.headers.authorization !== AUTH) { res.writeHead(401); return res.end(); }
  const u = new URL(req.url!, "http://x");
  if (!u.pathname.startsWith("/dav/yedek/")) { res.writeHead(409); return res.end(); }
  const name = decodeURIComponent(u.pathname.slice("/dav/yedek/".length));
  if (req.method === "PUT") { dav.set(name, { body: Buffer.concat(chunks), at: new Date() }); res.writeHead(201); return res.end(); }
  if (req.method === "DELETE") { const had = dav.delete(name); res.writeHead(had ? 204 : 404); return res.end(); }
  if (req.method === "PROPFIND") {
    const items = [...dav.entries()].map(([k, v]) => `<d:response><d:href>/dav/yedek/${encodeURIComponent(k)}</d:href><d:propstat><d:prop><d:getlastmodified>${v.at.toUTCString()}</d:getlastmodified></d:prop></d:propstat></d:response>`).join("");
    res.writeHead(207); return res.end(`<?xml version="1.0"?><d:multistatus xmlns:d="DAV:"><d:response><d:href>/dav/yedek/</d:href></d:response>${items}</d:multistatus>`);
  }
  res.writeHead(405); res.end();
});
await new Promise<void>((r) => ds.listen(0, "127.0.0.1", r));
const DAV = { type: "webdav" as const, url: `http://127.0.0.1:${(ds.address() as { port: number }).port}/dav/yedek`, user: "ali", password: "sifre" };

await t("WebDAV: deneme, yükleme, saklama süresi", async () => {
  assert.match(await offsiteTest(DAV), /Bağlantı tamam/);
  await offsiteUpload(DAV, f1, "sonka-gece-20261221-0300-ab12.sonkayedek");
  assert.equal(dav.get("sonka-gece-20261221-0300-ab12.sonkayedek")?.body.length, 3 * 1024 * 1024);
  for (let i = 1; i <= 4; i++) dav.set(`sonka-gece-2026110${i}-0300-aaaa.sonkayedek`, { body: Buffer.from("x"), at: new Date(Date.now() - 30 * 86400_000 + i * 1000) });
  assert.equal(await offsitePrune(DAV, 14), 2);
});
await t("WebDAV: yanlış şifre ve yanlış klasör anlaşılır hata verir", async () => {
  await assert.rejects(offsiteTest({ ...DAV, password: "x" }), /kullanıcı adı ya da şifre yanlış/);
  await assert.rejects(offsiteTest({ ...DAV, url: DAV.url.replace("/yedek", "/yok") }), /klasör bulunamadı/);
});
await t("Yerel ağ adresleri ayar olmadan engellenir", async () => {
  delete process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS;
  await assert.rejects(offsiteTest(DAV), /Yerel ağ/);
  process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS = "1";
});

s3.close(); ds.close();
console.log(`\n${ok} test geçti`);
}
main().catch((e) => { console.error(e); process.exit(1); });
