// "Yedek al" ile indirilen .sonkayedek dosyasını açar → pg_restore ile yüklenebilen .dump dosyası.
// Kullanım: node scripts/yedek-ac.mjs sonka-202612110315.sonkayedek   (parola sorulur)
// Sonra:    pg_restore --clean --if-exists --no-owner -d "<veritabanı adresi>" sonka-202612110315.dump
import { readFileSync, writeFileSync } from "node:fs";
import { createDecipheriv, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const file = process.argv[2];
if (!file) { console.error("Dosya adını yazın: node scripts/yedek-ac.mjs <dosya>.sonkayedek"); process.exit(1); }
const buf = readFileSync(file);
const MAGIC = Buffer.from("SONKAYEDEK1\n");
if (!buf.subarray(0, MAGIC.length).equals(MAGIC)) { console.error("Bu bir Sonka yedek dosyası değil"); process.exit(1); }
const rl = createInterface({ input: process.stdin, output: process.stdout });
const pass = process.env.YEDEK_SIFRE || (await rl.question("Yedek şifresi: "));
rl.close();
let o = MAGIC.length;
const salt = buf.subarray(o, (o += 16)), iv = buf.subarray(o, (o += 12));
const tag = buf.subarray(buf.length - 16), data = buf.subarray(o, buf.length - 16);
const key = scryptSync(pass, salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const d = createDecipheriv("aes-256-gcm", key, iv);
d.setAuthTag(tag);
let out;
try { out = Buffer.concat([d.update(data), d.final()]); } catch { console.error("Şifre yanlış ya da dosya bozuk"); process.exit(1); }
const target = file.replace(/\.sonkayedek$/, "") + ".dump";
writeFileSync(target, out, { mode: 0o600 });
console.log(`Açıldı: ${target} (${(out.length / 1024).toFixed(0)} KB). Geri yükleme: pg_restore --clean --if-exists --no-owner -d "<veritabanı adresi>" ${target}`);
