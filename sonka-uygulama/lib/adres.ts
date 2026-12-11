// Türkiye il → ilçe → mahalle listesi. Veri: turkey-neighbourhoods 4.0.3 (MIT, data/adres/LICENSE-turkey-neighbourhoods).
// İlçeler küçük (istemciye gömülür); mahalleler (~73 bin) sunucuda sıkıştırılmış dosyadan, ilçe seçilince /api/adres ile gelir.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import ILCELER from "@/data/adres/ilceler.json";

let mah: Record<string, string[]> | null = null;
function load() {
  if (!mah) mah = JSON.parse(gunzipSync(readFileSync(path.join(process.cwd(), "data/adres/mahalleler.json.gz"))).toString("utf8")) as Record<string, string[]>;
  return mah;
}

export function ilceler(il: string): string[] {
  return (ILCELER as Record<string, string[]>)[il] ?? [];
}

export function mahalleler(il: string, ilce: string): string[] {
  return load()[`${il}|${ilce}`] ?? [];
}
