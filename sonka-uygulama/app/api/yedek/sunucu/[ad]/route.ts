// Sunucudaki bir yedeği bilgisayara indirir (yalnız uygulamanın yedek klasöründeki .sonkayedek dosyaları).
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { backupDir, isServerBackupName } from "@/lib/backup";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ ad: string }> }) {
  const me = await getUser();
  if (!me || !can(me, "backup.create")) return new Response("Yetki yok", { status: 403 });
  const { ad } = await params;
  if (!isServerBackupName(ad)) return new Response("Bulunamadı", { status: 404 });
  const full = path.join(backupDir(), ad);
  const s = await stat(full).catch(() => null);
  if (!s?.isFile()) return new Response("Bulunamadı", { status: 404 });
  await audit(me, "CREATE", "Backup", { label: `Sunucudaki yedek indirildi: ${ad}` });
  return new Response(Readable.toWeb(createReadStream(full)) as unknown as ReadableStream, {
    headers: { "content-type": "application/octet-stream", "content-length": String(s.size), "content-disposition": `attachment; filename="${ad}"`, "cache-control": "no-store" },
  });
}
