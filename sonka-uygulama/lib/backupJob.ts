// Gece yedeği: ayarları, çalıştırma ve sonuç kaydı. Zamanlayıcı (lib/jobs.ts) her turda backupDue()'ya bakar.
// Şifre ve dış hedef anahtarları veritabanında DATA_KEY ile şifreli durur (lib/secret.ts); .env'de BACKUP_PASSWORD
// varsa o kullanılır. Şifre kaybolursa yedekler açılamaz: ekranda bunu açıkça söyleriz.
import "server-only";
import { createHmac } from "node:crypto";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";
import { getSetting, setSetting } from "./settings";
import { BackupError, openBackup, pruneServerBackups, saveServerBackupFull, type Opened } from "./backup";
import { offsiteLabel, offsitePrune, offsiteUpload, type OffsiteCfg } from "./offsite";
import { istNow } from "./sms/auto";
import { audit } from "./audit";
import { sendPush } from "./push";
import { syncFileCopy } from "./fileCopy";

export const K_SCHEDULE = "backup.schedule";
export const K_OFFSITE = "backup.offsite";
export const K_LAST = "backup.lastRun";
export const K_DAY = "backup.lastDay";
/** Geri yüklemede bu ayarlar şimdiki hâliyle kalır (yedekteki eski hâl gelmez). */
export const PRESERVE_ON_RESTORE = [K_SCHEDULE, K_OFFSITE, K_LAST, K_DAY, "db.panel", "db.ozel"];

export type Schedule = { enabled: boolean; hour: number; keepDays: number; files: boolean; password: string };
export type LastRun = { at: string; ok: boolean; file?: string; size?: number; rows?: number; files?: number; error?: string; offsite?: { ok: boolean; message: string }; photos?: { ok: boolean; copied?: number; total?: number; error?: string } };

export async function getSchedule(): Promise<Schedule> {
  const s = await getSetting<Partial<Schedule> | null>(K_SCHEDULE, null);
  // [2026-12-22] Kullanıcı isteği: yedek kendiliğinden alınsın; ayar hiç kaydedilmemişse gece yedeği açıktır.
  return { enabled: s?.enabled ?? true, hour: Number.isInteger(s?.hour) ? s!.hour! : 3, keepDays: s?.keepDays && s.keepDays > 0 ? s.keepDays : 14, files: s?.files ?? true, password: s?.password ?? "" };
}
export const envPassword = () => process.env.BACKUP_PASSWORD ?? "";

/** [2026-12-22] Şifresiz yedek (kullanıcı isteği): dosyalar yine şifrelenir ama anahtar kullanıcıya sorulmaz; sunucudaki
 *  DATA_KEY'den türetilir. Yedek bu sunucuda (ya da aynı DATA_KEY'li sunucuda) kendiliğinden açılır. Sunucu taşınırken
 *  .env'deki DATA_KEY de taşınmalı (entegrasyon şifreleri için zaten gerekli). */
export function autoBackupKey(): string {
  const base = process.env.DATA_KEY || process.env.AUTH_SECRET || "";
  if (base.length < 32) throw new Error("DATA_KEY (ya da AUTH_SECRET) en az 32 karakter olmalı (.env)");
  return createHmac("sha256", base).update("sonka-yedek|v1").digest("base64url");
}

/** Yedeği açarken sırayla denenen anahtarlar: yazılan şifre, otomatik anahtar, .env şifresi, eski gece yedeği şifresi. */
export async function knownBackupKeys(typed?: string): Promise<string[]> {
  const out: string[] = [];
  if (typed) out.push(typed);
  try { out.push(autoBackupKey()); } catch { /* anahtar yok */ }
  if (envPassword().length >= 8) out.push(envPassword());
  try { const p = decrypt((await getSchedule()).password); if (p) out.push(p); } catch { /* yok */ }
  return [...new Set(out)];
}

/** Gece yedeğinin şifresi: .env'deki BACKUP_PASSWORD, yoksa otomatik anahtar (kullanıcıya şifre sorulmaz). */
export async function schedulePassword(_s?: Schedule): Promise<string> {
  if (envPassword().length >= 8) return envPassword();
  return autoBackupKey();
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
    // [2026-12-25] gece yedeği yalnız veritabanı; fotoğraf ve belgeler ayrı klasöre tek kopya, her gece yalnız yeniler
    const saved = await saveServerBackupFull(by === "Sistem (gece yedeği)" ? "gece" : "elle", pw, by, false); // [DENETİM] "Şimdi yedek al" listede Elle yazsın
    r = { at: now.toISOString(), ok: true, file: saved.name, size: saved.size, rows: Object.values(saved.manifest.rows).reduce((a, b) => a + b, 0), files: 0 };
    try { const c = await syncFileCopy(); r.photos = { ok: true, copied: c.copied, total: c.total }; }
    catch (e) { r.photos = { ok: false, error: (e as Error).message.slice(0, 200) }; }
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
  if (!r.ok || r.offsite?.ok === false || r.photos?.ok === false) {
    const admins = await db.user.findMany({ where: { isActive: true, role: { code: "SUPERADMIN" } }, select: { id: true } }).catch(() => []);
    for (const a of admins) await sendPush(a.id, { title: "Yedekleme sorunu", body: !r.ok ? `Gece yedeği alınamadı: ${r.error}` : r.photos?.ok === false ? `Fotoğraf kopyası alınamadı: ${r.photos.error}` : `Dış kopya alınamadı: ${r.offsite?.message}`, url: "/ayarlar/yedekleme", tag: "yedek-sorun" }).catch(() => 0);
  }
  return r;
}

/** Bilinen anahtarlar açamadı: eski usulle (elle şifreyle) alınmış yedek; ekran şifre ister. */
export class NeedPassword extends Error {}

/** Yedeği bilinen anahtarlarla açar (kullanıcıya şifre sormadan). Hiçbiri açmazsa NeedPassword. */
export async function openBackupAuto(file: string, typed?: string): Promise<Opened> {
  for (const k of await knownBackupKeys(typed)) {
    try { return await openBackup(file, k); }
    catch (e) { if (e instanceof BackupError && e.message === "Yedek şifresi yanlış") continue; throw e; }
  }
  throw new NeedPassword(typed ? "Yazılan şifre bu yedeği açmadı" : "Bu yedek eski usulle bir şifreyle alınmış; açmak için o şifreyi yazın");
}
