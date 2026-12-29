/** Teklif hesabı (07-teklifler.md): istemci ve sunucu aynı fonksiyonu kullanır.
 *  satır tutarı = adet × birim fiyat × (1 − ind%/100); KDV dahil modda KDV hariç = tutar / (1 + kdv/100).
 *  Ara toplam = Σ KDV hariç; KDV = Σ satır KDV'si; Genel toplam = ara toplam + KDV − genel indirim. */
export type QLine = { productId?: string | null; name: string; description?: string | null; quantity: number; unit?: string | null; unitPrice: number; vatRate: number; discountPct: number };
export const VAT_RATES = [0, 1, 10, 20];
export const DOC_CURRENCIES = ["TRY", "USD", "EUR", "GBP", "CHF"];
export const QUOTE_STATUS: Record<string, string> = { DRAFT: "Taslak", SENT: "Gönderildi", ACCEPTED: "Kabul edildi", REJECTED: "Reddedildi" };
export const QUOTE_BADGE: Record<string, string> = { DRAFT: "b-CENTER", SENT: "b-ASSIGNED", ACCEPTED: "b-COMPLETED", REJECTED: "b-CANCELLED" };

const r2 = (v: number) => Math.round(v * 100) / 100;

/** [MÜŞTERİ 2026-12-29] İskonto yüzde girilir; düşen tutar tek yerde hesaplanır ve kuruşa yuvarlanır (istemci ve sunucu aynı). */
export const pctAmount = (base: number, pct: number) => r2((base || 0) * (pct || 0) / 100);
/** Yüzde metni: boş → null; 0-100 arası, en çok iki ondalık; değilse hata metni. */
export function parsePct(raw: string | null | undefined): { pct: number | null; err?: string } {
  const t = String(raw ?? "").trim().replace(",", ".");
  if (!t) return { pct: null };
  if (!/^\d+(\.\d+)?$/.test(t)) return { pct: null, err: "İskonto yüzde olarak bir sayı olmalı" };
  if (/\.\d{3,}$/.test(t.replace(/0+$/, ""))) return { pct: null, err: "İskonto yüzdesinde virgülden sonra en çok iki hane olabilir" };
  const v = Number(t);
  if (v > 100) return { pct: null, err: "İskonto yüzde 100'den büyük olamaz" };
  return { pct: v };
}

export function lineCalc(l: QLine, incl: boolean) {
  const amount = r2((l.quantity || 0) * (l.unitPrice || 0) * (1 - (l.discountPct || 0) / 100));
  const net = incl ? r2(amount / (1 + l.vatRate / 100)) : amount;
  const vat = incl ? r2(amount - net) : r2(net * l.vatRate / 100);
  return { amount, net, vat, gross: r2(net + vat) };
}

export function quoteCalc(lines: QLine[], incl: boolean, generalDiscount: number) {
  const rows = lines.map((l) => lineCalc(l, incl));
  const subtotal = r2(rows.reduce((s, x) => s + x.net, 0));
  const vat = r2(rows.reduce((s, x) => s + x.vat, 0));
  return { rows, subtotal, vat, discount: r2(generalDiscount || 0), total: r2(subtotal + vat - (generalDiscount || 0)) };
}

/** Fiyatı belge para birimine ve KDV moduna çevirir (kurlar: 1 birim döviz = kaç TL). Kur yoksa null. */
export function convertPrice(p: { price: number; currency: string; incl: boolean }, vatRate: number, to: { currency: string; incl: boolean }, rates: Record<string, number>) {
  let v = p.price;
  if (p.currency !== to.currency) {
    const from = p.currency === "TRY" ? 1 : rates[p.currency] ?? 0, dest = to.currency === "TRY" ? 1 : rates[to.currency] ?? 0;
    if (!(from > 0 && dest > 0)) return null;
    v = (v * from) / dest;
  }
  if (p.incl !== to.incl) v = to.incl ? v * (1 + vatRate / 100) : v / (1 + vatRate / 100);
  return Math.round(v * 100) / 100;
}
