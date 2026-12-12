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

export type TcmbResult = { rate: number; buy: number | null; bulletin: string; bulletinDate: Date | null };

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
    return rate > 0 ? { rate, buy: buy > 0 ? buy : null, bulletin, bulletinDate } : { error: "TCMB yanıtında USD satış kuru okunamadı" };
  } catch (e) {
    return { error: why(e) };
  }
}

/** TCMB'den alıp kaydeder. Aynı bülten zaten kayıtlıysa yeni satır açmaz. Alınamazsa nedenini döner. */
export async function updateFromTcmb(userId: string | null): Promise<{ rate: number } | { error: string }> {
  const r = await tcmbUsdDetail();
  if ("error" in r) {
    console.warn(`[kur] TCMB kuru alınamadı: ${r.error}`);
    return r;
  }
  const note = r.bulletin ? `TCMB ${r.bulletin} bülteni` : "TCMB";
  const last = await db.exchangeRate.findFirst({ orderBy: { date: "desc" }, select: { usdTry: true, source: true, note: true } });
  if (!userId && last && last.source === "TCMB" && last.note === note && Math.abs(n(last.usdTry) - r.rate) < 0.00001) return { rate: r.rate };
  await applyRate(r.rate, "TCMB", userId, note, { buyRate: r.buy, bulletinDate: r.bulletinDate });
  return { rate: r.rate };
}
