// "Yedek al": tüm veritabanını (isteğe bağlı fotoğraf ve belgelerle) parolayla şifrelenmiş tek dosya olarak indirir.
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { backupStream } from "@/lib/backup";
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
  const fd = await req.formData().catch(() => null);
  const p1 = String(fd?.get("password") ?? ""), p2 = String(fd?.get("passwordConfirm") ?? "");
  const files = fd?.get("files") === "on";
  if (p1.length < 8) return back(req, "Yedek şifresi en az 8 karakter olmalı");
  if (p1 !== p2) return back(req, "Yedek şifreleri aynı değil");
  if (!(await allow(`backup:${me.id}`, 5, 3600_000))) return back(req, "Bir saatte en çok 5 yedek alınabilir");
  await audit(me, "CREATE", "Backup", { label: `Veritabanı yedeği indirildi${files ? " (fotoğraf ve belgelerle)" : ""}` });
  const stamp = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(new Date()).replace(/[-: ]/g, "");
  return new Response(backupStream({ password: p1, by: me.name, kind: "elle", files }), {
    headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="sonka-${stamp}.sonkayedek"`, "cache-control": "no-store" },
  });
}
