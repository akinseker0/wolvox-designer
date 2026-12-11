// Zamanlanmış görevleri çalıştırır (cPanel Cron Jobs, 5 dakikada bir: scripts/zamanlayici.sh).
// Anahtar .env'deki ZAMANLAYICI_ANAHTARI; başlıkta "x-zamanlayici-anahtari" olarak gelir. Anahtar tanımlı değilse kapalıdır.
import { timingSafeEqual } from "node:crypto";
import { runDueJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function ok(req: Request) {
  const key = process.env.ZAMANLAYICI_ANAHTARI ?? "";
  const got = req.headers.get("x-zamanlayici-anahtari") ?? "";
  if (key.length < 16 || got.length !== key.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(key));
}

async function handle(req: Request) {
  if (!ok(req)) return new Response("Yetki yok", { status: 403 });
  const r = await runDueJobs();
  return Response.json({ ok: true, ...r });
}

export const POST = handle;
export const GET = handle;
