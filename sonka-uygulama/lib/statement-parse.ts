// Banka / kredi kartı ekstresi satırlarını okuma (CSV ya da Excel'den kopyalanan "tarih; açıklama; tutar" satırları).

/** 1.234,56 / 1234,56 / 1234.56 / -1.234,56 → sayı */
export function parseAmount(s: string): number {
  const t = s.replace(/[₺\s]|TL|TRY/gi, "");
  const norm = /,\d{1,2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  return Number(norm);
}

/** 31.12.2026 / 31/12/2026 / 2026-12-31 → "2026-12-31" */
export function parseDay(s: string): string | null {
  const t = s.trim();
  let m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(t);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** Yüklenen dosya ya da yapıştırılan metinden satırlar (boşlar atılır). */
export async function statementLines(fd: FormData, field = "rows"): Promise<string[]> {
  let text = String(fd.get(field) ?? "");
  const file = fd.get("file");
  if (file && typeof file === "object" && "size" in file && file.size > 0) {
    if (file.size > 2_000_000) throw new Error("Dosya en çok 2 MB olabilir");
    text = await (file as File).text();
  }
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

/** Satırı hücrelere böler (sekme ya da noktalı virgül). */
export const cellsOf = (line: string) => line.split(/\t|;/).map((c) => c.trim().replace(/^"|"$/g, ""));
