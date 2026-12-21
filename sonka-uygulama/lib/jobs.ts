// Zamanlanmış görevler. Sonka'da: santral arama kayıtları 5 dakikada bir, dolar kuru her gün 10:00 ve 16:00,
// periyodik bakım ve memnuniyet SMS'i seçilen saatte günde bir, kaçan çağrı SMS'i birkaç dakika içinde.
// Çalıştıran iki yol var, ikisi aynı anda açık olabilir (her görev kendi "son çalışma" kaydına bakar):
//  1) Sunucu süreci ayaktayken uygulama içi sayaç (instrumentation.ts, dakikada bir).
//  2) cPanel Cron Jobs: 5 dakikada bir `scripts/zamanlayici.sh` -> /api/zamanlayici (README).
import "server-only";
import { userHasPermWhere } from "./perms";
import { db } from "./db";
import { getSetting, setSetting } from "./settings";
import { updateFromTcmb } from "./fx";
import { syncRange } from "./pbxApi";
import { FEATURES } from "./features";
import { istNow, processAutoSms, runMaintenanceSms, runMissedCallSms, runSatisfactionSms } from "./sms/auto";
import { expireLinks } from "./pay/core";
import { audit } from "./audit";
import { cardSummaries } from "./cards";
import { sendPush } from "./push";
import { copyRecurring } from "./incomeExpense";
import { backupDue, runNightlyBackup } from "./backupJob";

/** Otomatik işler İşlem geçmişine "Sistem (otomatik)" olarak yazılır (16-ayarlar.md satır 158). */
const sysLog = (entityType: string, label: string, count?: number) => audit(null, "UPDATE", entityType, { label, count, isSystem: true }).catch(() => undefined);

type Result = Record<string, string>;
let busy = false;

const iso = (v: unknown) => (typeof v === "string" ? new Date(v) : null);

/** ZAMANLAYICI=kur: yalnız dolar kuru ve gece yedeği çalışır (demo: dışarıya SMS / santral isteği gitmesin, kur gelsin). */
const onlyKur = () => process.env.ZAMANLAYICI === "kur";
const DEMO_JOBS = new Set(["kur", "geceYedegi"]);

