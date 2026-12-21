import "server-only";
// [2026-12-21] Sunucuda çizilmiş servis fişi HTML'ini (lib/xsltServer.ts) puppeteer ile PDF dosyasına çevirir.
// puppeteer isteğe bağlı paket (package.json optionalDependencies): kurulumda tarayıcı (chrome-headless-shell) indirilemezse ya da
// sunucuda tarayıcı çalışmazsa bu modül null döner ve çağıran "Yazdır / PDF kaydet" sayfasına düşer; uygulama çökmez.
//
// Güvenlik ve sınırlar:
// - Sayfada JavaScript kapalı, data: dışındaki her istek (ağ, dosya) engellenir; HTML yalnız çizilir.
// - Aynı anda en çok PDF_MAX_PARALEL (2) PDF; fazlası sırada bekler (en çok 20 sn), sonra yazdırma sayfasına düşer.
// - Sayfa başına 20 sn süre sınırı; tarayıcı tek süreç, sayfa bitince kapanır, 5 dk boşta kalınca tarayıcı kapanır.
// - Tarayıcının JS belleği ve süreç sayısı sınırlı (--js-flags, --renderer-process-limit).
// Ayarlar (.env, isteğe bağlı): PDF_CHROME_PATH (tarayıcı yolu), PDF_CHROME_NO_SANDBOX=1 (yalnız kök kullanıcıyla çalışan,
// başka yolu olmayan sunucularda; korumalı alanı kapatır), PDF_TARAYICI=kapali (hiç denemez, hep yazdırma sayfası).

type Browser = { newPage(): Promise<Page>; close(): Promise<void>; connected: boolean; on(ev: "disconnected", fn: () => void): void };
type Page = {
  setJavaScriptEnabled(v: boolean): Promise<void>;
  setRequestInterception(v: boolean): Promise<void>;
  on(ev: "request", fn: (r: { url(): string; abort(): Promise<void>; continue(): Promise<void> }) => void): void;
  setContent(html: string, o: { waitUntil: "load"; timeout: number }): Promise<void>;
  pdf(o: Record<string, unknown>): Promise<Uint8Array>;
  close(): Promise<void>;
};

const MAX_PARALLEL = Math.max(1, Math.min(4, Number(process.env.PDF_MAX_PARALEL) || 2));
const PAGE_TIMEOUT = 20_000;
const QUEUE_TIMEOUT = 20_000;
const IDLE_CLOSE = 5 * 60_000;
const MAX_HTML = 5_000_000;

let browser: Promise<Browser | null> | null = null;
let failedAt = 0;
let idle: ReturnType<typeof setTimeout> | undefined;
let running = 0;
const waiting: (() => void)[] = [];

async function launch(): Promise<Browser | null> {
  if (process.env.PDF_TARAYICI === "kapali") return null;
  // Tarayıcı açılamadıysa 10 dk boyunca yeniden denenmez (her istekte bekletmesin)
  if (failedAt && Date.now() - failedAt < 10 * 60_000) return null;
  try {
    // Değişken adla: puppeteer kurulu değilse derleme bozulmaz, burada yakalanır
    const name = "puppeteer";
    const mod = (await import(/* webpackIgnore: true */ name)) as { default?: { launch: (o: Record<string, unknown>) => Promise<Browser> }; launch?: (o: Record<string, unknown>) => Promise<Browser> };
    const p = mod.default ?? mod;
    if (!p.launch) throw new Error("puppeteer yok");
    const b = await p.launch({
      headless: "shell",
      executablePath: process.env.PDF_CHROME_PATH || undefined,
      timeout: 30_000,
      args: [
        ...(process.env.PDF_CHROME_NO_SANDBOX === "1" ? ["--no-sandbox", "--disable-setuid-sandbox"] : []),
        "--disable-dev-shm-usage", "--disable-gpu", "--disable-extensions", "--no-first-run", "--disable-background-networking",
        "--renderer-process-limit=2", "--js-flags=--max-old-space-size=256",
      ],
    });
    b.on("disconnected", () => { browser = null; });
    failedAt = 0;
    return b;
  } catch (e) {
    failedAt = Date.now();
    console.warn(`[pdf] tarayıcı açılamadı, PDF yerine yazdırma sayfası kullanılacak: ${e instanceof Error ? e.message.split("\n")[0] : e}`);
    return null;
  }
}

async function slot(): Promise<boolean> {
  if (running < MAX_PARALLEL) { running++; return true; }
  return new Promise((resolve) => {
    const go = () => { clearTimeout(t); running++; resolve(true); };
    const t = setTimeout(() => { const i = waiting.indexOf(go); if (i >= 0) waiting.splice(i, 1); resolve(false); }, QUEUE_TIMEOUT);
    waiting.push(go);
  });
}
function release() {
  running--;
  waiting.shift()?.();
}

/** HTML'i A4 PDF'e çevirir. Tarayıcı yoksa, sıra dolduysa ya da süre aşıldıysa null (çağıran yazdırma sayfasına düşer). */
export async function htmlToPdf(html: string): Promise<Buffer | null> {
  if (html.length > MAX_HTML) return null;
  if (!(await slot())) return null;
  clearTimeout(idle);
  let page: Page | null = null;
  try {
    browser ??= launch();
    const b = await browser;
    if (!b) { browser = null; return null; }
    page = await b.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (r) => { void (r.url().startsWith("data:") ? r.continue() : r.abort()); });
    const work = (async () => {
      await page!.setContent(html, { waitUntil: "load", timeout: PAGE_TIMEOUT });
      // Tasarım @page ile kenar boşluğu verdiyse o geçerli; vermediyse 10 mm
      const m = /@page[^{]*\{[^}]*margin/i.test(html) ? undefined : { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" };
      return page!.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, ...(m ? { margin: m } : {}), timeout: PAGE_TIMEOUT });
    })();
    const pdf = await Promise.race([work, new Promise<null>((r) => setTimeout(() => r(null), PAGE_TIMEOUT + 2_000))]);
    return pdf ? Buffer.from(pdf) : null;
  } catch (e) {
    console.warn(`[pdf] PDF üretilemedi: ${e instanceof Error ? e.message.split("\n")[0] : e}`);
    return null;
  } finally {
    if (page) await page.close().catch(() => undefined);
    release();
    if (!running) idle = setTimeout(() => { const b = browser; browser = null; void b?.then((x) => x?.close()).catch(() => undefined); }, IDLE_CLOSE);
  }
}
