import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { can, getUser, type CurrentUser } from "@/lib/auth";
import { canSee } from "@/lib/wo";
import { ATTACH } from "@/lib/attachments";
import { UPLOAD_DIR } from "@/lib/upload";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };

// Klasör → görme yetkisi. Kayıt eki klasörleri lib/attachments.ts'teki görme yetkisini kullanır.
// Firma logosu ve ürün görselleri her giriş yapmış kullanıcıya açıktır (fiş, katalog, satış ekranı).
const OPEN_FOLDERS = new Set(["logo", "urun"]);
const FOLDER_VIEW: Record<string, string[]> = {
  ...Object.fromEntries(Object.values(ATTACH).filter((a) => a.folder !== "urun").map((a) => [a.folder, a.view])),
  irsaliye: ["waybills.manage", "waybills.cancel", "shipments.view", "shipments.manage"],
  "personel-foto": ["hr.view", "hr.manage", "hr.salary"],
};
// Kişisel / mali belgeler tarayıcıda saklanmaz
const NO_STORE = new Set(["personel", "personel-foto", "cari", "cek", "gider", "banka", "imza"]);

/** İş emri fotoğrafı, imzası ya da eki: yalnız o işi görebilen kullanıcıya. */
async function workOrderAllowed(u: CurrentUser, url: string, folder: string) {
  let woId: string | null = null;
  if (folder === "is-emri") woId = (await db.workOrderPhoto.findFirst({ where: { url }, select: { workOrderId: true } }))?.workOrderId ?? null;
  else if (folder === "imza") woId = (await db.workOrder.findFirst({ where: { signatureUrl: url }, select: { id: true } }))?.id ?? null;
  else {
    const a = await db.attachment.findFirst({ where: { url, entityType: "WorkOrder" }, select: { entityId: true } });
    woId = a?.entityId ?? null;
  }
  if (!woId) return can(u, "workorders.viewAll");
  const wo = await db.workOrder.findUnique({ where: { id: woId }, select: { technicianId: true, partnerId: true, status: true, doneAt: true, collectorId: true } });
  return !!wo && canSee(u, wo);
}

/** Yüklenen dosyalar yalnız giriş yapmış ve o kaydı görmeye yetkili kullanıcıya verilir. */
export async function GET(_req: Request, { params }: { params: Promise<{ folder: string; name: string }> }) {
  const u = await getUser();
  if (!u) return new Response("Giriş gerekli", { status: 401 });
  const { folder, name } = await params;
  if (!/^[a-z0-9-]+$/i.test(folder) || !/^[a-z0-9.-]+$/i.test(name) || name.includes("..")) return new Response("Yok", { status: 404 });
  const url = `/api/dosya/${folder}/${name}`;
  let ok: boolean;
  if (OPEN_FOLDERS.has(folder)) ok = true;
  else if (folder === "is-emri" || folder === "imza" || folder === "is-emri-ek") ok = await workOrderAllowed(u, url, folder);
  else if (FOLDER_VIEW[folder]) ok = can(u, ...FOLDER_VIEW[folder]);
  else ok = can(u, "settings.general"); // bilinmeyen klasör yalnız yöneticiye
  if (!ok) return new Response("Yok", { status: 404 });
  try {
    const buf = await readFile(path.join(UPLOAD_DIR, folder, name));
    return new Response(buf, { headers: { "content-type": TYPES[name.split(".").pop() ?? ""] ?? "application/octet-stream", "cache-control": NO_STORE.has(folder) ? "private, no-store" : "private, max-age=86400", "x-content-type-options": "nosniff", ...(/\.(docx|xlsx)$/.test(name) ? { "content-disposition": "attachment" } : {}), ...(/\.(pdf|docx|xlsx)$/.test(name) ? {} : { "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" }) } });
  } catch {
    return new Response("Yok", { status: 404 });
  }
}
