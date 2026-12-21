// Veri görüntüleyici sorgu ekranı: tek bir okuma sorgusu çalıştırır (yalnız süper yönetici).
// Sorgu yalnız okuma yetkili ayrı kullanıcıyla, salt okunur işlemde, süre ve satır sınırıyla çalışır (lib/dbViewer.ts).
import { getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/rateLimit";
import { QueryError, runQuery } from "@/lib/dbViewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const err = (message: string, status = 400) => Response.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !me.isSuper || me.impersonatorId) return err("Sorgu ekranı yalnız süper yöneticiye açık", 403);
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return err("Geçersiz istek", 403);
  const body = await req.json().catch(() => null) as { sql?: unknown } | null;
  const sql = typeof body?.sql === "string" ? body.sql : "";
  if (!(await allow(`dbquery:${me.id}`, 120, 3600_000))) return err("Bir saatte en çok 120 sorgu çalıştırılabilir", 429);
  const text = sql.replace(/\s+/g, " ").trim().slice(0, 500);
  try {
    const r = await runQuery(sql);
    await audit(me, "VIEW", "DataQuery", { label: `Sorgu (${r.rows.length}${r.truncated ? "+" : ""} satır, ${r.ms} ms): ${text}`, count: r.rows.length });
    return Response.json({ ok: true, ...r });
  } catch (e) {
    const message = e instanceof QueryError ? e.message : "Sorgu çalışmadı";
    await audit(me, "VIEW", "DataQuery", { label: `Sorgu çalışmadı (${message.slice(0, 120)}): ${text}` });
    return err(message);
  }
}
