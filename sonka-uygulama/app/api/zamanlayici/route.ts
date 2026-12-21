// Zamanlanmış görevleri çalıştırır (cPanel Cron Jobs, 5 dakikada bir: scripts/zamanlayici.sh).
// Anahtar .env'deki ZAMANLAYICI_ANAHTARI; başlıkta "x-zamanlayici-anahtari" olarak gelir. Anahtar tanımlı değilse kapalıdır.
import { timingSafeEqual } from "node:crypto";
import { runDueJobs } from "@/lib/jobs";
import { runNightlyBackup } from "@/lib/backupJob";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 1800;

function ok(req: Request) {
  const key = process.env.ZAMANLAYICI_ANAHTARI ?? "";
  const got = req.headers.get("x-zamanlayici-anahtari") ?? "";
  if (key.length < 16 || got.length !== key.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(key));
}

async function handle(req: Request) {
  if (!ok(req)) return new Response("Yetki yok", { status: 403 });
  // ?is=yedek: gece yedeğini hemen al (scripts/yedek.sh). Ayarlardaki şifre ve dış kopya hedefi kullanılır.
  if (new URL(req.url).searchParams.get("is") === "yedek") {
    const b = await runNightlyBackup();
    return Response.json(b.ok ? { ok: true, dosya: b.file, disKopya: b.offsite?.message ?? null } : { ok: false, hata: b.error }, { status: b.ok ? 200 : 500 });
  }
  const r = await runDueJobs();
  return Response.json({ ok: true, ...r });
}

export const POST = handle;
export const GET = handle;
