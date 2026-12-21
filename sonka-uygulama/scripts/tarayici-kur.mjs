// [2026-12-21] Servis fişi PDF'i için tarayıcıyı (chrome-headless-shell, .puppeteerrc.cjs) kurar. npm'in betik politikası
// puppeteer'ın kendi kurulum betiğini atlayabildiği için bu adım ayrı: `npm install` sonrasında (postinstall) ve demo açılırken çalışır.
// Hiçbir durumda hata vermez: puppeteer yoksa, tarayıcı zaten kuruluysa ya da indirme başarısız olursa yalnız bilgi yazar;
// tarayıcı yoksa uygulama PDF yerine "Yazdır / PDF kaydet" sayfasını açar.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bilgi = (m) => console.log(`[pdf tarayıcısı] ${m}`);
try {
  if (process.env.PDF_TARAYICI === "kapali" || process.env.PUPPETEER_SKIP_DOWNLOAD) process.exit(0);
  if (process.env.PDF_CHROME_PATH) { bilgi("PDF_CHROME_PATH verilmiş; indirme yok"); process.exit(0); }
  const kur = path.join(kok, "node_modules", "puppeteer", "install.mjs");
  if (!existsSync(kur)) { bilgi("puppeteer kurulu değil; PDF yerine yazdırma sayfası kullanılır"); process.exit(0); }
  let var_ = false;
  try {
    const giris = createRequire(path.join(kok, "package.json")).resolve("puppeteer");
    const mod = await import(pathToFileURL(giris).href);
    const p = mod.default ?? mod;
    const yol = await p.executablePath?.({ headless: "shell" });
    var_ = !!yol && existsSync(yol);
  } catch { var_ = false; }
  if (var_) process.exit(0);
  bilgi("tarayıcı indiriliyor (yalnız ilk kurulumda, yaklaşık 100 MB)...");
  const r = spawnSync(process.execPath, [kur], { cwd: kok, stdio: "inherit", timeout: 10 * 60_000, env: process.env });
  bilgi(r.status === 0 ? "kuruldu" : "indirilemedi; PDF yerine yazdırma sayfası kullanılır (sonra `node scripts/tarayici-kur.mjs` ile yeniden denenebilir)");
} catch (e) {
  bilgi(`atlandı: ${e instanceof Error ? e.message : e}`);
}
process.exit(0);
