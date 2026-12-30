// [MÜŞTERİ 2026-12-30] "Kura göre fiyat güncelle" (Stok maliyeti): dolarla alınan kartların satış fiyatı kurla oranlanır.
// Oran, satış fiyatının son girildiği / son güncellendiği andaki kura göredir: fiyat 50 kurla girildiyse ve kur 52 olduysa
// fiyat 52/50 katına çıkar. Güncellemede fiyat geçmişine yeni kayıt yazıldığı için düğmeye art arda basmak fiyatı
// ikinci kez değiştirmez; arada çalışan günlük kur çekimi de oranı bozmaz (o an fiyat değişmemiştir).
// Ortalama maliyet ve geçmiş hareketlerin birim maliyeti değişmez.

export type PlanProduct = { id: string; name: string; code: string | null; salePrice: number; createdAt: Date };
export type PlanRow = { id: string; name: string; code: string | null; old: number; next: number; baseRate: number };
export type Plan = { rate: number; rows: PlanRow[]; same: number; unknown: number };

/** rates: kur kayıtları (createdAt, kur), her sırada. lastSale: ürünün son satış fiyatı değişikliğinin zamanı. */
export function planSalePrices(rate: number, products: PlanProduct[], lastSale: Map<string, Date>, rates: { at: Date; rate: number }[]): Plan {
  const rs = [...rates].sort((a, b) => a.at.getTime() - b.at.getTime());
  const rateAt = (t: Date) => {
    let lo = 0, hi = rs.length - 1, hit = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (rs[m].at.getTime() <= t.getTime()) { hit = m; lo = m + 1; } else hi = m - 1; }
    return hit >= 0 ? rs[hit].rate : null;
  };
  const rows: PlanRow[] = [];
  let same = 0, unknown = 0;
  for (const p of products) {
    const base = rateAt(lastSale.get(p.id) ?? p.createdAt);
    if (!base || !(base > 0)) { unknown++; continue; }
    const next = Math.round(((p.salePrice * rate) / base) * 100) / 100;
    if (Math.abs(next - p.salePrice) < 0.005) { same++; continue; }
    rows.push({ id: p.id, name: p.name, code: p.code, old: p.salePrice, next, baseRate: base });
  }
  return { rate, rows, same, unknown };
}

/** Onay kutusu için: hangi kurdan kaç ürün geçiyor. */
export function planGroups(plan: Plan): { from: number; count: number }[] {
  const m = new Map<number, number>();
  for (const r of plan.rows) m.set(r.baseRate, (m.get(r.baseRate) ?? 0) + 1);
  return [...m.entries()].map(([from, count]) => ({ from, count })).sort((a, b) => b.count - a.count);
}
