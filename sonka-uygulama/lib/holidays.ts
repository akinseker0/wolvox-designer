// [MÜŞTERİ 2026-12-24] Kart parasının yatma günü (valör) hafta sonuna ya da resmî tatile denk gelirse sonraki iş gününe kayar
// (Wolvox gibi). Yalnız tarih kayar; komisyon ve tutar değişmez. Yarım günler (bayram arefesi, 28 Ekim) iş günü sayılır.
// Gün Türkiye saatiyle (sabit +03:00) belirlenir.

/** Her yıl aynı gün olan resmî tatiller (2429 sayılı Kanun): yılbaşı, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim. */
const FIXED = new Set(["01-01", "04-23", "05-01", "05-19", "07-15", "08-30", "10-29"]);

/** Ramazan Bayramı (3 gün) ve Kurban Bayramı (4 gün), arefe hariç. Kaynak: Diyanet İşleri Başkanlığı dini günler takvimi
 *  (namazvakitleri.diyanet.gov.tr "Dini günler"; 2026 için Diyanet takvimini aktaran yayınlar). Diyanet'in yayımlamadığı
 *  yıllar listede yok: o yıllarda yalnız sabit tatiller ve hafta sonu sayılır. Yeni yıl yayımlanınca buraya eklenir. */
const RELIGIOUS: Record<number, string[]> = {
  2026: ["03-20", "03-21", "03-22", "05-27", "05-28", "05-29", "05-30"],
  2027: ["03-09", "03-10", "03-11", "05-16", "05-17", "05-18", "05-19"],
};
export const RELIGIOUS_YEARS = Object.keys(RELIGIOUS).map(Number);

const TR_OFFSET = 3 * 3600_000;
const local = (d: Date) => new Date(d.getTime() + TR_OFFSET);

/** Türkiye'de iş günü mü: cumartesi, pazar ve resmî tatiller hariç. */
export function isBusinessDay(d: Date): boolean {
  const t = local(d);
  const wd = t.getUTCDay();
  if (wd === 0 || wd === 6) return false;
  const md = `${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
  if (FIXED.has(md)) return false;
  return !RELIGIOUS[t.getUTCFullYear()]?.includes(md);
}

/** Tarih iş günü değilse saatini koruyarak ilk iş gününe kaydırır. */
export function nextBusinessDay(d: Date): Date {
  let x = d;
  for (let i = 0; i < 20 && !isBusinessDay(x); i++) x = new Date(x.getTime() + 86400_000);
  return x;
}
