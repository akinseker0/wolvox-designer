// Dolar kuru (10-urunler-hizmetler-kur.md): TCMB günlük bülteni, USD döviz satış. Her gün 10:00 ve 16:00'da
// zamanlayıcı (lib/jobs.ts) çağırır; "TCMB'den şimdi güncelle" düğmesi de aynı işlevi kullanır.
import "server-only";
import { db } from "./db";
import { n } from "./format";

/** Kuru kaydeder; dolarla alınan ürünlerin TL alış fiyatı yeni kurla yeniden hesaplanır. */
export async function applyRate(rate: number, source: "TCMB" | "MANUAL", userId: string | null, note: string | null, extra?: { buyRate?: number | null; bulletinDate?: Date | null }) {
  await db.$transaction(async (tx) => {
    await tx.exchangeRate.create({ data: { date: new Date(), usdTry: rate, source, note, createdById: userId, buyRate: extra?.buyRate ?? null, bulletinDate: extra?.bulletinDate ?? null } });
    const usd = await tx.product.findMany({ where: { purchaseCurrency: "USD", purchasePriceUsd: { not: null } }, select: { id: true, purchasePriceUsd: true } });
    for (const p of usd) await tx.product.update({ where: { id: p.id }, data: { purchasePrice: Math.round(n(p.purchasePriceUsd) * rate * 10000) / 10000 } });
  });
}

const TCMB_URL = "https://www.tcmb.gov.tr/kurlar/today.xml";

/** Kurun neden alınamadığını kullanıcıya anlaşılır yazar (ağ, sertifika, TCMB'nin reddi, beklenmeyen içerik). */
function why(e: unknown): string {
  const err = e as { name?: string; message?: string; cause?: { code?: string; message?: string } };
  const code = err?.cause?.code ?? "";
  if (err?.name === "TimeoutError" || err?.name === "AbortError") return "TCMB 10 saniyede yanıt vermedi";
  if (/CERT|SSL|TLS|SELF_SIGNED|UNABLE_TO_(GET|VERIFY)/i.test(code)) return `güvenli bağlantı kurulamadı (sertifika: ${code}); bilgisayardaki virüs programı ya da kurum ağı bağlantıyı denetliyor olabilir`;
  if (/ENOTFOUND|EAI_AGAIN/.test(code)) return "TCMB adresi bulunamadı; internet bağlantısını kontrol edin";
  if (/ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|UND_ERR/.test(code)) return `TCMB'ye bağlanılamadı (${code})`;
  return (err?.cause?.message || err?.message || "bilinmeyen hata").slice(0, 160);
}

export type TcmbResult = { rate: number; buy: number | null; bulletin: string; bulletinDate: Date | null; xml?: string };

