// "SQL olarak indir": şifresiz standart döküm ([MYSQL] bu dalda MySQL / MariaDB; lib/sqlDump.ts). Yalnız süper yönetici (tüm veri açık metin iner).
import { getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { sqlDumpStream } from "@/lib/sqlDump";
import { allow } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 900;

const back = (req: Request, msg: string) => Response.redirect(new URL(`/ayarlar/yedekleme?hata=${encodeURIComponent(msg)}`, req.url), 303);

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !me.isSuper || me.impersonatorId) return new Response("Yetki yok", { status: 403 });
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return new Response("Geçersiz istek", { status: 403 });
  if (!(await allow(`sqldump:${me.id}`, 10, 3600_000))) return back(req, "Bir saatte en çok 10 kez indirilebilir");
  await audit(me, "CREATE", "Backup", { label: "Veritabanı SQL olarak indirildi (şifresiz)" });
  const stamp = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(new Date()).replace(/[-: ]/g, "");
  return new Response(sqlDumpStream(me.name), {
    headers: { "content-type": "application/sql; charset=utf-8", "content-disposition": `attachment; filename="sonka-${stamp}.sql"`, "cache-control": "no-store" },
  });
}
