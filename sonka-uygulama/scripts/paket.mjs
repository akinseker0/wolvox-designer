// cPanel paketi: npm run paket  →  paket/sonka klasörü ve paket/sonka-paket.zip
// `next build`i standalone çıktıyla çalıştırır ve çıktıyı yüklenecek düzene getirir. Windows, macOS ve Linux'ta çalışır.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cik = path.join(kok, "paket");
const hedef = path.join(cik, "sonka");
const uyg = path.join(hedef, "uygulama");
const dur = (m) => { console.error(`\nPaket hazırlanamadı: ${m}`); process.exit(1); };
const node = (args) => spawnSync(process.execPath, args, { cwd: kok, stdio: "inherit" });

// 1) Veritabanı adımları şemayla aynı mı?
const fark = node([path.join(kok, "node_modules/prisma/build/index.js"), "migrate", "diff", "--from-schema-datamodel", "prisma/sql/son-sema.prisma", "--to-schema-datamodel", "prisma/schema.prisma", "--exit-code"]);
if (fark.status === 2) dur("prisma/schema.prisma değişmiş ama veritabanı adımı yazılmamış. Önce: npm run db:adim -- <kisa-ad>");
if (fark.status !== 0) dur("şema karşılaştırılamadı (yukarıdaki hataya bakın)");

const sa = path.join(kok, ".next/standalone");
rmSync(sa, { recursive: true, force: true });
const derle = spawnSync(process.execPath, [path.join(kok, "node_modules/next/dist/bin/next"), "build"], { cwd: kok, stdio: "inherit", env: { ...process.env, SONKA_PAKET: "1" } });
if (derle.status !== 0) dur("derleme başarısız (yukarıdaki hataya bakın)");
if (!existsSync(path.join(sa, "server.js"))) dur(".next/standalone oluşmadı");

// 2) Klasörü sıfırdan kur (yalnız paket/ altını siler)
rmSync(cik, { recursive: true, force: true });
mkdirSync(uyg, { recursive: true });
cpSync(sa, uyg, { recursive: true });
cpSync(path.join(kok, ".next/static"), path.join(uyg, ".next/static"), { recursive: true });
if (existsSync(path.join(kok, "public"))) cpSync(path.join(kok, "public"), path.join(uyg, "public"), { recursive: true });
for (const f of readdirSync(uyg)) if (f.startsWith(".env")) rmSync(path.join(uyg, f), { force: true }); // gizli ayarlar pakete girmesin
rmSync(path.join(uyg, "uploads"), { recursive: true, force: true });

// 3) Prisma motorları: yalnız Linux olanlar
const pc = path.join(kok, "node_modules/.prisma/client");
const pcHedef = path.join(uyg, "node_modules/.prisma/client");
cpSync(pc, pcHedef, { recursive: true });
for (const f of readdirSync(pcHedef)) if (/(query_engine|libquery_engine)/.test(f) && !/(rhel|debian|linux)/.test(f)) rmSync(path.join(pcHedef, f));
if (!readdirSync(pcHedef).some((f) => f.includes("rhel-openssl"))) dur("Linux Prisma motorları yok; `npx prisma generate` çalıştırın");

// 4) Kurulum dosyaları
const { build } = await import("esbuild");
await build({ entryPoints: [path.join(kok, "prisma/seed.ts")], bundle: true, platform: "node", format: "cjs", target: "node18", external: ["@prisma/client"], outfile: path.join(uyg, "seed.cjs"), logLevel: "warning" });
for (const f of ["ortam.cjs", "kurulum.cjs"]) cpSync(path.join(kok, "cpanel", f), path.join(uyg, f));
mkdirSync(path.join(uyg, "sql"));
for (const f of readdirSync(path.join(kok, "prisma/sql"))) if (f.endsWith(".sql")) cpSync(path.join(kok, "prisma/sql", f), path.join(uyg, "sql", f));
for (const f of ["app.js", "package.json"]) cpSync(path.join(kok, "cpanel", f), path.join(hedef, f));
mkdirSync(path.join(hedef, "scripts"));
for (const f of ["yedek.sh", "yedek-ac.mjs", "zamanlayici.sh"]) cpSync(path.join(kok, "scripts", f), path.join(hedef, "scripts", f));
cpSync(path.join(kok, ".env.example"), path.join(hedef, ".env.example"));
writeFileSync(path.join(hedef, "SURUM.txt"), `Sonka paketi ${new Date().toISOString()}\n`);

// 5) Zip (zip ya da Windows'un tar'ı; ikisi de yoksa klasörü elle sıkıştırın)
const boyut = (p) => readdirSync(p, { withFileTypes: true }).reduce((t, d) => t + (d.isDirectory() ? boyut(path.join(p, d.name)) : statSync(path.join(p, d.name)).size), 0);
const zip = path.join(cik, "sonka-paket.zip");
let ok = spawnSync("zip", ["-qr", zip, "."], { cwd: hedef }).status === 0;
if (!ok) ok = spawnSync("tar", ["-a", "-c", "-f", zip, "."], { cwd: hedef }).status === 0 && existsSync(zip) && statSync(zip).size > 1000;
console.log(`\nPaket hazır: ${hedef} (${Math.round(boyut(hedef) / 1048576)} MB)`);
console.log(ok ? `Zip: ${zip} (${Math.round(statSync(zip).size / 1048576)} MB)` : "Zip yapılamadı; paket/sonka klasörünün İÇİNDEKİLERİ elle sıkıştırın.");
