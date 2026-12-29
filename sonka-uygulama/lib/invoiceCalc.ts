// Fatura hesabı (istemci ve sunucu aynı fonksiyonu kullanır). "server-only" yok.
//
// Wolvox FATURA / FATURAHR karşılığı:
//   satır tutarı   = miktar × fiyat × (1 − ind%)                      (KPB_TOPLAM_TUTAR, satır iskontosu)
//   genel iskonto  = oran ya da tutar; satırlara KDV hariç tutarları oranında dağıtılır (ISK_ORAN_ALT / TOPLAM_ISK_FAT)
//   KDV            = (satır tutarı − genel iskonto payı) × KDV%       (KDV iskontolu matrah üzerinden)
//   tevkifat       = KDV × tevkifat oranı (7/10 → 0,7)                 (TEVKIFAT_ORANI; alıcı bu kısmı vergi dairesine öder)
//   ödenecek       = KDV dahil toplam − tevkifat
// Tutarlar belgenin para birimindedir; TL karşılığı için fxRate ile çarpılır (lib/invoice-lines.ts).
import type { QLine } from "./quoteCalc";

export type InvLine = QLine & {
  source?: string | null;
  exemptionCode?: string | null; // KDV istisna kodu (KDV %0 satırda)
  withholdingCode?: string | null; // GİB tevkifat kodu
  withholdingRate?: number | null; // 0..1
  costCenterId?: string | null;
  projectId?: string | null;
  gtip?: string | null; // ihracatta gümrük tarife no
  qty2?: number | null; // [MÜŞTERİ 7a.12] ikinci birimde miktar (quantity = qty2 × ürünün çarpanı)
  unit2?: string | null; // ikinci birimin adı (ör. Koli)
  discountText?: string | null; // [MÜŞTERİ 6b.11] yazılan iskonto ("10+5", "50 TL"); discountPct bunun eşdeğer yüzdesi
  serials?: string | null; // seri / lot izlenen üründe seri ya da lot numaraları (virgül / satır ayrılı)
};
export type InvDiscount = { discountPct?: number | null; discountAmount?: number | null };

const r2 = (v: number) => Math.round(v * 100) / 100;

export function invCalc(lines: InvLine[], d: InvDiscount = {}) {
  const base = lines.map((l) => r2((l.quantity || 0) * (l.unitPrice || 0) * (1 - (l.discountPct || 0) / 100)));
  const subtotal = r2(base.reduce((a, x) => a + x, 0));
  const pct = Math.min(100, Math.max(0, Number(d.discountPct) || 0));
  const discount = Math.min(subtotal, r2(Number(d.discountAmount) > 0 ? Number(d.discountAmount) : (subtotal * pct) / 100));
  // payı orantılı dağıt; kuruş farkı en büyük satıra
  const shares = base.map((b) => (subtotal > 0 ? r2((discount * b) / subtotal) : 0));
  const diff = r2(discount - shares.reduce((a, x) => a + x, 0));
  if (diff && shares.length) { const i = base.indexOf(Math.max(...base)); shares[i] = r2(shares[i] + diff); }
  const rows = lines.map((l, i) => {
    const net = r2(base[i] - shares[i]);
    const vat = r2((net * (l.vatRate || 0)) / 100);
    const wr = l.withholdingCode && Number(l.withholdingRate) > 0 ? Math.min(1, Number(l.withholdingRate)) : 0;
    const withholding = r2(vat * wr);
    return { amount: base[i], share: shares[i], net, vat, withholding, gross: r2(net + vat) };
  });
  const net = r2(rows.reduce((a, x) => a + x.net, 0));
  const vat = r2(rows.reduce((a, x) => a + x.vat, 0));
  const withholding = r2(rows.reduce((a, x) => a + x.withholding, 0));
  const total = r2(net + vat);
  return { rows, subtotal, discount, net, vat, withholding, total, payable: r2(total - withholding) };
}

const r4 = (v: number) => Math.round(v * 10000) / 10000;

/** KDV dahil birim fiyatı ekranda göstermek için (KDV hariç fiyat × (1 + KDV%)), 4 hane. */
export function grossUnit(unitPrice: number, vatRate: number) {
  return r4((unitPrice || 0) * (1 + (vatRate || 0) / 100));
}

/** [Wolvox KDV_DURUMU = dahil] KDV dahil yazılan birim fiyattan faturanın sakladığı KDV hariç birim fiyatı bulur (Decimal(14,4), 4 hane).
 *  Hesap değişmez (invCalc): satır toplamı (KDV dahil) miktar × dahil fiyat × (1 − ind%) çıksın diye düz bölümün ±0,005 yakınındaki
 *  4 haneli fiyatlar denenir. KDV matrahtan yuvarlandığı için bazı toplamlara hiçbir fiyatla ulaşılamaz (ör. %20'de 0,99);
 *  o zaman düz bölüm kalır ve toplam 1 kuruş farklı çıkar. */
export function netFromGross(gross: number, vatRate: number, quantity: number, discountPct = 0) {
  const p0 = r4((gross || 0) / (1 + (vatRate || 0) / 100));
  if (!(vatRate > 0) || !(quantity > 0) || !(gross > 0)) return p0;
  const target = r2(quantity * gross * (1 - (discountPct || 0) / 100));
  const hit = (p: number) => invCalc([{ name: "", quantity, unitPrice: p, vatRate, discountPct: discountPct || 0 }]).rows[0].gross === target;
  if (hit(p0)) return p0;
  for (let k = 1; k <= 50; k++) for (const p of [r4(p0 + k / 10000), r4(p0 - k / 10000)]) if (p >= 0 && hit(p)) return p;
  return p0;
}

