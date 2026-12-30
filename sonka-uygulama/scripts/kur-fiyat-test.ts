// Kura göre fiyat güncelleme hesabı (lib/fxPlan.ts). Çalıştırma: npx tsx scripts/kur-fiyat-test.ts
import assert from "node:assert/strict";
import { planSalePrices, planGroups } from "../lib/fxPlan";

let ok = 0;
const t = (name: string, fn: () => void) => { fn(); ok++; console.log("✓", name); };
const at = (s: string) => new Date(`2026-12-${s}:00+03:00`);
const rates = [{ at: at("20T10:00"), rate: 50 }, { at: at("28T10:00"), rate: 51 }, { at: at("30T10:00"), rate: 52 }];
const P = (id: string, sale: number, created = at("21T09:00")) => ({ id, name: `Uydurma ${id}`, code: id, salePrice: sale, createdAt: created });

t("satış fiyatı, son girildiği andaki kura göre oranlanır", () => {
  const last = new Map([["a", at("21T12:00")], ["b", at("29T08:00")]]);
  const plan = planSalePrices(52, [P("a", 1000), P("b", 1020)], last, rates);
  assert.deepEqual(plan.rows.map((r) => [r.id, r.baseRate, r.next]), [["a", 50, 1040], ["b", 51, 1040]]);
  assert.deepEqual(planGroups(plan), [{ from: 50, count: 1 }, { from: 51, count: 1 }]);
});

t("art arda basmak fiyatı ikinci kez değiştirmez", () => {
  // ilk basışta 30.12 10:05'te güncellendi (kayıt anı yeni kurdan sonra)
  const plan = planSalePrices(52, [P("a", 1040)], new Map([["a", at("30T10:05")]]), rates);
  assert.equal(plan.rows.length, 0); assert.equal(plan.same, 1);
});

t("arada çalışan günlük kur çekimi oranı bozmaz", () => {
  // fiyat 50 kurla girildi; 28'inde ve 30'unda kur kendiliğinden alındı, fiyat değişmedi: oran hâlâ 50'ye göre
  const plan = planSalePrices(52, [P("a", 500)], new Map([["a", at("20T11:00")]]), rates);
  assert.equal(plan.rows[0].next, 520);
});

t("fiyat geçmişi yoksa kartın açıldığı anın kuru; kur kaydı yoksa dokunulmaz", () => {
  const plan = planSalePrices(52, [P("a", 255, at("28T12:00")), P("b", 100, at("19T00:00"))], new Map(), rates);
  assert.deepEqual(plan.rows.map((r) => [r.id, r.next]), [["a", 260]]);
  assert.equal(plan.unknown, 1);
});

t("kur düşünce fiyat da düşer; kuruş yuvarlanır", () => {
  const plan = planSalePrices(49.8765, [P("a", 1234.56)], new Map([["a", at("30T11:00")]]), rates);
  assert.equal(plan.rows[0].next, Math.round((1234.56 * 49.8765 / 52) * 100) / 100);
});

console.log(`\n${ok} test geçti`);
