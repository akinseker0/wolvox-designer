import "server-only";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { tl, isoDate } from "./format";
import { openItemsAllCached } from "./cari-aging";
import { OPEN_STATUSES, isOwn, remaining } from "./cheque";
import { cardSummaries } from "./cards";
import { visibleWhere } from "./wo";

// [MÜŞTERİ REVİZE 2026-12-18] Takvim: borç, alacak, çek / senet, bakım günü, kart son ödemesi, servis randevuları, görevler ve
// hatırlatmalar tek takvimde. Ayrı tablo yok; kayıtlar her açılışta mevcut verilerden toplanır, kişi yalnız yetkisi olanları görür.
// Hatırlatmalar "Görevler ve hatırlatmalar"daki kayıtların kendisidir: takvimden eklenir, kapatılır, sürüklenerek taşınır.

export type Katman = "servis" | "bakim" | "alacak" | "borc" | "cek" | "kart" | "gorev" | "hatirlatma";
export const KATMANLAR: { key: Katman; label: string; color: string }[] = [
  { key: "servis", label: "Servis", color: "aqua" },
  { key: "bakim", label: "Bakım", color: "blue" },
  { key: "alacak", label: "Alacak", color: "green" },
  { key: "borc", label: "Borç", color: "red" },
  { key: "cek", label: "Çek / senet", color: "green" },
  { key: "kart", label: "Kredi kartı", color: "orange" },
  { key: "gorev", label: "Görev", color: "purple" },
  { key: "hatirlatma", label: "Hatırlatma", color: "yellow" },
];

export type Olay = {
  id: string; // katman:kayıt
  layer: Katman;
  day: string; // yyyy-mm-dd (İstanbul)
  time?: string; // "14:30" (saati olanlar)
  title: string;
  detail: string;
  href: string;
  color: "aqua" | "blue" | "green" | "red" | "orange" | "yellow" | "purple";
  done?: boolean; // kapanmış görev / hatırlatma (üstü çizili)
  urgent?: boolean; // acil servis
  reminderId?: string; // açık hatırlatma: takvimde taşınır / kapatılır
};

const hm = (t: Date) => t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
/** Gece yarısına denk gelmeyen saatler gösterilir (yalnız tarihi olan kayıtlarda saat yok) */
const timeOf = (t: Date) => { const s = hm(t); return s === "00:00" ? undefined : s; };
const MAX = 2000;

/** Kişinin göreceği katmanlar */
export function katmanlar(u: CurrentUser): Katman[] {
  const out: Katman[] = [];
  if (can(u, "workorders.viewAll", "workorders.own")) out.push("servis");
  if (can(u, "maintenance.manage")) out.push("bakim");
  if (can(u, "cari.view")) out.push("alacak", "borc");
  if (can(u, "ceksenet.view", "ceksenet.manage")) out.push("cek");
  if (can(u, "finance.allCash")) out.push("kart");
  if (can(u, "tasks.own", "tasks.all")) out.push("gorev", "hatirlatma");
  return out;
}

