// "Yedek al": tüm veritabanını parolayla şifrelenmiş tek dosya olarak indirir (fotoğraflar hariç).
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { encryptedDump, pgDumpReady, stampBackupInfo } from "@/lib/backup";
import { allow } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const back = (req: Request, msg: string) => Response.redirect(new URL(`/ayarlar/yedekleme?hata=${encodeURIComponent(msg)}`, req.url), 303);

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !can(me, "backup.create")) return new Response("Yetki yok", { status: 403 });
  // Başka siteden gönderilen form kabul edilmez
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return new Response("Geçersiz istek", { status: 403 });
  const fd = await req.formData().catch(() => null);
  const p1 = String(fd?.get("password") ?? ""), p2 = String(fd?.get("passwordConfirm") ?? "");
  if (p1.length < 8) return back(req, "Yedek şifresi en az 8 karakter olmalı");
  if (p1 !== p2) return back(req, "Yedek şifreleri aynı değil");
  if (!(await allow(`backup:${me.id}`, 5, 3600_000))) return back(req, "Bir saatte en çok 5 yedek alınabilir");
  const ready = await pgDumpReady();
  if (ready !== true) return back(req, ready);
  await stampBackupInfo(me.name);
  await audit(me, "CREATE", "Backup", { label: "Veritabanı yedeği indirildi" });
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
  return new Response(encryptedDump(p1), {
    headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="sonka-${stamp}.sonkayedek"`, "cache-control": "no-store" },
  });
}
