// Teklif ve satış siparişi satırları: formdan gelen JSON'un denetimi ve belge başlığındaki döviz.
import "server-only";
import { UserError } from "./action";
import { str, num } from "./format";
import { DOC_CURRENCIES, type QLine } from "./quoteCalc";

export function parseDocLines(raw: string, vatRates: number[]): QLine[] | string {
  let arr: unknown;
  try { arr = JSON.parse(raw || "[]"); } catch { return "Satırlar okunamadı"; }
  if (!Array.isArray(arr) || arr.length > 500) return "Satırlar okunamadı";
  const out: QLine[] = [];
  for (const x of arr as Record<string, unknown>[]) {
    const name = String(x?.name ?? "").trim();
    if (!name) return "Her satırın ürün / hizmet adı olmalı";
    const quantity = Number(x.quantity), unitPrice = Number(x.unitPrice), vatRate = Number(x.vatRate), discountPct = Number(x.discountPct || 0);
    if (!(quantity > 0) || quantity > 1e9) return `"${name}" için adet sıfırdan büyük olmalı`;
    if (!(unitPrice >= 0) || unitPrice > 1e12) return `"${name}" için birim fiyat geçersiz`;
    if (!vatRates.includes(vatRate)) return `"${name}" için KDV oranı ${vatRates.join(", ")} olabilir`;
    if (!(discountPct >= 0 && discountPct <= 100)) return `"${name}" için indirim 0 ile 100 arasında olmalı`;
    out.push({ productId: typeof x.productId === "string" && x.productId ? x.productId : null, name: name.slice(0, 200), description: String(x.description ?? "").trim().slice(0, 1000) || null, quantity, unit: String(x.unit ?? "").trim().slice(0, 30) || null, unitPrice: Math.round(unitPrice * 100) / 100, vatRate, discountPct });
  }
  return out;
}

/** Belge para birimi ve kuru (TL dışında kur zorunlu). */
export function readDocCurrency(fd: FormData): { currency: string; fxRate: number | null } {
  const currency = str(fd, "currency") || "TRY";
  if (!DOC_CURRENCIES.includes(currency)) throw new UserError("Para birimini seçin");
  if (currency === "TRY") return { currency, fxRate: null };
  const fxRate = num(fd, "fxRate");
  if (!(fxRate > 0) || fxRate > 1e6) throw new UserError(`${currency} kurunu yazın (1 ${currency} kaç TL)`);
  return { currency, fxRate };
}

/** Uzun metin alanı (koşullar, not). */
export const optText = (fd: FormData, k: string, max = 2000) => str(fd, k).slice(0, max).trim() || null;
