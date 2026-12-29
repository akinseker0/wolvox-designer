import { readNumText } from "./numparse";
import { UserError } from "./userError";
// Ekran biçimleri: ₺, tarih (gg.aa.yyyy), saat. Sunucu ve tarayıcı aynı sonucu versin diye saat dilimi sabit.
const TZ = "Europe/Istanbul";
type Num = number | string | { toString(): string } | null | undefined;

export function n(v: Num): number {
  if (v == null) return 0;
  const x = typeof v === "number" ? v : Number(v.toString());
  return Number.isFinite(x) ? x : 0;
}
/** [2026-12-29] Eksi tutarda işaret simgenin önünde: "-₺918,00" (önceden "₺-918,00"). -0,00 yazılmaz. */
export function tl(v: Num): string {
  return signed("₺", n(v));
}
function signed(sign: string, x: number): string {
  const t = Math.abs(x).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (x < 0 && t !== "0,00" ? "-" : "") + sign + t;
}
export function qty(v: Num): string {
  return n(v).toLocaleString("tr-TR", { maximumFractionDigits: 3 });
}
export function d(v: Date | string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleDateString("tr-TR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
}
/** Tarih ve saat (gg.aa.yyyy ss:dd). [MÜŞTERİ 2026-12-21] Aradaki boşluk bölünmez boşluk: tablolarda saat alt satıra kaymaz,
 *  her yerde tarih ve saat yan yana durur. SMS ve Excel gibi düz metin için dtText. */
export function dt(v: Date | string | null | undefined): string {
  if (!v) return "—";
  return nbsp(dtText(v));
}
export function dtText(v: Date | string | null | undefined): string {
  if (!v) return "—";
  return new Date(v).toLocaleString("tr-TR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
/** Tarih ile saat arasındaki boşluğu bölünmez yapar ("17.12 11:47" → tek satır). */
export function nbsp(s: string): string {
  return s.replace(/[ ,]+(?=\d{1,2}:\d{2})/g, "\u00a0");
}
/** <input type="date"> için yyyy-mm-dd (İstanbul saatiyle) */
export function isoDate(v: Date | string | null | undefined): string {
  if (!v) return "";
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v));
  return p;
}
/** İstanbul saatine göre günün başı (00:00) ve sonu (23:59:59.999). Türkiye sabit +03:00; sunucunun saat dilimi önemsiz. */
export function dayStart(v: Date | string = new Date()): Date {
  return new Date(`${isoDate(v)}T00:00:00+03:00`);
}
export function dayEnd(v: Date | string = new Date()): Date {
  return new Date(dayStart(v).getTime() + 86400000 - 1);
}
/** "2026-12-11" → İstanbul gece yarısı Date */
export function parseDate(s: string | null | undefined): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(s.trim());
  if (!m) return null;
  const [, y, mo, da, h = "00", mi = "00"] = m;
  return new Date(`${y}-${mo}-${da}T${h}:${mi}:00+03:00`);
}
/** Türkiye takviminde ay ekler (sunucunun saat diliminden bağımsız; Türkiye 2016'dan beri sabit +03:00).
 *  Ay sonunu aşmaz: 31 Ocak + 1 ay = 28 / 29 Şubat. [2026-12-24] Önceki sürüm sunucu saatini kullanıyordu; UTC sunucuda
 *  1 Temmuz + 6 ay 31 Aralık çıkıyordu. */
export function addMonths(date: Date, months: number): Date {
  const OFF = 3 * 3600_000;
  const t = new Date(new Date(date).getTime() + OFF);
  const y = t.getUTCFullYear(), m = t.getUTCMonth() + months, d = t.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const r = Date.UTC(y, m, Math.min(d, last), t.getUTCHours(), t.getUTCMinutes(), t.getUTCSeconds(), t.getUTCMilliseconds());
  return new Date(r - OFF);
}
/** Telefonu normalize et: yalnız rakamlar, başta 90 / 0 farkı kaldırılır → 5xxxxxxxxx */
export function normPhone(p: string | null | undefined): string | null {
  if (!p) return null;
  let s = p.replace(/\D/g, "");
  if (s.startsWith("90") && s.length === 12) s = s.slice(2);
  if (s.startsWith("0") && s.length === 11) s = s.slice(1);
  return s || null;
}
/** Aramada kısmi telefon: rakamlar; baştaki 0 ve +90 atılır (kayıtlar 5xxxxxxxxx). "0532 12" → "53212". */
export function phoneQuery(q: string | null | undefined): string | null {
  if (!q) return null;
  let s = q.replace(/\D/g, "");
  if (s.startsWith("90") && (s.length >= 12 || /^\s*\+\s*90/.test(q))) s = s.slice(2);
  s = s.replace(/^0+/, "");
  return s || null;
}
export function showPhone(p: string | null | undefined): string {
  if (!p) return "—";
  const s = p.replace(/\D/g, "");
  if (s.length === 10) return `0${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6, 8)} ${s.slice(8)}`;
  return p;
}
export function str(fd: FormData, k: string): string {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}
export function optStr(fd: FormData, k: string): string | null {
  const v = str(fd, k);
  return v === "" ? null : v;
}
export function num(fd: FormData, k: string): number {
  // [2026-12-29] tek kural (lib/numparse): anlaşılmayan yazım hata verir, sessizce 0 kaydedilmez
  const r = readNumText(str(fd, k));
  if (!r.ok) throw new UserError(r.error);
  return r.value ?? 0;
}
export function optNum(fd: FormData, k: string): number | null {
  const v = str(fd, k);
  if (v === "") return null;
  return num(fd, k);
}
export function bool(fd: FormData, k: string): boolean {
  const v = fd.get(k);
  return v === "on" || v === "true" || v === "1";
}
/** Bitiş tarihi süzgeci: "2026-12-11" → o günün İstanbul 23:59:59.999'u */
export function parseDateEnd(s: string | null | undefined): Date | null {
  const d = parseDate(s);
  return d ? new Date(d.getTime() + 86400000 - 1) : null;
}

const CUR_SIGN: Record<string, string> = { TRY: "₺", USD: "$", EUR: "€", GBP: "£", CHF: "CHF " };
/** Hesabın kendi para biriminde tutar (TRY → ₺) */
export function money(v: Num, currency?: string | null): string {
  const c = currency || "TRY";
  if (c === "TRY") return tl(v);
  return signed(CUR_SIGN[c] ?? c + " ", n(v));
}

/** datetime-local alanı için İstanbul saatiyle "YYYY-MM-DDTHH:MM" */
export function localInput(v: Date | null | undefined): string {
  if (!v) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(v).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
/** İstanbul saatiyle "HH:MM" */
export function hhmm(v: Date | null | undefined): string {
  if (!v) return "";
  return new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(v);
}

/** Garanti / süre: 24 → "2 yıl", 18 → "18 ay" */
export function monthsText(m: number | null | undefined): string {
  if (!m) return "";
  return m % 12 === 0 ? `${m / 12} yıl` : `${m} ay`;
}

/** [2026-12-29 prova] Stok kartındaki satış fiyatı KDV hariçse KDV dahil hâle getirir (servis kalemi ve mağaza satışı KDV dahil fiyatla çalışır). */
export const grossSalePrice = (p: { salePrice: unknown; pricesIncludeVat: boolean; vatRate: number }) => {
  const v = Number(p.salePrice ?? 0) || 0;
  return Math.round((p.pricesIncludeVat ? v : v * (1 + p.vatRate / 100)) * 100) / 100;
};
