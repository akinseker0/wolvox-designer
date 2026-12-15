import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
const MAX = 8 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif", "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx" };

/** Tarayıcının bildirdiği türe güvenilmez: dosyanın ilk baytları da o türe uymalı. */
function magicOk(b: Buffer, ext: string): boolean {
  const at = (i: number, hex: string) => b.subarray(i, i + hex.length / 2).toString("hex") === hex;
  if (ext === "jpg") return at(0, "ffd8ff");
  if (ext === "png") return at(0, "89504e470d0a1a0a");
  if (ext === "webp") return at(0, "52494646") && at(8, "57454250");
  if (ext === "pdf") return at(0, "25504446");
  if (ext === "heic" || ext === "heif") return at(4, "66747970");
  if (ext === "docx" || ext === "xlsx") return at(0, "504b0304"); // zip
  return false;
}

/** Yüklenen dosyayı UPLOAD_DIR/<klasör>/ altına rastgele adla kaydeder, /api/dosya/... yolunu döner. */
export async function saveUpload(file: File, folder: string, allow: "image" | "image+pdf" | "doc" = "image"): Promise<string> {
  if (!file || typeof file === "string" || file.size === 0) throw new Error("Dosya seçin");
  if (file.size > MAX) throw new Error("Dosya en çok 8 MB olabilir");
  const ext = EXT[file.type];
  if (!ext || (allow === "image" && ext !== "jpg" && ext !== "png" && ext !== "webp" && ext !== "heic" && ext !== "heif") || (allow === "image+pdf" && (ext === "docx" || ext === "xlsx"))) throw new Error("Bu dosya türü desteklenmiyor");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!magicOk(buf, ext)) throw new Error("Dosyanın içeriği türüyle uyuşmuyor");
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
  const dir = path.join(UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(8).toString("hex")}.${ext}`;
  await writeFile(path.join(dir, name), buf);
  return `/api/dosya/${safeFolder}/${name}`;
}

export async function removeUpload(url: string) {
  const m = /^\/api\/dosya\/([a-z0-9-]+)\/([a-z0-9.-]+)$/i.exec(url);
  if (!m) return;
  try { await unlink(path.join(UPLOAD_DIR, m[1], m[2])); } catch { /* yoksa geç */ }
}
