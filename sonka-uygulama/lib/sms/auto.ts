// Otomatik SMS (15-santral-sms.md, /santral/sms/otomatik): servis olayları, periyodik bakım, kaçan çağrı, memnuniyet.
// Servis olayları iş geçmişine (WorkOrderEvent) yazılır; işlem bitince (işlem geri alınırsa olay da yoktur) burada okunur
// ve kurala göre SMS gider. Zamanlayıcı (lib/jobs.ts) aynı işi 5 dakikada bir yedek olarak tekrarlar.
import "server-only";
import { db } from "@/lib/db";
import { d, dtText, n, normPhone, tl } from "@/lib/format";
import { activeSms, deliverSms, type Outgoing } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";
import { EVENT } from "@/lib/wo";
import { jl } from "@/lib/jsonList";
import { ratingFor, ratingUrlEnv } from "@/lib/rating";

const TZ = "Europe/Istanbul";

/** İş geçmişi olay adı -> otomatik SMS kuralı */
export const EVENT_AUTO: Record<string, string> = {
  [EVENT.CREATED]: "WORK_ORDER_CREATED",
  [EVENT.ASSIGNED]: "TECHNICIAN_ASSIGNED",
  [EVENT.POSTPONED]: "WORK_POSTPONED",
  [EVENT.DONE]: "WORK_DONE",
  [EVENT.PAYMENT]: "PAYMENT_RECEIVED",
  [EVENT.CANCELLED]: "WORK_CANCELLED",
};

export const isMobile = (p: string | null | undefined) => !!p && /^5\d{9}$/.test(p);

/** İstanbul saatiyle o anın parçaları */
export function istNow(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
  const day = `${parts.year}-${parts.month}-${parts.day}`;
  return { day, hour: Number(parts.hour), minute: Number(parts.minute), weekday: parts.weekday as string, dayStart: new Date(`${day}T00:00:00+03:00`) };
}

let running = false;
let again = false;

/** İşlemden sonra çağrılır: yanıt gönderildikten sonra bekleyen olayların SMS'lerini işler. */
export function kickAutoSms() {
  const run = () => { void processAutoSms().catch(() => undefined); };
  void import("next/server")
    .then(({ after }) => { try { after(run); } catch { setTimeout(run, 1500); } })
    .catch(() => setTimeout(run, 1500));
}

