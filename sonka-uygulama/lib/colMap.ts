// [2026-12-23] Excel'den toplu yüklemede sütun eşleştirme (kullanıcı isteği: Wolvox'tan "Excel'e aktar" ile alınan dosya doğrudan yüklensin).
// Başlıklar Türkçe harfsiz, küçük harfe çevrilip alan kalıplarıyla eşleşir: hem ekran başlıkları ("Ticari Ünvanı", "Vergi No")
// hem tablo alan adları ("TICARI_UNVANI", "VERGI_NO"; SQL Monitör'den SELECT * çıktısı) tanınır. Eşleşmeyen alan ekranda seçilir.
export type ColField = { key: string; label: string; re: RegExp; required?: boolean };
export type ColMapState = Record<string, number>; // alan -> sütun sırası (-1: kullanılmıyor)

export const normHead = (s: string) => String(s ?? "")
  .replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr")
  .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/\u0307/g, "")
  .replace(/[_.:;()\-/]+/g, " ").replace(/\s+/g, " ").trim();

/** İlk 15 satırda en çok alanla eşleşen satır başlık satırıdır (rapor biçimli Excel'de üstte firma / rapor adı olur). En az 2 eşleşme. */
export function findHeaderRow(raw: string[][], fields: ColField[]): number {
  let best = -1, score = 1;
  raw.slice(0, 15).forEach((r, i) => {
    const s = fields.filter((f) => r.some((h) => f.re.test(normHead(h)))).length;
    if (s > score) { best = i; score = s; }
  });
  return best;
}

/** Her alan için sırayla ilk uyan ve henüz kullanılmamış sütun. */
export function autoMap(head: string[], fields: ColField[]): ColMapState {
  const used = new Set<number>(), out: ColMapState = {};
  const nh = head.map(normHead);
  for (const f of fields) {
    const i = nh.findIndex((h, j) => !used.has(j) && f.re.test(h));
    out[f.key] = i;
    if (i >= 0) used.add(i);
  }
  return out;
}

export const cellOf = (r: string[], i: number | undefined) => (i != null && i >= 0 ? String(r[i] ?? "").trim() : "");
export const isTotalRow = (r: string[]) => /^(genel )?toplam/i.test(String(r[0] ?? "").trim()) || /^(genel )?toplam/i.test(String(r[1] ?? "").trim());
