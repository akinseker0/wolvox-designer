// [MYSQL] Demo için gömülü MariaDB: ayrı kurulum gerekmez. İlk açılışta MariaDB'nin resmî taşınabilir paketi (Windows: zip,
// Linux: tar.gz) .demo/mariadb klasörüne bir kez indirilir, sağlama toplamı (sha256) aynı yerdeki listeyle denetlenir.
// Veriler .demo/mariadb-veri'de durur; sunucu yalnız bu bilgisayardan (127.0.0.1) bağlantı kabul eder.
// Hazır bir MariaDB / MySQL klasörü kullanmak için: SONKA_DEMO_MARIADB=<klasör> (içinde bin/mariadbd ya da sbin/mariadbd).
// macOS için MariaDB taşınabilir paket yayımlamıyor: `brew install mariadb` kurulursa PATH'teki mariadbd kullanılır.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

export const SURUM = "10.11.14";
const WIN = process.platform === "win32";
const exe = (n) => (WIN ? `${n}.exe` : n);
const KAYNAK = {
  win32: { dosya: `mariadb-${SURUM}-winx64.zip`, klasor: `https://archive.mariadb.org/mariadb-${SURUM}/winx64-packages/` },
  linux: { dosya: `mariadb-${SURUM}-linux-systemd-x86_64.tar.gz`, klasor: `https://archive.mariadb.org/mariadb-${SURUM}/bintar-linux-systemd-x86_64/` },
};