/** Son 1 saatteki işlenmemiş servis olaylarına kural uygular. Olay önce sahiplenilir (iki kez SMS gitmez). */
export async function processAutoSms(): Promise<number> {
  if (running) { again = true; return 0; }
  running = true;
  let sent = 0;
  try {
    do {
      again = false;
      const since = new Date(Date.now() - 3600_000);
      const events = await db.workOrderEvent.findMany({ where: { smsAt: null, createdAt: { gte: since }, type: { in: Object.keys(EVENT_AUTO) } }, orderBy: { createdAt: "asc" }, take: 200 });
      if (!events.length) break;
      const rules = new Map((await db.autoSmsRule.findMany({ where: { enabled: true } })).map((r) => [r.event, r]));
      const provider = rules.size ? await activeSms() : null;
      const render = await basicVars();
      for (const ev of events) {
        const claim = await db.workOrderEvent.updateMany({ where: { id: ev.id, smsAt: null }, data: { smsAt: new Date() } });
        if (!claim.count) continue;
        const rule = rules.get(EVENT_AUTO[ev.type]);
        if (!rule || !provider) continue;
        // "Erteleme kaldırıldı" ve merkeze alma teknisyen ataması değildir
        if (ev.type === EVENT.ASSIGNED && ev.description === "Erteleme kaldırıldı") continue;
        const wo = await db.workOrder.findUnique({
          where: { id: ev.workOrderId },
          include: { customer: { select: { id: true, name: true, phone: true } }, technician: { select: { name: true } }, service: { select: { name: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
        });
        if (!wo) continue;
        if (ev.type === EVENT.ASSIGNED && !wo.technicianId) continue;
        const group = wo.partnerId ? `PARTNER:${wo.partnerId}` : "COMPANY";
        if (!jl(rule.groups).includes(group)) continue;
        const to = normPhone(wo.customer.phone);
        if (!isMobile(to)) continue; // müşterinin cep telefonu yoksa SMS gitmez
        const paid = wo.payments.reduce((s, p) => s + n(p.amount), 0);
        const data = (ev.data ?? {}) as { amount?: number };
        const text = render(rule.body, wo.customer.name, {
          isno: String(wo.orderNo),
          tarih: wo.scheduledAt ? (dtText(wo.scheduledAt).endsWith("00:00") ? d(wo.scheduledAt) : dtText(wo.scheduledAt)) : "",
          personel: wo.technician?.name ?? "",
          hizmet: wo.service?.name ?? "",
          tutar: tl(wo.totalAmount),
          odenen: tl(paid),
          kalan: tl(Math.max(0, n(wo.totalAmount) - paid)),
          tahsilat: data.amount != null ? tl(data.amount) : "",
          // [MÜŞTERİ 2026-12-25] değerlendirme bağlantısı yalnız işlem tamamlandığında (APP_URL yoksa boş)
          degerlendirme: ev.type === EVENT.DONE && rule.body.includes("{degerlendirme}") ? ratingUrlEnv((await ratingFor(wo.id)).token) : "",
        });
        const r = await deliverSms([{ to: to!, text, customerId: wo.customer.id, workOrderId: wo.id }], { kind: `AUTO:${EVENT_AUTO[ev.type]}` }, provider);
        sent += r.sent;
      }
    } while (again);
  } finally {
    running = false;
  }
  return sent;
}

// ───────── Periyodik bakım ─────────

/** Seçili zamanlara göre bugün SMS gidecek hatırlatmalar (yalnız kendi müşterilerimiz, cep telefonu olanlar) */
export async function maintenanceDueToday(offsets: number[], now = new Date()) {
  const { dayStart } = istNow(now);
  const days = offsets.map((o) => ({ o, from: new Date(dayStart.getTime() - o * 86400_000) }));
  if (!days.length) return [];
  const rows = await db.maintenanceReminder.findMany({
    where: { status: "OPEN", customer: { partnerId: null, deletedAt: null }, OR: days.map((x) => ({ dueDate: { gte: x.from, lt: new Date(x.from.getTime() + 86400_000) } })) },
    select: { id: true, dueDate: true, lastSmsAt: true, customer: { select: { id: true, name: true, phone: true } } },
  });
  return rows.filter((r) => isMobile(normPhone(r.customer.phone)) && !(r.lastSmsAt && r.lastSmsAt >= dayStart));
}

/** Gönderim saatinde günde bir kez: her zaman dilimi için bir SMS (aynı gün aynı hatırlatmaya ikinci kez gitmez). */
export async function runMaintenanceSms(now = new Date()): Promise<number> {
  const s = await db.maintenanceSmsSetting.findFirst();
  if (!s?.enabled || !s.template || !jl<number>(s.offsets).length) return 0;
  if (istNow(now).hour < s.hour) return 0;
  const provider = await activeSms();
  if (!provider) return 0;
  const rows = await maintenanceDueToday(jl<number>(s.offsets), now);
  if (!rows.length) return 0;
  const render = await basicVars();
  const seen = new Set<string>();
  const items: (Outgoing & { rid: string })[] = [];
  for (const r of rows) {
    const p = normPhone(r.customer.phone)!;
    if (seen.has(p)) continue;
    seen.add(p);
    items.push({ to: p, text: render(s.template, r.customer.name, { bakimtarihi: d(r.dueDate) }), customerId: r.customer.id, rid: r.id });
  }
  // Önce işaretle (aynı anda iki çalıştırmada çift gitmesin), gönderilemeyenlerin işareti geri alınır
  const claimed: typeof items = [];
  for (const it of items) {
    const c = await db.maintenanceReminder.updateMany({ where: { id: it.rid, OR: [{ lastSmsAt: null }, { lastSmsAt: { lt: istNow(now).dayStart } }] }, data: { lastSmsAt: new Date() } });
    if (c.count) claimed.push(it);
  }
  if (!claimed.length) return 0;
  const res = await deliverSms(claimed, { kind: "MAINTENANCE" }, provider);
  const ok = new Set(res.okTo);
  const failed = claimed.filter((i) => !ok.has(i.to)).map((i) => i.rid);
  if (failed.length) await db.maintenanceReminder.updateMany({ where: { id: { in: failed } }, data: { lastSmsAt: null } });
  return res.sent;
}

// ───────── Memnuniyet ─────────

/** İş yapıldıktan sonraki gün, seçilen saatten sonra bir kez; partner müşterileri hariç; aynı müşteriye günde bir. */
export async function runSatisfactionSms(now = new Date()): Promise<number> {
  const s = await db.satisfactionSmsSetting.findFirst();
  if (!s?.enabled || !s.template) return 0;
  const t = istNow(now);
  if (t.hour < s.delayHours) return 0; // delayHours alanı gönderim saatini tutar (08–20)
  const provider = await activeSms();
  if (!provider) return 0;
  const yStart = new Date(t.dayStart.getTime() - 86400_000);
  const wos = await db.workOrder.findMany({
    where: { status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: yStart, lt: t.dayStart }, partnerId: null, customer: { partnerId: null, deletedAt: null } },
    select: { id: true, orderNo: true, customer: { select: { id: true, name: true, phone: true } } },
  });
  if (!wos.length) return 0;
  const already = await db.smsLog.findMany({ where: { kind: "SATISFACTION", OR: [{ workOrderId: { in: wos.map((w) => w.id) } }, { customerId: { in: wos.map((w) => w.customer.id) }, createdAt: { gte: t.dayStart } }] }, select: { workOrderId: true, customerId: true } });
  const doneWo = new Set(already.map((a) => a.workOrderId)), doneCust = new Set(already.map((a) => a.customerId));
  const render = await basicVars();
  const items: Outgoing[] = [];
  const seen = new Set<string>();
  for (const w of wos) {
    const p = normPhone(w.customer.phone);
    if (!isMobile(p) || doneWo.has(w.id) || doneCust.has(w.customer.id) || seen.has(w.customer.id)) continue;
    seen.add(w.customer.id);
    items.push({ to: p!, text: render(s.template, w.customer.name, { isno: String(w.orderNo) }), customerId: w.customer.id, workOrderId: w.id });
  }
  if (!items.length) return 0;
  return (await deliverSms(items, { kind: "SATISFACTION" }, provider)).sent;
}

// ───────── Kaçan çağrı ─────────

/** Mesai içi mi (İstanbul saati; cumartesi/pazar seçiliyse mesai dışı) */
export function inWorkHours(s: { workStart: string; workEnd: string; saturdayOff: boolean; sundayOff: boolean }, at: Date) {
  const t = istNow(at);
  if (t.weekday === "Sat" && s.saturdayOff) return false;
  if (t.weekday === "Sun" && s.sundayOff) return false;
  return t.hour >= Number(s.workStart) && t.hour < Number(s.workEnd);
}

/**
 * Cevapsız gelen aramaya birkaç dakika içinde SMS. Gitmez: 3 dk içinde geri dönüldüyse ya da sonra görüşüldüyse,
 * "geri arandı" işaretlendiyse, aynı numaraya son 12 saatte gittiyse, cep değilse, personel numarasıysa.
 */
export async function runMissedCallSms(now = new Date()): Promise<number> {
  const s = await db.missedCallSmsSetting.findFirst();
  if (!s?.enabled) return 0;
  const provider = await activeSms();
  if (!provider) return 0;
  const calls = await db.call.findMany({
    where: { direction: "IN", answered: false, callbackDoneAt: null, startedAt: { gte: new Date(now.getTime() - 3600_000), lte: new Date(now.getTime() - 3 * 60_000) } },
    orderBy: { startedAt: "asc" },
    select: { id: true, fromNumber: true, startedAt: true, customer: { select: { id: true, name: true } } },
  });
  if (!calls.length) return 0;
  const staff = new Set((await db.user.findMany({ where: { phone: { not: null } }, select: { phone: true } })).map((u) => normPhone(u.phone)).filter(Boolean) as string[]);
  const render = await basicVars();
  const items: Outgoing[] = [];
  const seen = new Set<string>();
  for (const c of calls) {
    const p = normPhone(c.fromNumber);
    if (!isMobile(p) || staff.has(p!) || seen.has(p!)) continue;
    const variants = [p!, `0${p}`, `90${p}`, `+90${p}`];
    const talked = await db.call.count({ where: { answered: true, startedAt: { gt: c.startedAt }, OR: [{ direction: "IN", fromNumber: { in: variants } }, { direction: "OUT", toNumber: { in: variants } }] } });
    if (talked) continue;
    const recent = await db.smsLog.count({ where: { kind: "MISSED_CALL", to: p!, createdAt: { gte: new Date(now.getTime() - 12 * 3600_000) } } });
    if (recent) continue;
    seen.add(p!);
    const tpl = inWorkHours(s, c.startedAt) ? s.templateInHours : s.templateOutHours;
    if (!tpl) continue;
    items.push({ to: p!, text: render(tpl, c.customer?.name ?? "müşterimiz"), customerId: c.customer?.id ?? null });
  }
  if (!items.length) return 0;
  return (await deliverSms(items, { kind: "MISSED_CALL" }, provider)).sent;
}
