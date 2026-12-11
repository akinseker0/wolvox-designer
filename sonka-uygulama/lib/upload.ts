import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const MAX = 8 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif", "application/pdf": "pdf" };

/** Yüklenen dosyayı UPLOAD_DIR/<klasör>/ altına rastgele adla kaydeder, /api/dosya/... yolunu döner. */
export async function saveUpload(file: File, folder: string, allow: "image" | "image+pdf" = "image"): Promise<string> {
  if (!file || typeof file === "string" || file.size === 0) throw new Error("Dosya seçin");
  if (file.size > MAX) throw new Error("Dosya en çok 8 MB olabilir");
  const ext = EXT[file.type];
  if (!ext || (allow === "image" && ext === "pdf")) throw new Error("Bu dosya türü desteklenmiyor");
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
  const dir = path.join(UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(8).toString("hex")}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/api/dosya/${safeFolder}/${name}`;
}

export async function removeUpload(url: string) {
  const m = /^\/api\/dosya\/([a-z0-9-]+)\/([a-z0-9.-]+)$/i.exec(url);
  if (!m) return;
  try { await unlink(path.join(UPLOAD_DIR, m[1], m[2])); } catch { /* yoksa geç */ }
}
