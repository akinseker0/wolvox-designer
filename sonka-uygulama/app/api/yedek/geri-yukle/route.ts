// Yedekten geri yükleme. mode=inspect: dosyayı açıp tarih, alan kişi ve kayıt sayılarını döner (hiçbir şey değişmez).
// mode=restore: veri silme şifresi + "GERİ YÜKLE" ister; önce sunucuya otomatik yedek alır, sonra tek işlemde yükler.
import { can, getUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/rateLimit";
import { checkDeletePassword, deletePasswordInfo } from "@/lib/deletePassword";
import { INFO_LABELS, decryptBackup, inspectDump, isBackupFile, restoreDump, saveServerBackup, withTempDump } from "@/lib/backup";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 600;

const MAX = 300 * 1024 * 1024;
const err = (message: string, status = 400) => Response.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  const me = await getUser();
  if (!me || !can(me, "backup.restore")) return err("Yedekten geri yükleme yetkiniz yok", 403);
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return err("Geçersiz istek", 403);
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return err("Dosya çok büyük (en çok 300 MB)");
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  const mode = String(fd?.get("mode") ?? "");
  const password = String(fd?.get("password") ?? "");
  if (!(file instanceof File) || file.size === 0) return err("Yedek dosyasını seçin");
  if (file.size > MAX) return err("Dosya çok büyük (en çok 300 MB)");
  if (!(await allow(`restore:${mode}:${me.id}`, mode === "restore" ? 3 : 20, 3600_000))) return err("Çok sık denendi; bir saat sonra tekrar deneyin", 429);

  const buf = Buffer.from(await file.arrayBuffer());
  if (!isBackupFile(buf)) return err("Bu bir Sonka yedek dosyası (.sonkayedek) değil");
  const dump = decryptBackup(buf, password);
  if (!dump) return err("Yedek şifresi yanlış ya da dosya bozuk");

  try {
    if (mode === "inspect") {
      const r = await withTempDump(dump, inspectDump);
      const info = r.info;
      const counts = info ? Object.keys(INFO_LABELS).filter((k) => k in info.counts).map((k) => ({ label: INFO_LABELS[k], count: info.counts[k] })) : [];
      return Response.json({ ok: true, fileName: file.name, size: file.size, createdAt: r.info?.at ?? r.createdAt, by: r.info?.by ?? null, counts, tables: r.tables, older: r.missingMigrations > 0, newer: r.extraMigrations > 0 });
    }
    if (mode !== "restore") return err("Geçersiz işlem");
    if (!(await deletePasswordInfo())) return err("Önce Ayarlar > Toplu veri silme sayfasından veri silme şifresi belirleyin");
    if (String(fd?.get("confirm") ?? "").trim().toLocaleUpperCase("tr-TR") !== "GERİ YÜKLE") return err("Onay kutusuna GERİ YÜKLE yazın");
    const delPw = String(fd?.get("deletePassword") ?? "");
    if (!(await allow(`delpw:try:${me.id}`, 5, 900_000))) return err("Çok fazla deneme; 15 dakika sonra tekrar deneyin", 429);
    if (!(await checkDeletePassword(delPw))) {
      await audit(me, "LOGIN_FAILED", "Backup", { label: "Geri yükleme: veri silme şifresi yanlış" });
      return err("Veri silme şifresi yanlış");
    }
    const report = await withTempDump(dump, inspectDump);
    if (report.extraMigrations > 0) return err("Bu yedek uygulamanın daha yeni bir sürümünden alınmış; önce uygulamayı güncelleyin");
    if (report.missingMigrations > 0) return err("Bu yedek uygulamanın eski bir sürümünden alınmış; uygulamadan geri yüklenemez (README → Yedek bölümündeki sunucu adımlarıyla yüklenir)");
    let before: string;
    try { before = await saveServerBackup("geri-yukleme-oncesi", delPw, me.name); }
    catch (e) { return err(`${(e as Error).message}. Geri yükleme yapılmadı.`, 500); }
    await withTempDump(dump, restoreDump);
    // İşlem geçmişi de yedekteki hâline döndü; geri yükleme kaydı yüklemeden sonra yazılır
    const label = `Yedekten geri yüklendi (${me.name}): ${file.name.slice(0, 120)} · önceki hâlin yedeği ${before}`;
    // Kullanıcı yedekte yoksa kayıt sistem adına yazılır
    await audit(me, "UPDATE", "Backup", { label }).catch(() => audit(null, "UPDATE", "Backup", { label, isSystem: true }).catch(() => undefined));
    return Response.json({ ok: true, restored: true, before });
  } catch (e) {
    return err((e as Error).message || "İşlem yapılamadı", 500);
  }
}
