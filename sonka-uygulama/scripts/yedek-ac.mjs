// .sonkayedek dosyasını uygulama dışında açar (uygulama hiç çalışmıyorsa, içine bakmak için).
// Kullanım: node scripts/yedek-ac.mjs <dosya>.sonkayedek          (şifre sorulur; YEDEK_SIFRE ortam değişkeniyle de verilebilir)
// Sürüm 2 (bu sürüm): <dosya>-acik/ klasörüne çıkarır: manifest.json (tablolar, satır sayıları), veri/<Tablo>.json (her tablo
//   JSON dizi olarak), dosyalar/<klasör>/<dosya> (fotoğraf ve belgeler). Geri yükleme için en kolay yol: Sonka'yı yeni bir
//   veritabanıyla kurup (npm run kurulum ya da demo) Ayarlar → Yedekleme → Yedekten geri yükle ile bu dosyayı seçmek.
// Sürüm 1 (eski): pg_dump dökümü çıkarır; pg_restore --clean --if-exists --no-owner -d "<veritabanı adresi>" X.dump
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createDecipheriv, createHmac, scryptSync } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { createInterface } from "node:readline/promises";
import path from "node:path";

const file = process.argv[2];
if (!file) { console.error("Dosya adını yazın: node scripts/yedek-ac.mjs <dosya>.sonkayedek"); process.exit(1); }
const M1 = Buffer.from("SONKAYEDEK1\n"), M2 = Buffer.from("SONKAYEDEK2\n");
const KDF = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const all = readFileSync(file);
const size = all.length;
const head = all.subarray(0, M2.length);
const v1 = head.equals(M1), v2 = head.equals(M2);
if (!v1 && !v2) { console.error("Bu bir Sonka yedek dosyası değil"); process.exit(1); }
const rl = createInterface({ input: process.stdin, output: process.stdout });
const pass = process.env.YEDEK_SIFRE || (await rl.question("Yedek şifresi: "));
rl.close();

if (v1) {
  const buf = all;
  let o = M1.length;
  const salt = buf.subarray(o, (o += 16)), iv = buf.subarray(o, (o += 12));
  const d = createDecipheriv("aes-256-gcm", scryptSync(pass, salt, 32, KDF), iv);
  d.setAuthTag(buf.subarray(buf.length - 16));
  let out;
  try { out = Buffer.concat([d.update(buf.subarray(o, buf.length - 16)), d.final()]); } catch { console.error("Şifre yanlış ya da dosya bozuk"); process.exit(1); }
  const target = file.replace(/\.sonkayedek$/, "") + ".dump";
  writeFileSync(target, out, { mode: 0o600 });
  console.log(`Açıldı (eski biçim): ${target}. Geri yükleme: pg_restore --clean --if-exists --no-owner -d "<veritabanı adresi>" ${target}`);
  process.exit(0);
}

let o = M2.length;
const salt = all.subarray(o, (o += 16)), iv = all.subarray(o, (o += 12)), check = all.subarray(o, (o += 16));
const key = scryptSync(pass, salt, 32, KDF);
if (!createHmac("sha256", key).update("sonka-yedek-kontrol").digest().subarray(0, 16).equals(check)) { console.error("Yedek şifresi yanlış"); process.exit(1); }
const d = createDecipheriv("aes-256-gcm", key, iv);
d.setAuthTag(all.subarray(size - 16));
let plain;
try { plain = Buffer.concat([d.update(all.subarray(o, size - 16)), d.final()]); } catch { console.error("Dosya bozuk ya da yarım kalmış"); process.exit(1); }
const outDir = file.replace(/\.sonkayedek$/, "") + "-acik";
if (existsSync(outDir)) { console.error(`${outDir} klasörü zaten var; silip tekrar deneyin`); process.exit(1); }
mkdirSync(path.join(outDir, "veri"), { recursive: true });
const tables = new Map();
let p = 0, files = 0;
while (p < plain.length) {
  const nl = plain.readUInt16BE(p); const name = plain.subarray(p + 2, p + 2 + nl).toString("utf8");
  const sz = Number(plain.readBigUInt64BE(p + 2 + nl)); const data = plain.subarray(p + 10 + nl, p + 10 + nl + sz);
  p += 10 + nl + sz;
  if (name === "manifest.json") writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(JSON.parse(data.toString("utf8")), null, 1));
  else if (/^d\/[A-Za-z0-9_]+\/\d+$/.test(name)) { const t = name.split("/")[1]; tables.set(t, [...(tables.get(t) ?? []), ...JSON.parse(gunzipSync(data).toString("utf8"))]); }
  else if (/^f\/[a-z0-9-]+\/[a-z0-9][a-z0-9.-]*$/i.test(name)) { const [, a, b] = name.split("/"); mkdirSync(path.join(outDir, "dosyalar", a), { recursive: true }); writeFileSync(path.join(outDir, "dosyalar", a, b), data); files++; }
}
for (const [t, rows] of tables) writeFileSync(path.join(outDir, "veri", `${t}.json`), JSON.stringify(rows, null, 1));
console.log(`Açıldı: ${outDir} (${tables.size} tablo, ${files} dosya). Geri yüklemek için Sonka'yı kurup Ayarlar → Yedekleme → Yedekten geri yükle ile bu .sonkayedek dosyasını seçin.`);