/** [2026-12-29 prova] Belgeden (mağaza satışı, servis, sipariş) faturaya aktarımda KDV hariç birim fiyatları (4 hane) seçer:
 *  her satırın KDV dahil tutarı belgedekiyle (targets[i]) aynı çıksın, fatura toplamı belgenin toplamıyla (total) aynı olsun.
 *  Önce her satır kendi tutarına oturtulur (düz bölümün yakınındaki 4 haneli fiyatlar denenir); genel indirim varsa (sipariş)
 *  indirimin KDV hariç tutarı kuruş kuruş denenir; toplam hâlâ tutmazsa bir satırın fiyatı oynatılarak fark o satıra verilir.
 *  KDV satır matrahından kuruşa yuvarlandığı için (GİB) tek satırlı belgede bazı KDV dahil tutarlara hiçbir fiyatla ulaşılamaz
 *  (%20'de 6k+3 kuruşla biten tutarlar, ör. 0,99 / 99,99 TL): o zaman toplam en yakın değerde, 1 kuruş farklı kalır. */
export function fitToTargets(lines: InvLine[], targets: number[], d: InvDiscount = {}, total?: number): { lines: InvLine[]; discountAmount: number | null; diff: number } {
  const want = r2(total ?? targets.reduce((a, x) => a + x, 0));
  const out = lines.map((l) => ({ ...l }));
  // fiyat adımı: 1/10000; satır matrahını ±2,5 kuruş oynatacak kadar aranır
  const span = (l: InvLine) => Math.min(3000, Math.max(50, Math.ceil(0.025 / (0.0001 * Math.max(1e-6, (l.quantity || 0) * (1 - (l.discountPct || 0) / 100))))));
  const near = (p0: number, l: InvLine, ok: (p: number) => boolean) => {
    if (ok(p0)) return p0;
    for (let k = 1, K = span(l); k <= K; k++) for (const p of [r4(p0 + k / 10000), r4(p0 - k / 10000)]) if (p >= 0 && ok(p)) return p;
    return null;
  };
  // ulaşılamayan satır tutarında iki komşu (1 kuruş eksik / fazla) fiyat; toplamı tutturmak için ikincisi de denenir
  const alt = new Map<number, number>();
  out.forEach((l, i) => {
    if (!(l.quantity > 0) || targets[i] == null) return;
    const g = (p: number) => invCalc([{ ...l, unitPrice: p }]).rows[0].gross;
    const hit = near(l.unitPrice, l, (p) => g(p) === r2(targets[i]));
    if (hit != null) { l.unitPrice = hit; return; }
    const lo = near(l.unitPrice, l, (p) => g(p) === r2(targets[i] - 0.01)), hi = near(l.unitPrice, l, (p) => g(p) === r2(targets[i] + 0.01));
    const [a, b] = lo != null && hi != null && Math.abs(hi - l.unitPrice) < Math.abs(lo - l.unitPrice) ? [hi, lo] : [lo ?? hi, lo != null ? hi : null];
    if (a != null) l.unitPrice = a;
    if (b != null) alt.set(i, b);
  });
  let disc = Number(d.discountAmount) > 0 ? r2(Number(d.discountAmount)) : null;
  const tot = (ls: InvLine[], dd: number | null) => invCalc(ls, { discountPct: dd == null ? d.discountPct : null, discountAmount: dd }).total;
  if (tot(out, disc) !== want && disc != null) {
    for (let k = 1; k <= 5; k++) {
      const c = [r2(disc + k / 100), r2(disc - k / 100)].find((x) => x > 0 && tot(out, x) === want);
      if (c != null) { disc = c; break; }
    }
  }
  const absorb = () => {
    const order = out.map((l, i) => ({ i, b: (l.quantity || 0) * (l.unitPrice || 0) })).sort((a, b) => b.b - a.b);
    for (const { i } of order) {
      const l = out[i];
      if (!(l.quantity > 0)) continue;
      const hit = near(l.unitPrice, l, (p) => tot(out.map((x, k) => (k === i ? { ...x, unitPrice: p } : x)), disc) === want);
      if (hit != null) { l.unitPrice = hit; return true; }
    }
    return false;
  };
  if (tot(out, disc) !== want && !absorb()) {
    // ulaşılamayan satırı öbür komşusuna çevirip farkı başka satıra vermeyi dene
    for (const [i, p] of alt) {
      const keep = out[i].unitPrice;
      out[i].unitPrice = p;
      if (tot(out, disc) === want || absorb()) break;
      out[i].unitPrice = keep;
    }
  }
  return { lines: out, discountAmount: disc, diff: r2(want - tot(out, disc)) };
}

/** Tevkifat oranını "7/10" biçiminde yazar. */
export function fracText(rate: number | null | undefined) {
  const r = Number(rate) || 0;
  if (!r) return "";
  for (const den of [10, 100]) { const num = Math.round(r * den); if (Math.abs(num / den - r) < 0.00001) return `${num}/${den}`; }
  return String(r);
}

/** Varsayılan KDV oranları (Ayarlar > Fatura tanımları boşken). */
export const DEFAULT_VAT_RATES = [0, 1, 10, 20];
