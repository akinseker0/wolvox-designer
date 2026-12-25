import "server-only";
// [2026-12-25] Fotoğraf ve belgelerin yedeği: gece yedeği yalnız veritabanını alır; yüklenen dosyalar yedek klasöründeki
// "dosyalar" klasörüne tek kopya olarak aktarılır. Her gece yalnız yeni ya da değişen dosyalar kopyalanır (dizin.json:
// ad → boyut + değişme zamanı), hiçbir dosya silinmez. Sunucu taşınırken bu klasör yüklemeler klasörünün yerine konabilir.
import { copyFile, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { backupDir, listUploads } from "./backup";

type Index = Record<string, { size: number; mtime: number }>;
export const fileCopyDir = () => path.join(backupDir(), "dosyalar");

export async function syncFileCopy(): Promise<{ copied: number; total: number; bytes: number }> {
  const dir = fileCopyDir();
  await mkdir(dir, { recursive: true });
  const idxPath = path.join(dir, "dizin.json");
  let idx: Index = {};
  try { idx = JSON.parse(await readFile(idxPath, "utf8")) as Index; } catch { idx = {}; }
  let copied = 0, bytes = 0;
  const files = await listUploads();
  for (const f of files) {
    const s = await stat(f.full).catch(() => null);
    if (!s) continue;
    const rel = f.name.slice(2); // "f/<klasör>/<ad>" → "<klasör>/<ad>"
    const old = idx[rel];
    if (old && old.size === s.size && old.mtime === Math.round(s.mtimeMs)) continue;
    const target = path.join(dir, rel), tmp = `${target}.${randomBytes(4).toString("hex")}.kopya`;
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(f.full, tmp);
    await rename(tmp, target);
    idx[rel] = { size: s.size, mtime: Math.round(s.mtimeMs) };
    copied++; bytes += s.size;
  }
  const tmpIdx = `${idxPath}.${randomBytes(4).toString("hex")}`;
  await writeFile(tmpIdx, JSON.stringify(idx));
  await rename(tmpIdx, idxPath);
  return { copied, total: files.length, bytes };
}
