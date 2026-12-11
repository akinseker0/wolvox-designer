// Dolar kuru (10-urunler-hizmetler-kur.md): TCMB günlük bülteni, USD döviz satış. Her gün 10:00 ve 16:00'da
// zamanlayıcı (lib/jobs.ts) çağırır; "TCMB'den şimdi güncelle" düğmesi de aynı işlevi kullanır.
import "server-only";
import { db } from "./db";
import { n } from "./format";

/** Kuru kaydeder; dolarla alınan ürünlerin TL alış fiyatı yeni kurla yeniden hesaplanır. */
export async function applyRate(rate: number, source: "TCMB" | "MANUAL", userId: string | null, note: string | null) {
  await db.$transaction(async (tx) => {
    await tx.exchangeRate.create({ data: { date: new Date(), usdTry: rate, source, note, createdById: userId } });
    const usd = await tx.product.findMany({ where: { purchaseCurrency: "USD", purchasePriceUsd: { not: null } }, select: { id: true, purchasePriceUsd: true } });
    for (const p of usd) await tx.product.update({ where: { id: p.id }, data: { purchasePrice: Math.round(n(p.purchasePriceUsd) * rate * 10000) / 10000 } });
  });
}

/** TCMB today.xml'den USD döviz satış kuru; alınamazsa null. */
export async function tcmbUsd(): Promise<{ rate: number; bulletin: string } | null> {
  try {
    const res = await fetch("https://www.tcmb.gov.tr/kurlar/today.xml", { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const xml = await res.text();
    const usd = /<Currency[^>]*CurrencyCode="USD"[^>]*>([\s\S]*?)<\/Currency>/.exec(xml)?.[1] ?? "";
    const sell = /<ForexSelling>([\d.]+)<\/ForexSelling>/.exec(usd)?.[1];
    const bulletin = /Tarih="([\d.]+)"/.exec(xml)?.[1] ?? "";
    const rate = sell ? Number(sell) : NaN;
    return rate > 0 ? { rate, bulletin } : null;
  } catch {
    return null;
  }
}

/** TCMB'den alıp kaydeder. Aynı bülten zaten kayıtlıysa yeni satır açmaz. */
export async function updateFromTcmb(userId: string | null): Promise<number | null> {
  const r = await tcmbUsd();
  if (!r) return null;
  const note = r.bulletin ? `TCMB ${r.bulletin} bülteni` : "TCMB";
  const last = await db.exchangeRate.findFirst({ orderBy: { date: "desc" }, select: { usdTry: true, source: true, note: true } });
  if (!userId && last && last.source === "TCMB" && last.note === note && Math.abs(n(last.usdTry) - r.rate) < 0.00001) return r.rate;
  await applyRate(r.rate, "TCMB", userId, note);
  return r.rate;
}
