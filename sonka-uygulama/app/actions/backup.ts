"use server";
// Yedekleme ayarları: gece yedeği (saat, saklama süresi, şifre), sunucu dışı kopya hedefi, şimdi yedek al, hedefi dene.
import { requirePerm, requireSuper } from "@/lib/auth";
import { done, fail } from "@/lib/action";
import { audit } from "@/lib/audit";
import { allow } from "@/lib/rateLimit";
import { envPassword, getOffsite, getSchedule, runNightlyBackup, saveOffsite, saveSchedule } from "@/lib/backupJob";
import { offsiteLabel, offsiteTest, type OffsiteCfg } from "@/lib/offsite";
import { assertPublicUrl } from "@/lib/net";

const PAGE = "/ayarlar/yedekleme";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function saveBackupSchedule(fd: FormData) {
  const me = await requirePerm("backup.create");
  const hour = Number(s(fd, "hour")), keepDays = Number(s(fd, "keepDays"));
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return fail("Saat 0 ile 23 arasında olmalı", PAGE);
  if (!Number.isInteger(keepDays) || keepDays < 1 || keepDays > 365) return fail("Saklama süresi 1 ile 365 gün arasında olmalı", PAGE);
  const p1 = String(fd.get("password") ?? ""), p2 = String(fd.get("passwordConfirm") ?? "");
  const cur = await getSchedule();
  if (p1 || p2) {
    if (p1.length < 8) return fail("Gece yedeği şifresi en az 8 karakter olmalı", PAGE);
    if (p1 !== p2) return fail("Gece yedeği şifreleri aynı değil", PAGE);
  }
  const enabled = fd.get("enabled") === "on";
  if (enabled && !p1 && !cur.password && envPassword().length < 8) return fail("Gece yedeğini açmak için bir yedek şifresi belirleyin", PAGE);
  await saveSchedule({ enabled, hour, keepDays, files: fd.get("files") === "on", password: p1 || undefined });
  await audit(me, "UPDATE", "Setting", { label: `Gece yedeği ${enabled ? `açık, saat ${String(hour).padStart(2, "0")}:00, ${keepDays} gün saklanır` : "kapalı"}${p1 ? " · yedek şifresi değişti" : ""}` });
  return done("Gece yedeği ayarları kaydedildi", PAGE);
}

function readOffsite(fd: FormData): OffsiteCfg {
  const type = s(fd, "type");
  if (type === "s3") return { type, endpoint: s(fd, "endpoint"), region: s(fd, "region") || "auto", bucket: s(fd, "bucket"), prefix: s(fd, "prefix").replace(/^\/+|\/+$/g, ""), accessKey: s(fd, "accessKey"), secretKey: String(fd.get("secretKey") ?? ""), pathStyle: fd.get("pathStyle") === "on" };
  if (type === "webdav") return { type, url: s(fd, "url"), user: s(fd, "user"), password: String(fd.get("davPassword") ?? "") };
  return { type: "none" };
}

async function check(c: OffsiteCfg): Promise<string | null> {
  if (c.type === "s3") {
    if (!c.endpoint || !c.bucket || !c.accessKey) return "Adres, klasör (bucket) ve erişim anahtarı gerekli";
    if (!/^https:\/\//i.test(c.endpoint) && process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS !== "1") return "Adres https:// ile başlamalı";
    if (!/^[a-z0-9][a-z0-9.-]{1,62}$/.test(c.bucket)) return "Klasör (bucket) adı geçersiz";
    if (!/^[\w./-]{0,200}$/.test(c.prefix) || c.prefix.includes("..")) return "Alt klasör adı geçersiz";
    try { await assertPublicUrl(c.endpoint); } catch (e) { return (e as Error).message; }
  } else if (c.type === "webdav") {
    if (!c.url || !c.user) return "Adres ve kullanıcı adı gerekli";
    if (!/^https:\/\//i.test(c.url) && process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS !== "1") return "Adres https:// ile başlamalı";
    try { await assertPublicUrl(c.url); } catch (e) { return (e as Error).message; }
  }
  return null;
}

/** Dış kopya hedefi yalnız süper yöneticide: verinin firmadan çıktığı yeri belirler. */
export async function saveBackupOffsite(fd: FormData) {
  const me = await requireSuper();
  const c = readOffsite(fd);
  const bad = await check(c);
  if (bad) return fail(bad, PAGE);
  await saveOffsite(c);
  await audit(me, "UPDATE", "Setting", { label: `Yedek dış kopya hedefi: ${offsiteLabel(c)}` });
  return done(c.type === "none" ? "Dış kopya kapatıldı" : "Dış kopya hedefi kaydedildi. \"Bağlantıyı dene\" ile deneyin.", PAGE);
}

export async function testBackupOffsite() {
  const me = await requireSuper();
  if (!(await allow(`offsite:test:${me.id}`, 10, 3600_000))) return fail("Çok sık denendi; biraz sonra tekrar deneyin", PAGE);
  const c = await getOffsite();
  if (c.type === "none") return fail("Önce bir hedef kaydedin", PAGE);
  let msg: string;
  try { msg = await offsiteTest(c); } catch (e) { return fail(`Bağlantı denemesi başarısız: ${(e as Error).message.slice(0, 200)}`, PAGE); }
  await audit(me, "UPDATE", "Setting", { label: `Yedek dış kopya hedefi denendi: ${offsiteLabel(c)}` });
  return done(msg, PAGE);
}

/** Gece yedeğini hemen alır (aynı ayarlarla: şifre, dosyalar, dış kopya). */
export async function runBackupNow() {
  const me = await requirePerm("backup.create");
  if (!(await allow(`backup:now:${me.id}`, 5, 3600_000))) return fail("Bir saatte en çok 5 kez", PAGE);
  const r = await runNightlyBackup(new Date(), me.name);
  if (!r.ok) return fail(`Yedek alınamadı: ${r.error}`, PAGE);
  return done(`Yedek alındı: ${r.file}${r.offsite ? ` · ${r.offsite.message}` : ""}`, PAGE);
}
