// Zamanlanmış görevler. Sonka'da: santral arama kayıtları 5 dakikada bir, dolar kuru her gün 10:00 ve 16:00,
// periyodik bakım ve memnuniyet SMS'i seçilen saatte günde bir, kaçan çağrı SMS'i birkaç dakika içinde.
// Çalıştıran iki yol var, ikisi aynı anda açık olabilir (her görev kendi "son çalışma" kaydına bakar):
//  1) Sunucu süreci ayaktayken uygulama içi sayaç (instrumentation.ts, dakikada bir).
//  2) cPanel Cron Jobs: 5 dakikada bir `scripts/zamanlayici.sh` -> /api/zamanlayici (README).
import "server-only";
import { db } from "./db";
import { getSetting, setSetting } from "./settings";
import { updateFromTcmb } from "./fx";
import { syncRange } from "./pbxApi";
import { istNow, processAutoSms, runMaintenanceSms, runMissedCallSms, runSatisfactionSms } from "./sms/auto";
import { expireLinks } from "./pay/core";
import { audit } from "./audit";

/** Otomatik işler İşlem geçmişine "Sistem (otomatik)" olarak yazılır (16-ayarlar.md satır 158). */
const sysLog = (entityType: string, label: string, count?: number) => audit(null, "UPDATE", entityType, { label, count, isSystem: true }).catch(() => undefined);

type Result = Record<string, string>;
let busy = false;

const iso = (v: unknown) => (typeof v === "string" ? new Date(v) : null);

async function safe(out: Result, name: string, fn: () => Promise<string | null>) {
  try {
    const r = await fn();
    if (r) out[name] = r;
  } catch (e) {
    out[name] = `hata: ${e instanceof Error ? e.message.slice(0, 200) : "bilinmeyen"}`;
  }
}

/** Zamanı gelen görevleri çalıştırır; ne yapıldığını döner. Aynı süreçte üst üste binmez. */
export async function runDueJobs(now = new Date()): Promise<Result> {
  if (busy) return { durum: "zaten çalışıyor" };
  busy = true;
  const out: Result = {};
  try {
    const t = istNow(now);

    // Santral arama kayıtları: 5 dakikada bir (son çekimden 10 dk geriye örtüşerek; kayıtlar externalId ile tekil)
    await safe(out, "santral", async () => {
      const s = await db.pbxSetting.findFirst();
      if (!s?.isActive) return null;
      if (s.lastSyncAt && now.getTime() - s.lastSyncAt.getTime() < 4.5 * 60_000) return null;
      const from = s.lastSyncAt && now.getTime() - s.lastSyncAt.getTime() < 86400_000 ? new Date(s.lastSyncAt.getTime() - 10 * 60_000) : new Date(now.getTime() - 86400_000);
      await db.pbxSetting.update({ where: { id: s.id }, data: { lastSyncAt: now } });
      const n = await syncRange(s, from, now);
      if (n) await sysLog("Call", `Santral arama kayıtları çekildi: ${n} arama`, n);
      return `${n} arama işlendi`;
    });

    // Kaçan çağrı SMS'i (arama kayıtları çekildikten sonra)
    await safe(out, "kacanCagriSms", async () => { const n = await runMissedCallSms(now); if (n) await sysLog("SmsLog", `Kaçan çağrı SMS'i: ${n} gönderim`, n); return n ? `${n} SMS` : null; });

    // Dolar kuru: 10:00 ve 16:00 (İstanbul); kaçırılan dilim ilk fırsatta alınır
    await safe(out, "kur", async () => {
      const slot = t.hour >= 16 ? 16 : t.hour >= 10 ? 10 : null;
      if (slot == null) return null;
      const slotAt = new Date(`${t.day}T${String(slot).padStart(2, "0")}:00:00+03:00`);
      const last = iso(await getSetting<string | null>("fx.usd.checkedAt", null));
      if (last && last >= slotAt) return null;
      await setSetting("fx.usd.checkedAt", now.toISOString());
      const rate = await updateFromTcmb(null);
      await sysLog("ExchangeRate", rate ? `Otomatik kur kontrolü: 1 USD = ${rate.toLocaleString("tr-TR", { minimumFractionDigits: 4 })} ₺` : "Otomatik kur kontrolü: TCMB kuru alınamadı");
      return rate ? `kur ${rate}` : "TCMB kuru alınamadı";
    });

    // İş emri olaylarının otomatik SMS'leri (işlem anında da çalışır; burada kaçan olur ise yakalanır)
    await safe(out, "isSms", async () => { const n = await processAutoSms(); return n ? `${n} SMS` : null; });

    // Periyodik bakım ve memnuniyet SMS'i: seçilen saatten sonra günde bir (işaretler içeride)
    await safe(out, "bakimSms", async () => { const n = await runMaintenanceSms(now); if (n) await sysLog("SmsLog", `Periyodik bakım SMS'i: ${n} gönderim`, n); return n ? `${n} SMS` : null; });
    await safe(out, "memnuniyetSms", async () => { const n = await runSatisfactionSms(now); if (n) await sysLog("SmsLog", `Memnuniyet SMS'i: ${n} gönderim`, n); return n ? `${n} SMS` : null; });

    // Süresi dolan ödeme linkleri
    await safe(out, "odemeLinki", async () => { await expireLinks(); return null; });

    await setSetting("jobs.lastRunAt", now.toISOString());
  } finally {
    busy = false;
  }
  return out;
}

let started = false;
/** Uygulama içi sayaç: dakikada bir runDueJobs. ZAMANLAYICI=kapali ise başlamaz (yalnız cron kullanılır). */
export function startScheduler() {
  if (started || process.env.ZAMANLAYICI === "kapali") return;
  started = true;
  const tick = () => { void runDueJobs().catch(() => undefined); };
  setTimeout(tick, 30_000);
  setInterval(tick, 60_000).unref?.();
}