async function safe(out: Result, name: string, fn: () => Promise<string | null>) {
  if (onlyKur() && !DEMO_JOBS.has(name)) return;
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
      if (!FEATURES.santral) return null;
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
      const last = iso(await getSetting<string | null>("fx.usd.checkedAt", null));
      if (slot == null) {
        // Hiç kur yoksa (yeni kurulum, demo) saati beklemeden al; alınamazsa saatte bir yeniden dene
        if (await db.exchangeRate.count()) return null;
        if (last && now.getTime() - last.getTime() < 3600_000) return null;
      } else {
        const slotAt = new Date(`${t.day}T${String(slot).padStart(2, "0")}:00:00+03:00`);
        if (last && last >= slotAt) return null;
      }
      await setSetting("fx.usd.checkedAt", now.toISOString());
      const r = await updateFromTcmb(null);
      await sysLog("ExchangeRate", "rate" in r ? `Otomatik kur kontrolü: 1 USD = ${r.rate.toLocaleString("tr-TR", { minimumFractionDigits: 4 })} ₺` : `Otomatik kur kontrolü: TCMB kuru alınamadı (${r.error})`);
      return "rate" in r ? `kur ${r.rate}` : `TCMB kuru alınamadı: ${r.error}`;
    });

    // İş emri olaylarının otomatik SMS'leri (işlem anında da çalışır; burada kaçan olur ise yakalanır)
    await safe(out, "isSms", async () => { const n = await processAutoSms(); return n ? `${n} SMS` : null; });

    // Periyodik bakım ve memnuniyet SMS'i: seçilen saatten sonra günde bir (işaretler içeride)
    await safe(out, "bakimSms", async () => { const n = await runMaintenanceSms(now); if (n) await sysLog("SmsLog", `Periyodik bakım SMS'i: ${n} gönderim`, n); return n ? `${n} SMS` : null; });
    await safe(out, "memnuniyetSms", async () => { const n = await runSatisfactionSms(now); if (n) await sysLog("SmsLog", `Memnuniyet SMS'i: ${n} gönderim`, n); return n ? `${n} SMS` : null; });

    // Kredi kartı son ödemesi: 09:00'dan sonra günde bir, son ödemesi 3 gün içinde ya da geçmiş ve ödenmemiş ekstre varsa
    // finans yetkililerine ve kartı kullanana bildirim (web push). Kartı olmayan firmada hiçbir şey yapmaz.
    await safe(out, "kartSonOdeme", async () => {
      if (t.hour < 9) return null;
      if ((await getSetting<string | null>("cards.dueNotifiedDay", null)) === t.day) return null;
      await setSetting("cards.dueNotifiedDay", t.day);
      const due = (await cardSummaries({ open: true })).filter((c) => c.lastLeft > 0.009 && c.lastDue.getTime() < now.getTime() + 3 * 86400000);
      if (!due.length) return null;
      const users = await db.user.findMany({ where: { isActive: true, OR: [{ role: { code: "SUPERADMIN" } }, userHasPermWhere("finance.allCash")] }, select: { id: true } });
      const holders = (await db.bankAccount.findMany({ where: { id: { in: due.map((c) => c.id) }, cardHolderUserId: { not: null } }, select: { cardHolderUserId: true } })).map((b) => b.cardHolderUserId!);
      const body = due.map((c) => `${c.name}: ${c.lastLeft.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺, son ödeme ${c.lastDue.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}${c.overdue ? " (gecikti)" : ""}`).join(" · ");
      let sent = 0;
      for (const id of new Set([...users.map((u) => u.id), ...holders])) sent += await sendPush(id, { title: "Kredi kartı son ödemesi", body, url: "/finans/kredi-kartlari", tag: "kart-son-odeme" }).catch(() => 0);
      return `${due.length} kart, ${sent} bildirim`;
    });

    // [MÜŞTERİ 12b.12] Gelir / gider: ayın ilk çalışmasında önceki ayın "her ay tekrarlanır" kalemleri bu aya açılır
    // (Ayarlar: ledger.autoRecurring, varsayılan açık). Ödeme bilgisi kopyalanmaz; kalemler "ödenmedi" olarak gelir.
    await safe(out, "gelirGiderTekrar", async () => {
      const month = t.day.slice(0, 7);
      if ((await getSetting<string | null>("ledger.recurringMonth", null)) === month) return null;
      await setSetting("ledger.recurringMonth", month);
      if (!(await getSetting<boolean>("ledger.autoRecurring", true))) return null;
      const k = await copyRecurring(month);
      if (k) await sysLog("LedgerItem", `${k} tekrarlanan gelir / gider kalemi ${month} ayına otomatik açıldı`, k);
      return k ? `${k} kalem` : null;
    });

    // Süresi dolan ödeme linkleri
    await safe(out, "odemeLinki", async () => { await expireLinks(); return null; });

    // [MÜŞTERİ REVİZE 2026-12-17] Zamanı gelen hatırlatmalar: telefon bildirimi (Web Push), her hatırlatma için bir kez
    await safe(out, "hatirlatma", async () => {
      const due = await db.reminder.findMany({ where: { status: "OPEN", notifiedAt: null, remindAt: { lte: now } }, take: 200, select: { id: true, userId: true, title: true } });
      let sent = 0;
      for (const r of due) {
        // önce işaretle: gönderim yavaşsa bir sonraki tur aynı hatırlatmayı ikinci kez göndermesin
        if (!(await db.reminder.updateMany({ where: { id: r.id, notifiedAt: null }, data: { notifiedAt: now } })).count) continue;
        sent += await sendPush(r.userId, { title: "Hatırlatma", body: r.title, url: "/gorevler", tag: `hat-${r.id}` }).catch(() => 0);
      }
      return due.length ? `${due.length} hatırlatma, ${sent} bildirim` : null;
    });

    // Gece yedeği: Ayarlar → Yedekleme'de açıksa seçilen saatten sonra günde bir (en sonda; uzun sürebilir)
    await safe(out, "geceYedegi", async () => {
      if (!(await backupDue(now))) return null;
      const r = await runNightlyBackup(now);
      return r.ok ? `yedek alındı: ${r.file}${r.offsite ? ` (${r.offsite.ok ? "dış kopya tamam" : "dış kopya alınamadı"})` : ""}` : `hata: ${r.error}`;
    });

    await setSetting("jobs.lastRunAt", now.toISOString());
  } finally {
    busy = false;
  }
  return out;
}

let started = false;
/** Uygulama içi sayaç: dakikada bir runDueJobs. ZAMANLAYICI=kapali ise başlamaz (yalnız cron kullanılır);
 *  ZAMANLAYICI=kur ise yalnız dolar kuru alınır (demo). */
export function startScheduler() {
  if (started || process.env.ZAMANLAYICI === "kapali") return;
  started = true;
  const tick = () => { void runDueJobs().catch(() => undefined); };
  setTimeout(tick, 30_000);
  setInterval(tick, 60_000).unref?.();
}
