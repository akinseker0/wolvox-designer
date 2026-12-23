// Şema değişince veritabanı adımı yazar: npm run db:adim -- <kisa-ad>
// prisma/sql/son-sema.prisma (son adımdaki şema) ile prisma/schema.prisma arasındaki farkı SQL olarak prisma/sql/NNNN_<ad>.sql'e yazar.
// Veritabanı bağlantısı gerekmez. Sunucuda `npm run kurulum` bu adımları uygular.
import { copyFileSync, readdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ad = (process.argv[2] || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
if (!ad) { console.error("Kullanım: npm run db:adim -- <kisa-ad>  (ör. musteri-notu)"); process.exit(1); }
const r = spawnSync(process.execPath, [path.join(kok, "node_modules/prisma/build/index.js"), "migrate", "diff", "--from-schema-datamodel", "prisma/sql/son-sema.prisma", "--to-schema-datamodel", "prisma/schema.prisma", "--script"], { cwd: kok, encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
const sql = r.stdout.trim().replace(/COLLATE utf8mb4_unicode_ci/g, "COLLATE utf8mb4_turkish_ci"); // [MYSQL] Türkçe harf düzeni
if (!sql || /^-- This is an empty migration\.?$/.test(sql)) { console.log("Şemada değişiklik yok; adım yazılmadı."); process.exit(0); }
const no = readdirSync(path.join(kok, "prisma/sql")).filter((f) => /^\d+_/.test(f)).length + 1;
const dosya = path.join(kok, "prisma/sql", `${String(no).padStart(4, "0")}_${ad}.sql`);
writeFileSync(dosya, `-- ${ad} (${new Date().toISOString().slice(0, 10)})\n${sql}\n`);
copyFileSync(path.join(kok, "prisma/schema.prisma"), path.join(kok, "prisma/sql/son-sema.prisma"));
console.log(`Yazıldı: ${path.relative(kok, dosya)}  — içeriğini kontrol edin (veri kaybettiren DROP satırı var mı?).`);
