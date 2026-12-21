// Yedekten geri yükleme. Kaynak: tarayıcıdan seçilen dosya ya da sunucudaki yedek klasöründen bir dosya (server=ad).
// mode=inspect: dosyayı açar, şifreyi ve bütünlüğü denetler; tarih, alan kişi, kayıt sayıları, şimdiki sayılar ve sürüm
//   uyumu döner. Hiçbir şey değişmez.
// mode=restore: veri silme şifresi + "GERİ YÜKLE" ister; önce şimdiki hâlin yedeğini sunucuya alır (alınamazsa durur),
//   sonra veritabanını tek işlemde yükler (hata olursa hiçbir şey değişmez), ardından fotoğraf ve belgeleri kopyalar.
import { unlink } from "node:fs/promises";
import path from "node:path";
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/rateLimit";
import { checkDeletePassword, deletePasswordInfo } from "@/lib/deletePassword";
import { BackupError, errLine, backupDir, closeBackup, currentCounts, isServerBackupName, openBackup, restoreDatabase, restoreFiles, saveServerBackup, summarize, uploadToTemp, type Opened } from "@/lib/backup";
import { PRESERVE_ON_RESTORE } from "@/lib/backupJob";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 1800;

const MAX = 1024 * 1024 * 1024;
const err = (message: string, status = 400) => Response.json({ ok: false, message }, { status });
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
  if (!(await allow(`restore:${mode}:${me.id}`, mode === "restore" ? 3 : 20, 3600_000))) return err("Çok sık denendi; bir saat sonra tekrar deneyin", 429);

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
      if (!(await deletePasswordInfo())) return err("Önce Ayarlar > Toplu veri silme sayfasından veri silme şifresi belirleyin");
      if (String(fd.get("confirm") ?? "").trim().toLocaleUpperCase("tr-TR") !== "GERİ YÜKLE") return err("Onay kutusuna GERİ YÜKLE yazın");
      const delPw = String(fd.get("deletePassword") ?? "");
      if (!(await allow(`delpw:try:${me.id}`, 5, 900_000))) return err("Çok fazla deneme; 15 dakika sonra tekrar deneyin", 429);
      if (!(await checkDeletePassword(delPw))) {
        await audit(me, "LOGIN_FAILED", "Backup", { label: "Geri yükleme: veri silme şifresi yanlış" });
        return err("Veri silme şifresi yanlış");
      }
      if (busy) return err("Başka bir geri yükleme sürüyor; bitmesini bekleyin", 409);
      busy = true;
      try {
        opened = await openBackup(src, password);
        const sum = await summarize(opened);
        if (!sum.compat.ok) return err(sum.compat.newer.length ? "Bu yedek uygulamanın daha yeni bir sürümünden alınmış; önce uygulamayı güncelleyin. Hiçbir şey değişmedi." : "Bu yedek bu sürümle uyumlu değil. Hiçbir şey değişmedi.");
        let before: string;
        try { before = await saveServerBackup("geri-yukleme-oncesi", delPw, me.name); }
        catch (e) { return err(`${(e as Error).message}. Geri yükleme yapılmadı.`, 500); }
        try { await restoreDatabase(opened, PRESERVE_ON_RESTORE); }
        catch (e) {
          await audit(me, "UPDATE", "Backup", { label: `Geri yükleme yapılamadı, veritabanı değişmedi: ${label}` }).catch(() => undefined);
          return err(`Geri yükleme yapılamadı, veritabanı değişmedi: ${errLine(e)}`, 500);
        }
        let filesMsg = "";
        try { const n = await restoreFiles(opened); if (n) filesMsg = ` · ${n} dosya`; }
        catch (e) { filesMsg = ` · dosyalar kopyalanamadı: ${(e as Error).message.slice(0, 120)}`; }
        // İşlem geçmişi de yedekteki hâline döndü; geri yükleme kaydı yüklemeden sonra yazılır.
        // Kullanıcı yedekte yoksa kayıt sistem adına yazılır.
        const text = `Yedekten geri yüklendi (${me.name}): ${label}${filesMsg} · önceki hâlin yedeği ${before}`;
        await audit(me, "UPDATE", "Backup", { label: text }).catch(() => audit(null, "UPDATE", "Backup", { label: text, isSystem: true }).catch(() => undefined));
        return Response.json({ ok: true, restored: true, before, files: filesMsg });
      } finally { busy = false; }
    }
    opened = await openBackup(src, password);
    const [sum, now] = await Promise.all([summarize(opened), currentCounts()]);
    return Response.json({ ok: true, fileName: label, server: !!server, ...sum, current: now });
  } catch (e) {
    if (e instanceof BackupError) return err(e.message);
    return err(errLine(e), 500);
  } finally {
    await closeBackup(opened);
    if (temp) await unlink(temp).catch(() => undefined);
  }
}
