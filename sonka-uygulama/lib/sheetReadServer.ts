import "server-only";
import { parseCsv } from "./csvParse";
import { cellText, isXlsx } from "./sheetRead";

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
