// "Dışa aktar": tüm veritabanını, fotoğraf ve belgelerle birlikte tek dosya olarak indirir.
// [2026-12-22] Kullanıcı isteği: şifre sorulmaz. Dosya sunucunun otomatik anahtarıyla şifrelenir (lib/backupJob.ts autoBackupKey);
// bu sunucuda "İçe aktar" ile kendiliğinden açılır.
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { backupStream } from "@/lib/backup";
import { autoBackupKey, envPassword } from "@/lib/backupJob";
import { allow } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 900;

const back = (req: Request, msg: string) => Response.redirect(new URL(`/ayarlar/yedekleme?hata=${encodeURIComponent(msg)}`, req.url), 303);

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !can(me, "backup.create")) return new Response("Yetki yok", { status: 403 });
  // Başka siteden gönderilen form kabul edilmez
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return new Response("Geçersiz istek", { status: 403 });
  if (!(await allow(`backup:${me.id}`, 10, 3600_000))) return back(req, "Bir saatte en çok 10 kez dışa aktarılabilir");
  let key: string;
  try { key = envPassword().length >= 8 ? envPassword() : autoBackupKey(); } catch (e) { return back(req, (e as Error).message); }
  await audit(me, "CREATE", "Backup", { label: "Veritabanı dışa aktarıldı (bilgisayara indirildi)" });
  const stamp = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(new Date()).replace(/[-: ]/g, "");
  return new Response(backupStream({ password: key, by: me.name, kind: "elle", files: true }), {
    headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="sonka-${stamp}.sonkayedek"`, "cache-control": "no-store" },
  });
}
