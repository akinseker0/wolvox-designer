// "İçe aktar": yedekten geri yükleme. Kaynak: tarayıcıdan seçilen dosya ya da sunucudaki yedek klasöründen bir dosya (server=ad).
// [2026-12-22] Kullanıcı isteği: şifre sorulmaz. Dosya bilinen anahtarlarla kendiliğinden açılır (lib/backupJob.ts openBackupAuto);
// yalnız eski usulle elle şifreyle alınmış bir dosyada şifre istenir (needPassword). Ekranda tek "Emin misiniz?" onayı var (confirm=evet).
// mode=inspect: dosyayı açar ve denetler; hiçbir şey değişmez.
// mode=restore: önce şimdiki hâlin yedeğini sunucuya alır (alınamazsa durur), sonra veritabanını tek işlemde yükler
//   (hata olursa hiçbir şey değişmez), ardından fotoğraf ve belgeleri kopyalar.
import { unlink } from "node:fs/promises";
import path from "node:path";
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/rateLimit";
import { BackupError, errLine, backupDir, closeBackup, currentCounts, isServerBackupName, restoreDatabase, restoreFiles, saveServerBackup, summarize, uploadToTemp, type Opened } from "@/lib/backup";
import { NeedPassword, PRESERVE_ON_RESTORE, openBackupAuto, schedulePassword } from "@/lib/backupJob";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 1800;

const MAX = 1024 * 1024 * 1024;
const err = (message: string, status = 400, extra: Record<string, unknown> = {}) => Response.json({ ok: false, message, ...extra }, { status });
let busy = false;

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !can(me, "backup.restore")) return err("Yedekten geri yükleme yetkiniz yok", 403);
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return err("Geçersiz istek", 403);
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return err("Dosya çok büyük (en çok 1 GB). Daha büyük yedekleri sunucudaki yedek klasörüne koyup listeden seçin.");
  const fd = await req.formData().catch(() => null);
  if (!fd) return err("Form okunamadı");
  const mode = String(fd.get("mode") ?? "");
  const password = String(fd.get("password") ?? "");
  const server = String(fd.get("server") ?? "");
  const file = fd.get("file");
  if (mode !== "inspect" && mode !== "restore") return err("Geçersiz işlem");
  if (!(await allow(`restore:${mode}:${me.id}`, mode === "restore" ? 5 : 20, 3600_000))) return err("Çok sık denendi; bir saat sonra tekrar deneyin", 429);

  let src = "", temp = "", label = "";
  if (server) {
    if (!isServerBackupName(server)) return err("Sunucudaki yedek bulunamadı");
    src = path.join(backupDir(), server); label = server;
  } else {
    if (!(file instanceof File) || file.size === 0) return err("Yedek dosyasını seçin");
    if (file.size > MAX) return err("Dosya çok büyük (en çok 1 GB)");
    temp = src = await uploadToTemp(file); label = file.name.slice(0, 120);
  }

  let opened: Opened | null = null;
  try {
    if (mode === "restore") {
      if (String(fd.get("confirm") ?? "") !== "evet") return err("Onay verilmedi; hiçbir şey değişmedi");
      if (busy) return err("Başka bir içe aktarma sürüyor; bitmesini bekleyin", 409);
      busy = true;
      try {
        opened = await openBackupAuto(src, password || undefined);
        const sum = await summarize(opened);
        if (!sum.compat.ok) return err(sum.compat.newer.length ? "Bu yedek uygulamanın daha yeni bir sürümünden alınmış; önce uygulamayı güncelleyin. Hiçbir şey değişmedi." : "Bu yedek bu sürümle uyumlu değil. Hiçbir şey değişmedi.");
        let before: string;
        try { before = await saveServerBackup("geri-yukleme-oncesi", await schedulePassword(), me.name); }
        catch (e) { return err(`Önce alınacak yedek alınamadı: ${(e as Error).message}. İçe aktarma yapılmadı.`, 500); }
        try { await restoreDatabase(opened, PRESERVE_ON_RESTORE); }
        catch (e) {
          await audit(me, "UPDATE", "Backup", { label: `İçe aktarma yapılamadı, veritabanı değişmedi: ${label}` }).catch(() => undefined);
          return err(`İçe aktarma yapılamadı, veritabanı değişmedi: ${errLine(e)}`, 500);
        }
        let filesMsg = "";
        try { const n = await restoreFiles(opened); if (n) filesMsg = ` · ${n} dosya`; }
        catch (e) { filesMsg = ` · dosyalar kopyalanamadı: ${(e as Error).message.slice(0, 120)}`; }
        // İşlem geçmişi de yedekteki hâline döndü; kayıt yüklemeden sonra yazılır. Kullanıcı yedekte yoksa sistem adına yazılır.
        const text = `Yedekten içe aktarıldı (${me.name}): ${label}${filesMsg} · önceki hâlin yedeği ${before}`;
        await audit(me, "UPDATE", "Backup", { label: text }).catch(() => audit(null, "UPDATE", "Backup", { label: text, isSystem: true }).catch(() => undefined));
        return Response.json({ ok: true, restored: true, before, files: filesMsg });
      } finally { busy = false; }
    }
    opened = await openBackupAuto(src, password || undefined);
    const [sum, now] = await Promise.all([summarize(opened), currentCounts()]);
    return Response.json({ ok: true, fileName: label, server: !!server, ...sum, current: now });
  } catch (e) {
    if (e instanceof NeedPassword) return err(e.message, 400, { needPassword: true });
    if (e instanceof BackupError) return err(e.message);
    return err(errLine(e), 500);
  } finally {
    await closeBackup(opened);
    if (temp) await unlink(temp).catch(() => undefined);
  }
}
