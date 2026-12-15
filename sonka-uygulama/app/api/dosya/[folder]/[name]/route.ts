import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUser } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/upload";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };

/** Yüklenen dosyalar yalnız giriş yapmış kullanıcıya verilir. */
export async function GET(_req: Request, { params }: { params: Promise<{ folder: string; name: string }> }) {
  if (!(await getUser())) return new Response("Giriş gerekli", { status: 401 });
  const { folder, name } = await params;
  if (!/^[a-z0-9-]+$/i.test(folder) || !/^[a-z0-9.-]+$/i.test(name) || name.includes("..")) return new Response("Yok", { status: 404 });
  try {
    const buf = await readFile(path.join(UPLOAD_DIR, folder, name));
    return new Response(buf, { headers: { "content-type": TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream", "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff", ...(/\.(docx|xlsx)$/.test(name) ? { "content-disposition": "attachment" } : {}), ...(/\.(pdf|docx|xlsx)$/.test(name) ? {} : { "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" }) } });
  } catch {
    return new Response("Yok", { status: 404 });
  }
}
