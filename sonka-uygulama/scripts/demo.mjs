// Demo modu: npm run demo  (Windows'ta demo-baslat.bat'a çift tıklamak aynı işi yapar)
// [MYSQL] Ayrı veritabanı kurmadan, demoyla gelen gömülü bir MariaDB (MySQL) ile Sonka'yı örnek verilerle açar
// (scripts/demo-mariadb.mjs; program ilk açılışta bir kez indirilir). Şifre sorulmaz; şifreler rastgele üretilip .demo'da durur.
//   1) .demo/ klasöründe veritabanını kurar (ilk açılışta) ve başlatır
//   2) Tabloları kurar, ilk açılışta örnek verileri yükler
//   3) Kod değiştiyse uygulamayı derler, http://localhost:3000 adresinde açar ve giriş bilgisini yazar
// Seçenekler: --sifirla (demo veritabanını silip baştan kurar), --derle (yeniden derlemeyi zorlar), --tarayici-acma
// Yalnız gösterim içindir: veriler uydurmadır, ayarlar .demo/ayarlar.json'da tutulur ve bu klasör depoya eklenmez.
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const demo = path.join(kok, ".demo");
const veriKlasoru = path.join(demo, "mariadb-veri");
const kayit = path.join(demo, "demo.log");
const arg = new Set(process.argv.slice(2));
const dur = (m) => { console.error(`\nDemo açılamadı: ${m}\nAyrıntı: ${kayit}`); process.exit(1); };
const yaz = (m) => console.log(m);
const log = (m) => { try { appendFileSync(kayit, `[${new Date().toISOString()}] ${m}\n`); } catch { /* yok say */ } };

// ── Ön kontroller ──
const [maj, min] = process.versions.node.split(".").map(Number);
if (maj < 18 || (maj === 18 && min < 18)) dur(`Node.js 18.18 veya üstü gerekli (bu bilgisayarda ${process.versions.node}). https://nodejs.org adresinden LTS sürümünü kurun.`);
if (!existsSync(path.join(kok, "node_modules", "next"))) dur("Paketler kurulu değil. Önce bu klasörde `npm install` çalıştırın (demo-baslat.bat bunu kendisi yapar).");
const { mariadbBaslat, eskiPostgresVar } = await import("./demo-mariadb.mjs");
// [2026-12-21] Servis fişi PDF'i için tarayıcı (yoksa bir kez indirir; olmazsa PDF yerine yazdırma sayfası, demo yine açılır)
spawnSync(process.execPath, [path.join(kok, "scripts", "tarayici-kur.mjs")], { cwd: kok, stdio: "inherit", timeout: 11 * 60_000 });
if (/[^\x20-\x7e]/.test(kok)) yaz(`Uyarı: klasör yolunda Türkçe veya özel karakter var (${kok}).\nVeritabanı açılmazsa klasörü C:\\sonka gibi sade bir yola taşıyıp tekrar deneyin.\n`);

mkdirSync(demo, { recursive: true });
writeFileSync(kayit, "");

const bosPort = (baslangic) => new Promise((ok, hata) => {
  const dene = (p) => {
    if (p > baslangic + 50) return hata(new Error("boş port bulunamadı"));
    const s = net.createServer();
    s.once("error", () => dene(p + 1));
    s.once("listening", () => s.close(() => ok(p)));
    s.listen(p, "127.0.0.1");
  };
  dene(baslangic);
});