/** TCMB today.xml'den USD döviz satış kuru; alınamazsa nedenini döner. */
export async function tcmbUsdDetail(): Promise<TcmbResult | { error: string }> {
  try {
    // TCMB, tarayıcı gibi görünmeyen bazı isteklere sayfa yerine ret sayfası döndürüyor: tarayıcı başlıklarıyla isteriz.
    const res = await fetch(TCMB_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        Accept: "application/xml,text/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
    });
    if (!res.ok) return { error: `TCMB isteği reddetti (HTTP ${res.status})` };
    const xml = await res.text();
    const usd = /<Currency[^>]*CurrencyCode="USD"[^>]*>([\s\S]*?)<\/Currency>/.exec(xml)?.[1] ?? "";
    if (!usd) return { error: /<html/i.test(xml) ? "TCMB kur dosyası yerine bir uyarı sayfası döndürdü" : "TCMB yanıtında USD kuru bulunamadı" };
    const sell = /<ForexSelling>\s*([\d.,]+)\s*<\/ForexSelling>/.exec(usd)?.[1];
    const buyRaw = /<ForexBuying>\s*([\d.,]+)\s*<\/ForexBuying>/.exec(usd)?.[1];
    const bulletin = /Tarih="([\d.]+)"/.exec(xml)?.[1] ?? "";
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(bulletin);
    const bulletinDate = m ? new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00+03:00`) : null;
    const num = (x?: string) => (x ? Number(x.replace(",", ".")) : NaN);
    const rate = num(sell);
    const buy = num(buyRaw);
    return rate > 0 ? { rate, buy: buy > 0 ? buy : null, bulletin, bulletinDate, xml } : { error: "TCMB yanıtında USD satış kuru okunamadı" };
  } catch (e) {
    return { error: why(e) };
  }
}

/** Kurlar sayfası ve dövizli cari için desteklenen para birimleri. */
export const CURRENCIES = ["TRY", "USD", "EUR", "GBP", "CHF"] as const;

/** TCMB today.xml'den diğer dövizlerin (EUR, GBP, CHF...) satış/alış kurunu CurrencyRate tablosuna yazar. */
async function saveOtherCurrencies(xml: string, bulletinDate: Date | null, bulletin: string, userId: string | null) {
  const note = bulletin ? `TCMB ${bulletin} bülteni` : "TCMB";
  for (const code of CURRENCIES) {
    if (code === "TRY" || code === "USD") continue;
    const blk = new RegExp(`<Currency[^>]*CurrencyCode="${code}"[^>]*>([\\s\\S]*?)<\\/Currency>`).exec(xml)?.[1] ?? "";
    const sell = Number((/<ForexSelling>\s*([\d.,]+)\s*<\/ForexSelling>/.exec(blk)?.[1] ?? "").replace(",", "."));
    const buy = Number((/<ForexBuying>\s*([\d.,]+)\s*<\/ForexBuying>/.exec(blk)?.[1] ?? "").replace(",", "."));
    const unit = Number(/<Unit>\s*(\d+)\s*<\/Unit>/.exec(blk)?.[1] ?? "1") || 1;
    if (!(sell > 0)) continue;
    const last = await db.currencyRate.findFirst({ where: { currency: code }, orderBy: { createdAt: "desc" } });
    if (!userId && last && last.note === note && Math.abs(n(last.rate) - sell / unit) < 0.00001) continue;
    await db.currencyRate.create({ data: { currency: code, rate: sell / unit, buyRate: buy > 0 ? buy / unit : null, bulletinDate, source: "TCMB", note, createdById: userId } });
  }
}

/** Bir dövizin TL karşılığı (son satış kuru). TRY için 1; kur yoksa null. */
export async function rateOf(currency: string): Promise<number | null> {
  if (!currency || currency === "TRY") return 1;
  if (currency === "USD") {
    const r = await db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" }, select: { usdTry: true } });
    return r ? n(r.usdTry) : null;
  }
  const r = await db.currencyRate.findFirst({ where: { currency }, orderBy: { createdAt: "desc" }, select: { rate: true } });
  return r ? n(r.rate) : null;
}

/** Tüm dövizlerin son kurları (TRY=1). Sayfalarda toplu çevrim için. */
export async function allRates(): Promise<Record<string, number>> {
  const out: Record<string, number> = { TRY: 1 };
  for (const c of CURRENCIES) { if (c === "TRY") continue; const r = await rateOf(c); if (r) out[c] = r; }
  return out;
}

/** Elle döviz kuru (USD dışı). */
export async function saveManualCurrencyRate(currency: string, rate: number, userId: string, note: string | null) {
  await db.currencyRate.create({ data: { currency, rate, source: "MANUAL", note, createdById: userId } });
}

/** TCMB'den alıp kaydeder. Aynı bülten zaten kayıtlıysa yeni satır açmaz. Alınamazsa nedenini döner. */
export async function updateFromTcmb(userId: string | null): Promise<{ rate: number } | { error: string }> {
  const r = await tcmbUsdDetail();
  if ("error" in r) {
    console.warn(`[kur] TCMB kuru alınamadı: ${r.error}`);
    return r;
  }
  await saveTcmb(r, userId);
  return { rate: r.rate };
}

/** TCMB'den alınmış kuru kaydeder (diğer dövizler dahil). Zamanlayıcıda aynı bülten ikinci kez yazılmaz. */
export async function saveTcmb(r: TcmbResult, userId: string | null) {
  const note = r.bulletin ? `TCMB ${r.bulletin} bülteni` : "TCMB";
  if (r.xml) await saveOtherCurrencies(r.xml, r.bulletinDate, r.bulletin, userId).catch((e) => console.warn("[kur] diğer dövizler yazılamadı", e));
  const last = await db.exchangeRate.findFirst({ orderBy: { date: "desc" }, select: { usdTry: true, source: true, note: true } });
  if (!userId && last && last.source === "TCMB" && last.note === note && Math.abs(n(last.usdTry) - r.rate) < 0.00001) return;
  await applyRate(r.rate, "TCMB", userId, note, { buyRate: r.buy, bulletinDate: r.bulletinDate });
}
