import "server-only";
import { parseCsv } from "./csvParse";
import { cellText, isXlsx } from "./sheetRead";

const MAX_UNZIPPED = 60 * 1024 * 1024;

/**
 * xlsx bir zip dosyasıdır: açılınca kaç bayt olacağını zip dizininden okur. Küçük dosyanın açılınca
 * gigabaytlara çıktığı "zip bombası" sunucunun belleğini doldurmasın diye sınır aşılırsa okumaz.
 */
export function unzippedSize(buf: Buffer): number {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return Infinity;
  const entries = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  let total = 0;
  for (let k = 0; k < entries; k++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) return Infinity;
    const size = buf.readUInt32LE(p + 24);
    if (size === 0xffffffff) return Infinity; // zip64: bu boyutta tablo beklenmez
    total += size;
    p += 46 + buf.readUInt16LE(p + 28) + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return total;
}

/** Sunucuda: yüklenen dosyayı (xlsx/csv) okur. */
export async function readTableFileServer(file: File): Promise<string[][]> {
  const buf = Buffer.from(await file.arrayBuffer());
  if (isXlsx(file.name, buf)) {
    if (unzippedSize(buf) > MAX_UNZIPPED) throw new Error("Dosya açıldığında çok büyük ya da bozuk; daha küçük bir Excel dosyası yükleyin.");
    const { readSheet } = await import("read-excel-file/node");
    const rows = await readSheet(buf);
    return rows.map((r) => r.map(cellText)).filter((r) => r.some((c) => c.trim()));
  }
  if (/\.xls$/i.test(file.name)) throw new Error("Eski .xls biçimi okunmuyor; dosyayı Excel'de .xlsx olarak kaydedin.");
  return parseCsv(buf.toString("utf-8"));
}
