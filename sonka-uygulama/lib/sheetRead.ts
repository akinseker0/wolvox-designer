import { parseCsv } from "./csvParse";

export function cellText(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) {
    const d = v;
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  }
  // Excel sayı hücresi: ondalık ayırıcı virgül yazılır (Türkçe CSV ile aynı), ör. 1.5 -> "1,5"; tam sayılar (telefon) olduğu gibi
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(v).replace(".", ",");
  return String(v);
}

/** Türkçe sayı metni: "1,5" = 1.5 · "1.234,56" = 1234.56 · "1.500" = 1500 · "1.5" = 1.5 · "1,234.56" = 1234.56 */
export function trNum(s: string | undefined | null): number {
  let t = String(s ?? "").trim().replace(/\s|₺|TL/gi, "");
  if (!t) return NaN;
  const lastDot = t.lastIndexOf("."), lastComma = t.lastIndexOf(",");
  if (lastDot >= 0 && lastComma >= 0) {
    t = lastComma > lastDot ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  } else if (lastComma >= 0) {
    t = /^-?\d{1,3}(,\d{3}){2,}$/.test(t) ? t.replace(/,/g, "") : t.replace(",", ".");
  } else if (lastDot >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, "");
  }
  const v = Number(t);
  return Number.isFinite(v) ? v : NaN;
}

export function isXlsx(name: string, head: Uint8Array) {
  return /\.xlsx$/i.test(name) || (head[0] === 0x50 && head[1] === 0x4b); // ZIP imzası "PK"
}

/** Tarayıcıda: .xlsx (ilk sayfa) ya da CSV dosyasını satır/hücre metni olarak okur. */
export async function readTableFile(file: File): Promise<string[][]> {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (isXlsx(file.name, buf)) {
    if (/\.xls$/i.test(file.name)) throw new Error("Eski .xls biçimi okunmuyor; dosyayı Excel'de .xlsx olarak kaydedin.");
    const { readSheet } = await import("read-excel-file/browser");
    const rows = await readSheet(file);
    return rows.map((r) => r.map(cellText)).filter((r) => r.some((c) => c.trim()));
  }
  if (/\.xls$/i.test(file.name)) throw new Error("Eski .xls biçimi okunmuyor; dosyayı Excel'de .xlsx olarak kaydedin.");
  return parseCsv(new TextDecoder("utf-8").decode(buf));
}