// ── Ayarlar: ilk açılışta rastgele üretilir, sonra aynı kalır ──
const ayarDosyasi = path.join(demo, "ayarlar.json");
const sifirla = arg.has("--sifirla");
let ayar = existsSync(ayarDosyasi) && !sifirla ? JSON.parse(readFileSync(ayarDosyasi, "utf8")) : null;
if (sifirla) {
  rmSync(veriKlasoru, { recursive: true, force: true });
  rmSync(path.join(demo, "dosyalar"), { recursive: true, force: true });
  rmSync(path.join(demo, "veri-yuklendi-mysql"), { force: true });
  yaz("Demo veritabanı silindi, baştan kuruluyor.");
}
if (!ayar) {
  const r = (n) => randomBytes(n).toString("base64url");
  ayar = { dbSifre: r(18), authSecret: r(48), dataKey: r(48), yoneticiEposta: "demo@sonka.local", yoneticiSifre: `Demo-${r(6)}` };
  writeFileSync(ayarDosyasi, JSON.stringify(ayar, null, 2));
}
// [MYSQL] Gömülü MariaDB'nin kök şifresi (eski PostgreSQL demolarına sonradan eklenir; AUTH_SECRET ve DATA_KEY aynı kalır,
// böylece eski demodan dışa aktarılan yedek yeni demoda şifre sorulmadan açılır)
const ayarKaydet = () => writeFileSync(ayarDosyasi, JSON.stringify(ayar, null, 2));
if (!ayar.mariaKokSifre) { ayar.mariaKokSifre = randomBytes(18).toString("base64url"); ayarKaydet(); }

const appPort = await bosPort(Number(process.env.PORT) || 3000);
const adres = `http://localhost:${appPort}`;

