"use client";
import { parseDiscount } from "@/lib/discount";

type L = { quantity: number; unitPrice: number; discountPct: number; discountText?: string | null };

/** Satırın yazılı iskontosundan eşdeğer yüzdeyi çıkarır; miktar ya da fiyat değişince tutar iskontosu aynı tutarda kalır. */
export function discFix(l: L): Pick<L, "discountPct"> {
  if (l.discountText == null) return { discountPct: l.discountPct };
  const pct = parseDiscount(l.discountText, (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0));
  return { discountPct: pct ?? l.discountPct };
}

/** [MÜŞTERİ 6b.11] İskonto kutusu: 10 (yüzde), 10+5 (zincir), 50 TL (tutar), 10+50TL. */
export function DiscInput({ line, onChange }: { line: L; onChange: (p: Partial<L>) => void }) {
  const text = line.discountText ?? (line.discountPct ? String(Math.round(line.discountPct * 100) / 100) : "");
  const bad = line.discountText != null && parseDiscount(line.discountText, (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0)) == null;
  const eq = line.discountText && !/^\s*[\d.,]*\s*%?\s*$/.test(line.discountText) && !bad ? `= %${(Math.round(line.discountPct * 100) / 100).toLocaleString("tr-TR")}` : "";
  return (
    <span>
      <input value={text} onChange={(e) => onChange({ discountText: e.target.value })} placeholder="%" inputMode="text"
        title="Yüzde (10), zincir (10+5) ya da tutar (50 TL) yazın" style={bad ? { borderColor: "var(--red, #dc2626)" } : undefined} />
      {bad ? <span className="small neg">anlaşılmadı</span> : eq ? <span className="small muted">{eq}</span> : null}
    </span>
  );
}
