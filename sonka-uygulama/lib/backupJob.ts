// Gece yedeği: ayarları, çalıştırma ve sonuç kaydı. Zamanlayıcı (lib/jobs.ts) her turda backupDue()'ya bakar.
// Şifre ve dış hedef anahtarları veritabanında DATA_KEY ile şifreli durur (lib/secret.ts); .env'de BACKUP_PASSWORD
// varsa o kullanılır. Şifre kaybolursa yedekler açılamaz: ekranda bunu açıkça söyleriz.
import "server-only";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";
import { getSetting, setSetting } from "./settings";
import { pruneServerBackups, saveServerBackupFull } from "./backup";
import { offsiteLabel, offsitePrune, offsiteUpload, type OffsiteCfg } from "./offsite";
import { istNow } from "./sms/auto";
import { audit } from "./audit";
import { sendPush } from "./push";

export const K_SCHEDULE = "backup.schedule";
export const K_OFFSITE = "backup.offsite";
export const K_LAST = "backup.lastRun";
export const K_DAY = "backup.lastDay";
/** Geri yüklemede bu ayarlar şimdiki hâliyle kalır (yedekteki eski hâl gelmez). */
export const PRESERVE_ON_RESTORE = [K_SCHEDULE, K_OFFSITE, K_LAST, K_DAY, "db.panel"];

export type Schedule = { enabled: boolean; hour: number; keepDays: number; files: boolean; password: string };
export type LastRun = { at: string; ok: boolean; file?: string; size?: number; rows?: number; files?: number; error?: string; offsite?: { ok: boolean; message: string } };

export async function getSchedule(): Promise<Schedule> {
  const s = await getSetting<Partial<Schedule> | null>(K_SCHEDULE, null);
  return { enabled: s?.enabled ?? false, hour: Number.isInteger(s?.hour) ? s!.hour! : 3, keepDays: s?.keepDays && s.keepDays > 0 ? s.keepDays : 14, files: s?.files ?? true, password: s?.password ?? "" };
}
export const envPassword = () => process.env.BACKUP_PASSWORD ?? "";
/** Gece yedeğinin şifresi: .env'deki BACKUP_PASSWORD, yoksa ayarlardaki (çözülmüş). */
export async function schedulePassword(s?: Schedule): Promise<string> {
  if (envPassword().length >= 8) return envPassword();
  const x = s ?? (await getSchedule());
  try { return decrypt(x.password); } catch { return ""; }
}
export async function saveSchedule(s: Omit<Schedule, "password"> & { password?: string }) {
  const cur = await getSchedule();
  await setSetting(K_SCHEDULE, { ...s, password: s.password ? encrypt(s.password) : cur.password });
}

type Stored = { type: "none" | "s3" | "webdav"; s3?: Record<string, unknown>; webdav?: Record<string, unknown> };
export async function getOffsite(): Promise<OffsiteCfg> {
  const v = await getSetting<Stored | null>(K_OFFSITE, null);
  const str = (x: unknown) => (typeof x === "string" ? x : "");
  const dec = (x: unknown) => { try { return decrypt(str(x)); } catch { return ""; } };
  if (v?.type === "s3" && v.s3) {
    const s = v.s3;
    return { type: "s3", endpoint: str(s.endpoint), region: str(s.region) || "auto", bucket: str(s.bucket), prefix: str(s.prefix), accessKey: str(s.accessKey), secretKey: dec(s.secretKey), pathStyle: s.pathStyle !== false };
  }
  if (v?.type === "webdav" && v.webdav) return { type: "webdav", url: str(v.webdav.url), user: str(v.webdav.user), password: dec(v.webdav.password) };
  return { type: "none" };
}
/** Kaydeder; boş bırakılan gizli alan eski değerini korur. */
export async function saveOffsite(c: OffsiteCfg) {
  const old = await getOffsite();
  if (c.type === "s3") {
    const secret = c.secretKey || (old.type === "s3" ? old.secretKey : "");
    await setSetting(K_OFFSITE, { type: "s3", s3: { endpoint: c.endpoint, region: c.region, bucket: c.bucket, prefix: c.prefix, accessKey: c.accessKey, secretKey: secret ? encrypt(secret) : "", pathStyle: c.pathStyle } });
  } else if (c.type === "webdav") {
    const pw = c.password || (old.type === "webdav" ? old.password : "");
    await setSetting(K_OFFSITE, { type: "webdav", webdav: { url: c.url, user: c.user, password: pw ? encrypt(pw) : "" } });
  } else await setSetting(K_OFFSITE, { type: "none" });
}