function bul(kok, adlar, derinlik = 3) {
  if (!existsSync(kok)) return null;
  for (const alt of ["bin", "sbin", "usr/bin", "usr/sbin", "scripts", ""]) for (const ad of adlar) {
    const p = path.join(kok, alt, ad);
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  if (derinlik > 0) for (const d of readdirSync(kok, { withFileTypes: true })) if (d.isDirectory()) {
    const p = bul(path.join(kok, d.name), adlar, derinlik - 1);
    if (p) return p;
  }
  return null;
}
const yolda = (ad) => {
  const r = spawnSync(WIN ? "where" : "which", [ad], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() || null : null;
};

/** MariaDB programlarının bulunduğu klasörü hazırlar (gerekirse indirir). */
async function programlar(demo, yaz, log) {
  let kok = process.env.SONKA_DEMO_MARIADB || path.join(demo, "mariadb");
  let sunucu = bul(kok, [exe("mariadbd"), exe("mysqld")]);
  if (!sunucu && !process.env.SONKA_DEMO_MARIADB) {
    const k = KAYNAK[process.platform];
    if (!k || process.arch !== "x64") {
      const p = yolda("mariadbd") || yolda("mysqld");
      if (!p) throw new Error(`Bu bilgisayar için hazır MariaDB paketi yok (${process.platform}/${process.arch}). MariaDB kurun (macOS: brew install mariadb) ya da SONKA_DEMO_MARIADB ile klasörünü verin.`);
      sunucu = p; kok = path.resolve(path.dirname(p), "..");
    } else {
      yaz(`• Veritabanı programı indiriliyor (MariaDB ${SURUM}, yaklaşık 100 MB, yalnız ilk açılışta)`);
      mkdirSync(kok, { recursive: true });
      const hedef = path.join(kok, k.dosya);
      const liste = await (await fetch(`${k.klasor}sha256sums.txt`)).text().catch(() => "");
      // satır biçimi: "<sha256>  <dosya>"; dosya adının başında "*" (ikili) ya da "./" olabilir, ya da yol içerebilir
      const ad = (x) => (x ?? "").replace(/^\*/, "").replace(/^\.\//, "").split("/").pop();
      const beklenen = liste.split(/\r?\n/).map((l) => l.trim().split(/\s+/)).find((x) => ad(x[1]) === k.dosya)?.[0];
      if (!beklenen || !/^[0-9a-f]{64}$/i.test(beklenen)) throw new Error(`MariaDB sağlama listesi alınamadı (${k.klasor}). İnternet bağlantısını kontrol edin.`);
      const yanit = await fetch(`${k.klasor}${k.dosya}`);
      if (!yanit.ok || !yanit.body) throw new Error(`MariaDB indirilemedi (HTTP ${yanit.status})`);
      const toplam = Number(yanit.headers.get("content-length")) || 0;
      const h = createHash("sha256");
      let alinan = 0, son = 0;
      const sayac = new TransformStream({ transform(parca, kontrol) {
        h.update(parca); alinan += parca.length;
        const yuzde = toplam ? Math.floor((alinan / toplam) * 100) : 0;
        if (yuzde >= son + 10) { son = yuzde - (yuzde % 10); process.stdout.write(`  %${son}`); }
        kontrol.enqueue(parca);
      } });
      await pipeline(Readable.fromWeb(yanit.body.pipeThrough(sayac)), createWriteStream(`${hedef}.indiriliyor`));
      process.stdout.write("\n");
      if (h.digest("hex").toLowerCase() !== beklenen.toLowerCase()) { rmSync(`${hedef}.indiriliyor`, { force: true }); throw new Error("İndirilen MariaDB paketinin sağlama toplamı tutmadı; dosya silindi. Tekrar deneyin."); }
      renameSync(`${hedef}.indiriliyor`, hedef);
      yaz("• Veritabanı programı açılıyor");
      // Windows 10 ve üstündeki tar.exe zip'i de açar; olmazsa PowerShell
      let r = spawnSync("tar", ["-xf", hedef, "-C", kok], { stdio: "ignore", windowsHide: true });
      if (r.status !== 0 && WIN) r = spawnSync("powershell", ["-NoProfile", "-Command", `Expand-Archive -LiteralPath '${hedef}' -DestinationPath '${kok}' -Force`], { stdio: "ignore", windowsHide: true });
      if (r.status !== 0) throw new Error("MariaDB paketi açılamadı");
      rmSync(hedef, { force: true });
      sunucu = bul(kok, [exe("mariadbd"), exe("mysqld")]);
    }
  }
  if (!sunucu) throw new Error(`MariaDB sunucu programı bulunamadı (${kok})`);
  const istemci = bul(kok, [exe("mariadb"), exe("mysql")]) || yolda("mariadb") || yolda("mysql");
  const kurulum = bul(kok, [exe("mariadb-install-db"), exe("mysql_install_db")]) || yolda("mariadb-install-db");
  if (!istemci || !kurulum) throw new Error(`MariaDB programları eksik (${kok})`);
  const temel = path.resolve(path.dirname(sunucu), "..");
  const mesaj = [path.join(temel, "share", "mysql"), path.join(temel, "share")].find((p) => existsSync(path.join(p, "english")));
  // yalnız deb paketinden çıkarılmış programlar (geliştirme / test) için ek kitaplık klasörü
  const kit = [path.join(temel, "lib", "x86_64-linux-gnu"), path.join(temel, "lib")].filter((p) => existsSync(p));
  const ortam = { ...process.env, ...(WIN ? {} : { LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH, ...kit].filter(Boolean).join(":") }) };
  log(`mariadb: sunucu ${sunucu}, istemci ${istemci}, kurulum ${kurulum}`);
  return { sunucu, istemci, kurulum, temel, mesaj, ortam };
}

const portAcik = (port) => new Promise((ok) => {
  const s = net.connect({ host: "127.0.0.1", port });
  s.once("connect", () => { s.end(); ok(true); });
  s.once("error", () => ok(false));
  s.setTimeout(1500, () => { s.destroy(); ok(false); });
});

/**
 * Gömülü MariaDB'yi kurar (ilk açılışta) ve başlatır. Dönüş: bağlantı adresi ve kapatma işlevi.
 * ayar: { mariaKokSifre, dbSifre, mariaPort? } (.demo/ayarlar.json'dan; şifreler rastgele, kullanıcıya gösterilmez).
 */
export async function mariadbBaslat({ demo, ayar, ayarKaydet, bosPort, yaz, log }) {
  const p = await programlar(demo, yaz, log);
  const veri = path.join(demo, "mariadb-veri");
  const hazir = path.join(veri, ".sonka-hazir");
  // Unix soketi kısa bir yolda olmalı (en çok ~100 karakter)
  const soket = WIN ? null : path.join(os.tmpdir(), `sonka-demo-${createHash("sha1").update(veri).digest("hex").slice(0, 10)}.sock`);
  const istemci = (sql, kok = false) => {
    const args = ["--no-defaults", "--batch", "--skip-column-names", "--protocol=TCP", "--host=127.0.0.1", `--port=${ayar.mariaPort}`,
      `--user=${kok ? "root" : "sonka"}`, `--password=${kok ? ayar.mariaKokSifre : ayar.dbSifre}`, "-e", sql];
    return spawnSync(p.istemci, args, { encoding: "utf8", env: p.ortam, windowsHide: true, timeout: 30_000 });
  };
  const ping = () => istemci("SELECT 1").status === 0;

  // Önceki pencere düzgün kapanmadıysa sunucu açık kalmış olabilir: onu kullan
  if (ayar.mariaPort && existsSync(hazir) && (await portAcik(ayar.mariaPort)) && ping()) {
    log(`mariadb: önceden açık kalan sunucu kullanılıyor (port ${ayar.mariaPort})`);
    return { url: url(ayar), kapat: async () => undefined };
  }
  const ilk = !existsSync(path.join(veri, "mysql"));
  ayar.mariaPort = await bosPort(ayar.mariaPort || 33306);
  ayarKaydet();
  if (ilk) {
    yaz("• Veritabanı ilk kez kuruluyor (bir dakika sürebilir)");
    rmSync(veri, { recursive: true, force: true });
    const args = WIN
      ? [`--datadir=${veri}`, `--password=${ayar.mariaKokSifre}`, `--port=${ayar.mariaPort}`]
      : ["--no-defaults", `--basedir=${p.temel}`, `--datadir=${veri}`, "--auth-root-authentication-method=normal", "--skip-test-db",
        ...(process.getuid?.() === 0 ? ["--user=root"] : [])];
    const r = spawnSync(p.kurulum, args, { encoding: "utf8", env: p.ortam, windowsHide: true, timeout: 5 * 60_000 });
    log(`mariadb-install-db: ${r.status} ${r.stdout?.slice(-1500)} ${r.stderr?.slice(-1500)}`);
    if (r.status !== 0) throw new Error("veritabanı klasörü kurulamadı");
  }
  const args = ["--no-defaults", `--basedir=${p.temel}`, `--datadir=${veri}`, `--port=${ayar.mariaPort}`, "--bind-address=127.0.0.1",
    "--character-set-server=utf8mb4", "--collation-server=utf8mb4_turkish_ci", "--max-allowed-packet=64M", "--innodb-buffer-pool-size=128M",
    `--pid-file=${path.join(veri, "sonka.pid")}`, `--log-error=${path.join(demo, "mariadb.log")}`,
    ...(p.mesaj ? [`--lc-messages-dir=${p.mesaj}`] : []), ...(soket ? [`--socket=${soket}`] : []),
    ...(!WIN && process.getuid?.() === 0 ? ["--user=root"] : [])];
  const s = spawn(p.sunucu, args, { env: p.ortam, stdio: "ignore", windowsHide: true, detached: !WIN });
  let bitti = false;
  s.on("exit", (kod) => { bitti = true; log(`mariadb: sunucu kapandı (${kod})`); });
  for (let i = 0; i < 60 && !(await portAcik(ayar.mariaPort)); i++) {
    if (bitti) throw new Error(`veritabanı sunucusu açılamadı (ayrıntı: ${path.join(demo, "mariadb.log")})`);
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  if (!(await portAcik(ayar.mariaPort))) throw new Error("veritabanı sunucusu bir dakikada açılmadı");
  if (!existsSync(hazir)) {
    // İlk açılış: Sonka veritabanı ve kullanıcısı (yalnız bu bilgisayardan), kök şifresi
    const kokBag = WIN
      ? (sql) => istemci(sql, true)
      : (sql) => spawnSync(p.istemci, ["--no-defaults", "--batch", `--socket=${soket}`, "--user=root", "-e", sql], { encoding: "utf8", env: p.ortam, timeout: 30_000 });
    const q = (v) => v.replace(/[^A-Za-z0-9_-]/g, "");
    const sql = [
      "CREATE DATABASE IF NOT EXISTS sonka_demo CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci",
      ...["localhost", "127.0.0.1"].flatMap((h) => [
        `CREATE USER IF NOT EXISTS 'sonka'@'${h}' IDENTIFIED BY '${q(ayar.dbSifre)}'`,
        `GRANT ALL PRIVILEGES ON sonka_demo.* TO 'sonka'@'${h}'`,
        `GRANT SHUTDOWN ON *.* TO 'sonka'@'${h}'`,
      ]),
      ...(WIN ? [] : [`ALTER USER 'root'@'localhost' IDENTIFIED BY '${q(ayar.mariaKokSifre)}'`]),
      "FLUSH PRIVILEGES",
    ].join("; ");
    const r = kokBag(sql);
    log(`mariadb ilk ayar: ${r.status} ${r.stderr ?? ""}`);
    if (r.status !== 0) throw new Error("Sonka veritabanı açılamadı");
    writeFileSync(hazir, new Date().toISOString());
  }
  if (!ping()) throw new Error("veritabanına bağlanılamadı");
  return {
    url: url(ayar),
    kapat: async () => {
      if (bitti) return;
      istemci("SHUTDOWN");
      for (let i = 0; i < 30 && !bitti; i++) await new Promise((ok) => setTimeout(ok, 500));
      if (!bitti) try { s.kill(); } catch { /* kapalı */ }
    },
  };
}

const url = (ayar) => `mysql://sonka:${encodeURIComponent(ayar.dbSifre)}@127.0.0.1:${ayar.mariaPort}/sonka_demo`;

/** Eski (PostgreSQL) demonun veri klasörü var mı: yeni demoya taşınmamışsa kullanıcıya nasıl taşınacağı yazılır. */
export const eskiPostgresVar = (demo) => existsSync(path.join(demo, "veritabani", "PG_VERSION"));
export const okuJson = (f) => JSON.parse(readFileSync(f, "utf8"));
