import { parseNum } from "./numparse";
// [MÜŞTERİ 6b.11] Satır iskontosu yazımı (istemci ve sunucu aynı fonksiyonu kullanır, "server-only" yok).
//   "10"          → %10
//   "10+5"        → önce %10, kalan üzerinden %5 (zincir iskonto, toplam %14,5)
//   "50 TL", "₺50"→ satırdan 50 (belgenin para biriminde) tutar iskontosu
//   "10+50TL"     → önce %10, sonra 50 düşülür
// Sonuç satırın tek eşdeğer yüzdesidir (discountPct); yazılan metin discountText olarak saklanır, satır tutarı aynı çıkar.

const AMOUNT = /^(?:₺\s*([\d.,]+)|([\d.,]+)\s*(?:tl|₺|try)?\s*(?:tutar)?)$/i;

function num(s: string): number {
  // 1.250,50 ya da 1250.50 ya da 12,5
  const r = parseNum(s, "price");
  return r.ok && r.value != null ? r.value : NaN;
}

/** Metni eşdeğer yüzdeye çevirir; anlaşılmazsa ya da satırı eksiye düşürürse null. */
export function parseDiscount(text: string | null | undefined, gross: number): number | null {
  const raw = String(text ?? "").trim();
  if (!raw) return 0;
  const parts = raw.split("+").map((p) => p.trim()).filter(Boolean);
  if (!parts.length || parts.length > 5) return null;
  let left = gross;
  for (const p of parts) {
    const isPct = p.endsWith("%") || p.startsWith("%") || /^[\d.,]+$/.test(p);
    if (isPct) {
      const v = num(p.replace(/%/g, "").trim());
      if (!(v >= 0 && v <= 100)) return null;
      left = left * (1 - v / 100);
      continue;
    }
    const m = p.match(AMOUNT);
    if (!m || !/(tl|₺|try)/i.test(p)) return null;
    const v = num(m[1] ?? m[2]);
    if (!(v >= 0)) return null;
    left = left - v;
    if (left < -0.005) return null;
  }
  if (!(gross > 0)) return 0;
  const pct = (1 - Math.max(0, left) / gross) * 100;
  return Math.min(100, Math.max(0, Math.round(pct * 1e8) / 1e8));
}

/** Yalnız düz yüzde mi (metin saklamaya gerek yok) */
export const isPlainPct = (text: string | null | undefined) => /^\s*[\d.,]*\s*%?\s*$/.test(String(text ?? ""));
