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

/** Tevkifat oranını "7/10" biçiminde yazar. */
export function fracText(rate: number | null | undefined) {
  const r = Number(rate) || 0;
  if (!r) return "";
  for (const den of [10, 100]) { const num = Math.round(r * den); if (Math.abs(num / den - r) < 0.00001) return `${num}/${den}`; }
  return String(r);
}

/** Varsayılan KDV oranları (Ayarlar > Fatura tanımları boşken). */
export const DEFAULT_VAT_RATES = [0, 1, 10, 20];