// ── Veritabanı ──
let db = null;
let uygulama = null;
let kapaniyor = false;
async function kapat(kod = 0) {
  if (kapaniyor) return;
  kapaniyor = true;
  yaz("\nKapatılıyor...");
  if (uygulama && uygulama.exitCode === null) {
    // `next start` sunucuyu ayrı bir alt süreçte çalıştırır: yalnız ana süreci öldürmek sunucuyu açık bırakır
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(uygulama.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    else try { process.kill(-uygulama.pid, "SIGTERM"); } catch { uygulama.kill(); }
  }
  if (db) await db.kapat().catch(() => undefined);
  process.exit(kod);
}
process.on("SIGINT", () => void kapat(0));
process.on("SIGTERM", () => void kapat(0));
process.on("SIGHUP", () => void kapat(0));

yaz("Sonka demo başlatılıyor...");
const ilkMysql = !existsSync(path.join(veriKlasoru, ".sonka-hazir"));
try {
  db = await mariadbBaslat({ demo, ayar, ayarKaydet, bosPort, yaz, log });
} catch (e) {
  log(String(e?.stack || e));
  dur(`gömülü veritabanı başlatılamadı: ${e?.message || e}. Bu klasörde başka bir demo penceresi açıksa kapatıp tekrar deneyin.`);
}

const ortam = {
  ...process.env,
  DATABASE_URL: db.url,
  AUTH_SECRET: ayar.authSecret, DATA_KEY: ayar.dataKey,
  UPLOAD_DIR: path.join(demo, "dosyalar"), APP_URL: adres,
  // Yedekler demo klasöründe
  BACKUP_DIR: process.env.BACKUP_DIR || path.join(demo, "yedekler"),
  SEED_ADMIN_EMAIL: ayar.yoneticiEposta, SEED_ADMIN_PASSWORD: ayar.yoneticiSifre, SEED_DEMO: "1",
  // Demo dışarıya SMS / santral isteği göndermesin: zamanlayıcıda yalnız dolar kuru (TCMB) açık, adres konum araması kapalı
  ZAMANLAYICI: "kur", GEOCODE_DISABLED: "1",
  MOCK_INTEGRATION_URL: "", ALLOW_PRIVATE_INTEGRATION_HOSTS: "", PORTAL_TEST_CODE: "", ZAMANLAYICI_ANAHTARI: "",
  NEXT_TELEMETRY_DISABLED: "1",
};
delete ortam.NODE_ENV;
// TCMB'ye güvenli bağlantı: Node kendi sertifika listesini kullanır; virüs programı ya da kurum ağı bağlantıyı
// denetliyorsa Windows'un sertifika deposu da gerekir. Destekleyen Node sürümlerinde (22.15+, 23.8+) açılır.
if (process.allowedNodeEnvironmentFlags.has("--use-system-ca") && !/--use-system-ca/.test(ortam.NODE_OPTIONS ?? "")) {
  ortam.NODE_OPTIONS = `${ortam.NODE_OPTIONS ?? ""} --use-system-ca`.trim();
}

const calistir = (ad, args, ekOrtam = {}) => new Promise((ok) => {
  log(`> ${ad}`);
  const p = spawn(process.execPath, args, { cwd: kok, env: { ...ortam, ...ekOrtam }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let cikti = "";
  p.stdout.on("data", (d) => { cikti += d; log(String(d).trimEnd()); });
  p.stderr.on("data", (d) => { cikti += d; log(String(d).trimEnd()); });
  p.on("close", (kod) => ok({ kod, cikti }));
});
const bin = (...p) => path.join(kok, "node_modules", ...p);

// ── Prisma istemcisi: şema değiştiyse yeniden üret ──
// `db push --skip-generate` istemciyi güncellemez; güncel koddan sonra (yeni alanlar) eski istemci hata verir.
// Üretilen istemcinin yanına şemanın özetini yazarız; özet farklıysa ya da istemci yoksa `prisma generate` çalışır.
const semaOzet = createHash("sha256").update(readFileSync(path.join(kok, "prisma", "schema.prisma"))).digest("hex");
const istemci = path.join(kok, "node_modules", ".prisma", "client");
const ozetDosya = path.join(istemci, ".sonka-sema-ozeti");
const istemciGuncel = existsSync(path.join(istemci, "index.js")) && existsSync(ozetDosya) && readFileSync(ozetDosya, "utf8").trim() === semaOzet;
if (arg.has("--derle") || !istemciGuncel) {
  yaz("• Veritabanı istemcisi hazırlanıyor");
  const g = await calistir("prisma generate", [bin("prisma", "build", "index.js"), "generate"]);
  if (g.kod !== 0) {
    console.error(g.cikti.slice(-2000));
    console.error("Prisma istemcisi üretilemedi. Açık bir Sonka penceresi varsa kapatıp bu dosyayı tekrar açın.");
    await kapat(1);
  }
  writeFileSync(ozetDosya, semaOzet);
}

// ── Tablolar ve örnek veri ──
// [MYSQL] Tablolar canlıdakiyle aynı SQL adımlarıyla kurulur / güncellenir (prisma/sql, Türkçe harf düzeni)
yaz("• Tablolar hazırlanıyor");
let r = await calistir("kurulum (tablolar)", [path.join(kok, "cpanel", "kurulum.cjs"), "--yalniz-tablolar"]);
if (r.kod !== 0) { console.error(r.cikti.slice(-2000)); await kapat(1); }
// lib/ dosyalarının bir kısmı `import "server-only"` ile korunuyor; Next dışında bu paket hata verir. Örnek veri
// betikleri sunucu tarafında çalıştığı için scripts/server-only-bos.cjs o paketi yalnız burada boş modüle yönlendirir.
const sunucuKosulu = { NODE_OPTIONS: `${ortam.NODE_OPTIONS ?? ""} --require ${JSON.stringify(path.join(kok, "scripts", "server-only-bos.cjs"))}`.trim() };
const yuklendi = path.join(demo, "veri-yuklendi-mysql");
if (!existsSync(yuklendi)) {
  yaz("• Örnek veriler yükleniyor");
  r = await calistir("prisma/seed.ts", [bin("tsx", "dist", "cli.mjs"), "prisma/seed.ts"], sunucuKosulu);
  if (r.kod !== 0) { console.error(r.cikti.slice(-2000)); await kapat(1); }
}
// Demo verisi her açılışta çalışır; her bölüm kendi kaydı varsa atlanır. Böylece sonradan eklenen modüllerin
// (cari hesap, fatura, üretim...) örnekleri daha önce kurulmuş demo veritabanına da gelir.
r = await calistir("prisma/demo-veri.ts", [bin("tsx", "dist", "cli.mjs"), "prisma/demo-veri.ts"], sunucuKosulu);
if (r.kod !== 0) { console.error(r.cikti.slice(-2000)); await kapat(1); }
if (!existsSync(yuklendi)) writeFileSync(yuklendi, new Date().toISOString());

// ── Derleme: yalnız ilk açılışta veya kod değiştiyse ──
function enYeni(p) {
  if (!existsSync(p)) return 0;
  const s = statSync(p);
  if (!s.isDirectory()) return s.mtimeMs;
  let m = s.mtimeMs;
  for (const f of readdirSync(p)) if (f !== "node_modules" && !f.startsWith(".")) m = Math.max(m, enYeni(path.join(p, f)));
  return m;
}
const buildId = path.join(kok, ".next", "BUILD_ID");
const kaynak = Math.max(...["app", "components", "lib", "public", "middleware.ts", "instrumentation.ts", "instrumentation-node.ts", "next.config.ts", "package.json", "prisma/schema.prisma"].map((f) => enYeni(path.join(kok, f))));
if (arg.has("--derle") || !existsSync(buildId) || statSync(buildId).mtimeMs < kaynak) {
  yaz("• Uygulama derleniyor (ilk açılışta birkaç dakika sürer)");
  r = await calistir("next build", [bin("next", "dist", "bin", "next"), "build"]);
  if (r.kod !== 0) { console.error(r.cikti.slice(-3000)); await kapat(1); }
}

// ── Uygulamayı aç ──
yaz("• Uygulama açılıyor");
uygulama = spawn(process.execPath, [bin("next", "dist", "bin", "next"), "start", "-H", "127.0.0.1", "-p", String(appPort)], { cwd: kok, env: ortam, stdio: ["ignore", "pipe", "pipe"], windowsHide: true, detached: process.platform !== "win32" });
uygulama.stdout.on("data", (d) => log(String(d).trimEnd()));
uygulama.stderr.on("data", (d) => log(String(d).trimEnd()));
uygulama.on("exit", (kod) => { if (!kapaniyor) { console.error(`Uygulama kapandı (kod ${kod}). Ayrıntı: ${kayit}`); void kapat(1); } });

const yerel = `http://127.0.0.1:${appPort}`;
let hazir = false;
for (let i = 0; i < 120 && !hazir; i++) {
  await new Promise((s) => setTimeout(s, 1000));
  try { hazir = (await fetch(`${yerel}/login`)).ok; } catch { /* henüz açılmadı */ }
}
if (!hazir) { console.error("Uygulama iki dakikada açılmadı."); await kapat(1); }

yaz(`
──────────────────────────────────────────────
 Sonka demo hazır:  ${adres}

 Yönetici girişi
   E-posta : ${ayar.yoneticiEposta}
   Şifre   : ${ayar.yoneticiSifre}

 Teknisyen ve satış hesapları (şifre demo12345)
   teknisyen@ornek.local, teknisyen2@ornek.local, satis@ornek.local

 Veriler uydurmadır. Kapatmak için bu pencerede Ctrl + C.${ilkMysql && eskiPostgresVar(demo) ? `

 Eski demonun verisi (.demo\\veritabani) silinmedi. Taşımak için eski sürümde
 Ayarlar → Veritabanı ve yedek → Dışa aktar ile aldığınız dosyayı burada
 aynı sayfadaki İçe aktar ile yükleyin (şifre sorulmaz).` : ""}
──────────────────────────────────────────────`);

if (!arg.has("--tarayici-acma") && !process.env.DEMO_TARAYICI_ACMA) {
  const ac = process.platform === "win32" ? ["cmd", ["/c", "start", "", `${adres}/login`]] : process.platform === "darwin" ? ["open", [`${adres}/login`]] : ["xdg-open", [`${adres}/login`]];
  try { spawn(ac[0], ac[1], { stdio: "ignore", detached: true, windowsHide: true }).on("error", () => undefined).unref(); } catch { /* tarayıcı açılamazsa adres yukarıda yazılı */ }
}