/** from (dahil) – to (hariç) arasındaki takvim kayıtları */
export async function takvimOlaylari(u: CurrentUser, from: Date, to: Date): Promise<Olay[]> {
  const ks = new Set(katmanlar(u));
  const out: Olay[] = [];
  const jobs: Promise<void>[] = [];
  const range = { gte: from, lt: to };

  // Servis: randevusu ya da planlanan günü aralıkta olan işler (iptaller hariç), servis takvimiyle aynı kural
  if (ks.has("servis")) jobs.push((async () => {
    const rows = await db.workOrder.findMany({
      where: { AND: [visibleWhere(u), { status: { not: "CANCELLED" } }, { OR: [{ appointmentAt: range }, { appointmentAt: null, scheduledAt: range }] }] },
      select: { id: true, orderNo: true, status: true, priority: true, appointmentAt: true, scheduledAt: true, customer: { select: { name: true } }, service: { select: { name: true } }, technician: { select: { name: true } } },
      orderBy: [{ appointmentAt: "asc" }, { scheduledAt: "asc" }], take: MAX,
    });
    for (const w of rows) {
      const at = (w.appointmentAt ?? w.scheduledAt)!;
      const closed = w.status === "DONE" || w.status === "COMPLETED";
      out.push({ id: `servis:${w.id}`, layer: "servis", day: isoDate(at), time: w.appointmentAt ? hm(w.appointmentAt) : undefined, title: `${w.priority === "ACIL" ? "Acil · " : ""}${w.customer.name}`, detail: `#${w.orderNo} · ${w.service.name} · ${w.technician?.name ?? "Personel atanmadı"}`, href: `/is-emirleri/${w.id}`, color: w.priority === "ACIL" && !closed ? "red" : "aqua", done: closed, urgent: w.priority === "ACIL" });
    }
  })());

  // Bakım günü: açık bakım hatırlatmaları ve etkin sözleşmelerin gelecek bakımı
  if (ks.has("bakim")) jobs.push((async () => {
    const [rows, cs] = await Promise.all([
      db.maintenanceReminder.findMany({ where: { status: "OPEN", dueDate: range, customer: { deletedAt: null } }, orderBy: { dueDate: "asc" }, take: MAX, select: { id: true, dueDate: true, note: true, customer: { select: { id: true, name: true } } } }),
      db.maintenanceContract.findMany({ where: { status: "AKTIF", nextDueAt: range }, take: MAX, select: { id: true, contractNo: true, nextDueAt: true, customer: { select: { name: true } } } }),
    ]);
    for (const r of rows) out.push({ id: `bakim:${r.id}`, layer: "bakim", day: isoDate(r.dueDate), title: `Bakım: ${r.customer.name}`, detail: r.note ?? "", href: `/musteriler/${r.customer.id}`, color: "blue" });
    for (const c of cs) if (c.nextDueAt) out.push({ id: `sozlesme:${c.id}`, layer: "bakim", day: isoDate(c.nextDueAt), title: `Sözleşmeli bakım: ${c.customer.name}`, detail: c.contractNo, href: `/periyodik-bakim/sozlesmeler/${c.id}`, color: "blue" });
  })());

  // Alacak ve borç: cari açık kalemlerin vadesi (FIFO ile kapanmamış tutar)
  if (ks.has("alacak")) jobs.push((async () => {
    const items = (await openItemsAllCached(db)).filter((i) => i.due >= from && i.due < to);
    const names = new Map((await db.customer.findMany({ where: { id: { in: [...new Set(items.map((i) => i.customerId))] } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
    for (const i of items.slice(0, MAX)) {
      const alacak = i.open > 0;
      out.push({ id: `${alacak ? "alacak" : "borc"}:${i.id}`, layer: alacak ? "alacak" : "borc", day: isoDate(i.due), title: `${alacak ? "Alacak" : "Borç"}: ${names.get(i.customerId) ?? "Cari"}`, detail: `${tl(Math.abs(i.open))}${i.docNo ? ` · ${i.docNo}` : ""}`, href: `/musteriler/${i.customerId}`, color: alacak ? "green" : "red" });
    }
  })());

  // Çek / senet: açık evrakların vadesi; alınacak (müşteri evrakı) yeşil, ödenecek (kendi evrakımız) kırmızı
  if (ks.has("cek")) jobs.push((async () => {
    const rows = await db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: range }, orderBy: { dueDate: "asc" }, take: MAX, select: { id: true, docType: true, dueDate: true, amount: true, paidAmount: true, serialNo: true, portfolioNo: true, customer: { select: { name: true } } } });
    for (const c of rows) {
      const own = isOwn(c.docType);
      out.push({ id: `cek:${c.id}`, layer: "cek", day: isoDate(c.dueDate), title: `${own ? "Ödenecek" : "Alınacak"} ${c.docType.endsWith("SENEDI") ? "senet" : "çek"}: ${c.customer.name}`, detail: `${tl(remaining(c))} · ${c.serialNo || c.portfolioNo}`, href: `/finans/cek-senet/${c.id}`, color: own ? "red" : "green" });
    }
  })());

  // Kredi kartı son ödeme günü (ödenmemiş ekstre)
  if (ks.has("kart")) jobs.push((async () => {
    for (const c of await cardSummaries({ open: true })) {
      if (c.lastLeft > 0.009 && c.lastDue >= from && c.lastDue < to) out.push({ id: `kart:${c.id}`, layer: "kart", day: isoDate(c.lastDue), title: `Kart son ödemesi: ${c.name}`, detail: tl(c.lastLeft), href: `/finans/kredi-kartlari/${c.id}`, color: "orange" });
    }
  })());

  // Kişinin kendi görevleri ve hatırlatmaları (açık ve kapanmış)
  if (ks.has("gorev")) jobs.push((async () => {
    const [tasks, rems] = await Promise.all([
      // [MÜŞTERİ 2026-12-25] görevler yalnız takvimde: herkesin görevini yöneten, başkasına verdiği görevi de görür
      db.task.findMany({ where: { OR: [{ assignedToId: u.id }, ...(can(u, "tasks.all") ? [{ createdById: u.id }] : [])], status: { not: "CANCELLED" }, dueAt: range }, orderBy: { dueAt: "asc" }, take: MAX, select: { id: true, title: true, dueAt: true, status: true, customer: { select: { name: true } }, assignedTo: { select: { id: true, name: true } } } }),
      db.reminder.findMany({ where: { userId: u.id, remindAt: range }, orderBy: { remindAt: "asc" }, take: MAX, select: { id: true, title: true, note: true, remindAt: true, status: true } }),
    ]);
    for (const t of tasks) out.push({ id: `gorev:${t.id}`, layer: "gorev", day: isoDate(t.dueAt), time: timeOf(t.dueAt), title: t.title, detail: [t.customer?.name, t.assignedTo.id !== u.id ? t.assignedTo.name : null].filter(Boolean).join(" · "), href: `/gorevler/${t.id}`, color: "purple", done: t.status === "DONE" });
    for (const r of rems) out.push({ id: `hatirlatma:${r.id}`, layer: "hatirlatma", day: isoDate(r.remindAt), time: hm(r.remindAt), title: r.title, detail: r.note ?? "", href: `/takvim?g=gun&t=${isoDate(r.remindAt)}`, color: "yellow", done: r.status === "DONE", reminderId: r.status === "OPEN" ? r.id : undefined });
  })());

  await Promise.all(jobs);
  const order = new Map(KATMANLAR.map((k, i) => [k.key, i]));
  return out.sort((a, b) => a.day.localeCompare(b.day) || (a.time ?? "").localeCompare(b.time ?? "") || order.get(a.layer)! - order.get(b.layer)!);
}
