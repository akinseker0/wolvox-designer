import { parseCsv } from "./csvParse";

function cellText(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) {
    const d = v;
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  }
  return String(v);
}

function isXlsx(name: string, head: Uint8Array) {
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

/** Sunucuda: yüklenen dosyayı (xlsx/csv) okur. */
export async function readTableFileServer(file: File): Promise<string[][]> {
  const buf = Buffer.from(await file.arrayBuffer());
  if (isXlsx(file.name, buf)) {
    const { readSheet } = await import("read-excel-file/node");
    const rows = await readSheet(buf);
    return rows.map((r) => r.map(cellText)).filter((r) => r.some((c) => c.trim()));
  }
  if (/\.xls$/i.test(file.name)) throw new Error("Eski .xls biçimi okunmuyor; dosyayı Excel'de .xlsx olarak kaydedin.");
  return parseCsv(buf.toString("utf-8"));
}
