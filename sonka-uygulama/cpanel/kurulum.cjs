// Veritabanı kurulumu ve güncellemesi: node uygulama/kurulum.cjs  (ya da cPanel → Run JS script → kurulum)
// - uygulama/sql klasöründeki henüz uygulanmamış adımları sırayla uygular (her biri tek işlemde; hata olursa o adım geri alınır)
// - ardından başlangıç verisini ekler (roller, merkez kasa/depo, birimler, ilk yönetici). Tekrar çalıştırmak güvenlidir.
// Kaynak klasörden de çalışır (kendi sunucuya kurulum, sunucu/kur.sh): node cpanel/kurulum.cjs → prisma/sql ve prisma/seed.ts kullanılır.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
require("./ortam.cjs")(path.join(__dirname, ".."));
const { PrismaClient } = require("@prisma/client");

const db = new PrismaClient();
const pakette = fs.existsSync(path.join(__dirname, "sql"));
const SQL_DIR = pakette ? path.join(__dirname, "sql") : path.join(__dirname, "..", "prisma", "sql");
const TABLO = '"_sonka_kurulum"';

function parcala(sql) {
  return sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.split(/\r?\n/).filter((l) => !/^\s*--/.test(l)).join("\n").trim())
    .filter(Boolean);
}

async function main() {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ${TABLO} ("ad" TEXT PRIMARY KEY, "tarih" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  const yapilan = new Set((await db.$queryRawUnsafe(`SELECT "ad" FROM ${TABLO}`)).map((r) => r.ad));
  const adimlar = fs.readdirSync(SQL_DIR).filter((f) => /^\d+_[\w-]+\.sql$/.test(f)).sort();
  if (yapilan.size === 0) {
    const [{ var: tabloVar }] = await db.$queryRawUnsafe(`SELECT to_regclass('"User"') IS NOT NULL AS "var"`);
    if (tabloVar) {
      // Tablolar elle (prisma db push) kurulmuş: ilk adımı yapılmış say.
      await db.$executeRawUnsafe(`INSERT INTO ${TABLO} ("ad") VALUES ($1)`, adimlar[0]);
      yapilan.add(adimlar[0]);
      console.log(`Var olan tablolar bulundu; ${adimlar[0]} yapılmış sayıldı.`);
    }
  }
  let n = 0;
  for (const ad of adimlar) {
    if (yapilan.has(ad)) continue;
    const komutlar = parcala(fs.readFileSync(path.join(SQL_DIR, ad), "utf8"));
    process.stdout.write(`${ad} uygulanıyor (${komutlar.length} komut)… `);
    await db.$transaction(async (tx) => {
      for (const k of komutlar) await tx.$executeRawUnsafe(k);
      await tx.$executeRawUnsafe(`INSERT INTO ${TABLO} ("ad") VALUES ($1)`, ad);
    }, { timeout: 600000, maxWait: 60000 });
    console.log("tamam");
    n++;
  }
  console.log(n ? `${n} veritabanı adımı uygulandı.` : "Veritabanı güncel.");
}

main()
  .then(() => db.$disconnect())
  .then(() => {
    const kok = path.join(__dirname, "..");
    const args = pakette ? [path.join(__dirname, "seed.cjs")] : [path.join(kok, "node_modules/tsx/dist/cli.mjs"), path.join(kok, "prisma/seed.ts")];
    const r = spawnSync(process.execPath, args, { stdio: "inherit", env: process.env, cwd: kok });
    if (r.status !== 0) process.exit(r.status ?? 1);
    console.log("Kurulum bitti. Uygulamayı yeniden başlatın (cPanel: Restart, kendi sunucu: systemctl restart sonka).");
  })
  .catch(async (e) => {
    console.error("Kurulum hatası:", e.message || e);
    await db.$disconnect();
    process.exit(1);
  });
