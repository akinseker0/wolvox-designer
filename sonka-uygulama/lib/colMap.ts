// [2026-12-23] Excel'den toplu yüklemede sütun eşleştirme (kullanıcı isteği: Wolvox'tan "Excel'e aktar" ile alınan dosya doğrudan yüklensin).
// Başlıklar Türkçe harfsiz, küçük harfe çevrilip alan kalıplarıyla eşleşir: hem ekran başlıkları ("Ticari Ünvanı", "Vergi No")
// hem tablo alan adları ("TICARI_UNVANI", "VERGI_NO"; SQL Monitör'den SELECT * çıktısı) tanınır. Eşleşmeyen alan ekranda seçilir.
/** re dizi ise öncelik sırasıdır: önce ilk kalıp bütün sütunlarda aranır, bulunmazsa sonraki. */
export type ColField = { key: string; label: string; re: RegExp | RegExp[]; required?: boolean };
export type ColMapState = Record<string, number>; // alan -> sütun sırası (-1: kullanılmıyor)

export const normHead = (s: string) => String(s ?? "")
  .replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr")
  .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/\u0307/g, "")
  .replace(/[_.:;()\-/]+/g, " ").replace(/\s+/g, " ").trim();

const patterns = (f: ColField) => (Array.isArray(f.re) ? f.re : [f.re]);

/** İlk 15 satırda en çok alanla eşleşen satır başlık satırıdır (rapor biçimli Excel'de üstte firma / rapor adı olur). En az 2 eşleşme. */
export function findHeaderRow(raw: string[][], fields: ColField[]): number {
  let best = -1, score = 1;
  raw.slice(0, 15).forEach((r, i) => {
    const s = fields.filter((f) => r.some((h) => patterns(f).some((re) => re.test(normHead(h))))).length;
    if (s > score) { best = i; score = s; }
  });
  return best;
}

/** Her alan için sırayla ilk uyan ve henüz kullanılmamış sütun. */
export function autoMap(head: string[], fields: ColField[]): ColMapState {
  const used = new Set<number>(), out: ColMapState = {};
  const nh = head.map(normHead);
  for (const f of fields) {
    let i = -1;
    for (const re of patterns(f)) { i = nh.findIndex((h, j) => !used.has(j) && re.test(h)); if (i >= 0) break; }
    out[f.key] = i;
    if (i >= 0) used.add(i);
  }
  return out;
}

export const cellOf = (r: string[], i: number | undefined) => (i != null && i >= 0 ? String(r[i] ?? "").trim() : "");
export const isTotalRow = (r: string[]) => /^(genel )?toplam/i.test(String(r[0] ?? "").trim()) || /^(genel )?toplam/i.test(String(r[1] ?? "").trim());

/** Cari bakiyesinin yönü: + cari bize borçlu, − biz cariye borçluyuz. Wolvox bakiyeyi eksisiz verir, yön ayrı "B/A/S" sütunundadır
 *  (B borç, A alacak, S sıfır; tablo değeri 1 / 2 / 0). İşaret yoksa borç − alacak farkından (net) bulunur; o da yoksa tutar olduğu gibi kalır,
 *  artıysa yönü belirsizdir (unsure). */
export function signedBalance(v: number, ba: string, net: number): { value: number; unsure: boolean } {
  if (!Number.isFinite(v) || !v) return { value: 0, unsure: false };
  const t = normHead(ba);
  if (/^(b|borc.*|1)$/.test(t)) return { value: Math.abs(v), unsure: false };
  if (/^(a|alacak.*|2)$/.test(t)) return { value: -Math.abs(v), unsure: false };
  if (/^(s|sifir|0)$/.test(t)) return { value: 0, unsure: false };
  if (net) return { value: net > 0 ? Math.abs(v) : -Math.abs(v), unsure: false };
  return { value: v, unsure: v > 0 };
}