export const lastRun = () => getSetting<LastRun | null>(K_LAST, null);

/** Zamanı geldi mi: açık, saat geçti ve bugün henüz alınmadı (İstanbul saati). */
export async function backupDue(now = new Date()): Promise<boolean> {
  const s = await getSchedule();
  if (!s.enabled) return false;
  const t = istNow(now);
  if (t.hour < s.hour) return false;
  return (await getSetting<string | null>(K_DAY, null)) !== t.day;
}

let running = false;

/** Gece yedeğini alır, eski yedekleri temizler, dış hedefe kopyalar. Sonucu kaydeder; hata olursa yöneticilere bildirim. */
export async function runNightlyBackup(now = new Date(), by = "Sistem (gece yedeği)"): Promise<LastRun> {
  if (running) return { at: now.toISOString(), ok: false, error: "Yedek zaten alınıyor" };
  running = true;
  const s = await getSchedule();
  await setSetting(K_DAY, istNow(now).day);
  let r: LastRun;
  try {
    const pw = await schedulePassword(s);
    if (pw.length < 8) throw new Error("Gece yedeği şifresi belirlenmemiş (Ayarlar → Yedekleme)");
    const saved = await saveServerBackupFull("gece", pw, by, s.files);
    r = { at: now.toISOString(), ok: true, file: saved.name, size: saved.size, rows: Object.values(saved.manifest.rows).reduce((a, b) => a + b, 0), files: saved.manifest.files.length };
    await pruneServerBackups(s.keepDays).catch(() => 0);
    const off = await getOffsite();
    if (off.type !== "none") {
      try {
        await offsiteUpload(off, saved.full, saved.name);
        const del = await offsitePrune(off, s.keepDays).catch(() => 0);
        r.offsite = { ok: true, message: `${offsiteLabel(off)} hedefine kopyalandı${del ? `, ${del} eski kopya silindi` : ""}` };
      } catch (e) {
        r.offsite = { ok: false, message: `${offsiteLabel(off)}: ${(e as Error).message.slice(0, 200)}` };
      }
    }
  } catch (e) {
    r = { at: now.toISOString(), ok: false, error: (e as Error).message.slice(0, 300) };
  } finally { running = false; }
  await setSetting(K_LAST, r);
  const label = r.ok ? `Gece yedeği alındı: ${r.file}${r.offsite ? ` · ${r.offsite.ok ? "dış kopya tamam" : `dış kopya alınamadı (${r.offsite.message})`}` : ""}` : `Gece yedeği alınamadı: ${r.error}`;
  await audit(null, "CREATE", "Backup", { label: label.slice(0, 500), isSystem: true }).catch(() => undefined);
  if (!r.ok || r.offsite?.ok === false) {
    const admins = await db.user.findMany({ where: { isActive: true, role: { code: "SUPERADMIN" } }, select: { id: true } }).catch(() => []);
    for (const a of admins) await sendPush(a.id, { title: "Yedekleme sorunu", body: r.ok ? `Dış kopya alınamadı: ${r.offsite?.message}` : `Gece yedeği alınamadı: ${r.error}`, url: "/ayarlar/yedekleme", tag: "yedek-sorun" }).catch(() => 0);
  }
  return r;
}
