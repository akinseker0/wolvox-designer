import "server-only";
import { db } from "./db";
import { can, type CurrentUser } from "./auth";
import { d, tl, dayStart, dayEnd, isoDate } from "./format";
import { openItemsAllCached } from "./cari-aging";
import { OPEN_STATUSES, isOwn, remaining } from "./cheque";
import { cardSummaries } from "./cards";
import { getSetting, setSetting } from "./settings";

// [MÜŞTERİ REVİZE 2026-12-18] Sağ üstteki bildirim zili. Bildirimler ayrı tabloda tutulmaz; her açılışta mevcut kayıtlardan
// hesaplanır (bakım, vadeler, çek / senet, kredi kartı, görev ve hatırlatma, acil işler). Kişi yalnız yetkisi olanları görür.
// "Okundu" bilgisi kişi başına Setting anahtarında tutulur: anahtar listesi (bildirim.okundu:<userId>). Okunan bildirim, kaydı
// kapanana kadar listede kalır ama sayıya girmez.

export type Bildirim = {
  key: string; // okundu takibi için; tarih ya da tutar değişince yeni bildirim sayılır
  group: string; // Bakım, Alacak, Borç, Çek / senet, Kredi kartı, Görev, Hatırlatma, Acil servis
  title: string;
  detail: string;
  href: string;
  tone: "red" | "orange" | "blue";
  at: string; // sıralama için tarih (ISO)
};

const DAY = 86400000;
const iso = (x: Date) => x.toISOString().slice(0, 10);
/** "bugün", "3 gün kaldı", "2 gün geçti" */
function kalan(due: Date): string {
  const days = Math.round((dayStart(due).getTime() - dayStart().getTime()) / DAY);
  return days === 0 ? "bugün" : days > 0 ? `${days} gün kaldı` : `${-days} gün geçti`;
}
const toneOf = (due: Date) => (due < dayStart() ? "red" : due <= dayEnd() ? "orange" : "blue") as Bildirim["tone"];
const MAX_EACH = 10;

/** Bakım uyarısı kaç gün önceden başlasın (Setting bildirim.bakimGun ile değişir) */
export const BAKIM_GUN = 7;

export async function bildirimler(u: CurrentUser): Promise<Bildirim[]> {
  const out: Bildirim[] = [];
  const now = new Date(), start = dayStart(), end = dayEnd();
  const bakimGun = Math.max(0, Math.min(60, Number(await getSetting<number>("bildirim.bakimGun", BAKIM_GUN)) || BAKIM_GUN));
  const soon = dayEnd(new Date(now.getTime() + bakimGun * DAY));
  const jobs: Promise<void>[] = [];

  // 1) Bakım zamanı yaklaşan / geçen müşteriler ve bakım sözleşmeleri
  if (can(u, "maintenance.manage")) {
    jobs.push((async () => {
      const where = { status: "OPEN" as const, dueDate: { lte: soon }, customer: { deletedAt: null } };
      const [rows, total] = await Promise.all([
        db.maintenanceReminder.findMany({ where, orderBy: { dueDate: "asc" }, take: MAX_EACH, select: { id: true, dueDate: true, customer: { select: { id: true, name: true } } } }),
        db.maintenanceReminder.count({ where }),
      ]);
      for (const r of rows) out.push({ key: `bakim:${r.id}:${iso(r.dueDate)}`, group: "Bakım", title: `Bakım zamanı: ${r.customer.name}`, detail: `${d(r.dueDate)} · ${kalan(r.dueDate)}`, href: `/musteriler/${r.customer.id}`, tone: toneOf(r.dueDate), at: r.dueDate.toISOString() });
      if (total > rows.length) out.push({ key: `bakim-diger:${total}`, group: "Bakım", title: `${total - rows.length} bakım daha`, detail: `${bakimGun} gün içinde ya da geçmiş`, href: "/periyodik-bakim", tone: "blue", at: soon.toISOString() });
      const cs = await db.maintenanceContract.findMany({ where: { status: "AKTIF", nextDueAt: { lte: soon } }, orderBy: { nextDueAt: "asc" }, take: MAX_EACH, select: { id: true, contractNo: true, nextDueAt: true, customer: { select: { name: true } } } });
      for (const c of cs) if (c.nextDueAt) out.push({ key: `sozlesme:${c.id}:${iso(c.nextDueAt)}`, group: "Bakım", title: `Sözleşmeli bakım: ${c.customer.name}`, detail: `${c.contractNo} · ${d(c.nextDueAt)} · ${kalan(c.nextDueAt)}`, href: `/periyodik-bakim/sozlesmeler/${c.id}`, tone: toneOf(c.nextDueAt), at: c.nextDueAt.toISOString() });
    })());
  }

  // 2) Bugün vadesi gelen alacak ve borçlar (cari açık kalemler); vadesi geçenler tek satırda
  if (can(u, "cari.view")) {
    jobs.push((async () => {
      const items = (await openItemsAllCached(db)).filter((i) => i.due <= end);
      const names = new Map((await db.customer.findMany({ where: { id: { in: [...new Set(items.filter((i) => i.due >= start).map((i) => i.customerId))] } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
      for (const yon of ["alacak", "borc"] as const) {
        const mine = items.filter((i) => (yon === "alacak" ? i.open > 0 : i.open < 0));
        const today = mine.filter((i) => i.due >= start).sort((a, b) => Math.abs(b.open) - Math.abs(a.open));
        const late = mine.filter((i) => i.due < start);
        const label = yon === "alacak" ? "Alacak" : "Borç";
        for (const i of today.slice(0, MAX_EACH)) out.push({ key: `${yon}:${i.id}:${iso(i.due)}:${Math.abs(i.open).toFixed(2)}`, group: label, title: `Bugün vadesi gelen ${yon === "alacak" ? "alacak" : "borç"}: ${names.get(i.customerId) ?? "Cari"}`, detail: `${tl(Math.abs(i.open))}${i.docNo ? ` · ${i.docNo}` : ""}`, href: `/musteriler/${i.customerId}`, tone: "orange", at: i.due.toISOString() });
        if (today.length > MAX_EACH) out.push({ key: `${yon}-bugun-diger:${iso(start)}:${today.length}`, group: label, title: `Bugün ${today.length - MAX_EACH} ${yon === "alacak" ? "alacak" : "borç"} daha`, detail: tl(today.slice(MAX_EACH).reduce((s, i) => s + Math.abs(i.open), 0)), href: `/finans/cari/vade?yon=${yon}&durum=yaklasan&gun=1`, tone: "orange", at: end.toISOString() });
        if (late.length) {
          const sum = late.reduce((s, i) => s + Math.abs(i.open), 0);
          out.push({ key: `${yon}-gecen:${iso(start)}:${late.length}`, group: label, title: `Vadesi geçmiş ${late.length} ${yon === "alacak" ? "alacak" : "borç"}`, detail: `Toplam ${tl(sum)}`, href: `/finans/cari/vade?yon=${yon}&durum=gecen`, tone: "red", at: start.toISOString() });
        }
      }
    })());
  }

  // 3) Çek / senet: bugün vadesi gelenler tek tek, vadesi geçmiş açık evraklar tek satırda
  if (can(u, "ceksenet.view", "ceksenet.manage")) {
    jobs.push((async () => {
      const rows = await db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: { lte: end } }, orderBy: { dueDate: "asc" }, take: 300, select: { id: true, docType: true, dueDate: true, amount: true, paidAmount: true, serialNo: true, portfolioNo: true, customer: { select: { name: true } } } });
      const today = rows.filter((c) => c.dueDate >= start), late = rows.filter((c) => c.dueDate < start);
      for (const c of today.slice(0, MAX_EACH)) out.push({ key: `cek:${c.id}:${iso(c.dueDate)}`, group: "Çek / senet", title: `Bugün vadeli ${isOwn(c.docType) ? "ödenecek" : "alınacak"} evrak: ${c.customer.name}`, detail: `${tl(remaining(c))} · ${c.serialNo || c.portfolioNo}`, href: `/finans/cek-senet/${c.id}`, tone: "orange", at: c.dueDate.toISOString() });
      if (today.length > MAX_EACH) out.push({ key: `cek-bugun-diger:${iso(start)}:${today.length}`, group: "Çek / senet", title: `Bugün ${today.length - MAX_EACH} evrak daha`, detail: "", href: "/finans/cek-senet", tone: "orange", at: end.toISOString() });
      if (late.length) out.push({ key: `cek-gecen:${iso(start)}:${late.length}`, group: "Çek / senet", title: `Vadesi geçmiş ${late.length} açık evrak`, detail: `Toplam ${tl(late.reduce((s, c) => s + remaining(c), 0))}`, href: "/finans/cek-senet", tone: "red", at: start.toISOString() });
    })());
  }

  // 4) Kredi kartı son ödemesi 3 gün içinde ya da geçmiş
  if (can(u, "finance.allCash")) {
    jobs.push((async () => {
      const cards = (await cardSummaries({ open: true })).filter((c) => c.lastLeft > 0.009 && c.lastDue.getTime() <= dayEnd(new Date(now.getTime() + 3 * DAY)).getTime());
      for (const c of cards) out.push({ key: `kart:${c.id}:${iso(c.lastDue)}`, group: "Kredi kartı", title: `Kart son ödemesi: ${c.name}`, detail: `${tl(c.lastLeft)} · ${d(c.lastDue)} · ${kalan(c.lastDue)}`, href: `/finans/kredi-kartlari/${c.id}`, tone: toneOf(c.lastDue), at: c.lastDue.toISOString() });
    })());
  }

  // 5) Kişinin bugünkü / geciken görevleri ve zamanı gelen hatırlatmaları
  if (can(u, "tasks.own", "tasks.all")) {
    jobs.push((async () => {
      const [tasks, rems] = await Promise.all([
        db.task.findMany({ where: { assignedToId: u.id, status: "OPEN", dueAt: { lte: end } }, orderBy: { dueAt: "asc" }, take: MAX_EACH, select: { id: true, title: true, dueAt: true, customer: { select: { name: true } } } }),
        db.reminder.findMany({ where: { userId: u.id, status: "OPEN", remindAt: { lte: now } }, orderBy: { remindAt: "asc" }, take: MAX_EACH, select: { id: true, title: true, remindAt: true } }),
      ]);
      for (const t of tasks) out.push({ key: `gorev:${t.id}:${t.dueAt.toISOString()}`, group: "Görev", title: t.title, detail: `${t.customer ? `${t.customer.name} · ` : ""}${t.dueAt < start ? `${kalan(t.dueAt)}` : "bugün"}`, href: `/gorevler/${t.id}`, tone: t.dueAt < start ? "red" : "orange", at: t.dueAt.toISOString() });
      for (const r of rems) out.push({ key: `hatirlatma:${r.id}:${r.remindAt.toISOString()}`, group: "Hatırlatma", title: r.title, detail: d(r.remindAt), href: `/takvim?g=gun&t=${isoDate(r.remindAt)}`, tone: "orange", at: r.remindAt.toISOString() });
    })());
  }

  // 6) Açık acil işler (işleri gören) ya da kişiye atanmış acil işler (teknisyen)
  if (can(u, "workorders.viewAll") || can(u, "workorders.own")) {
    jobs.push((async () => {
      const all = can(u, "workorders.viewAll");
      const rows = await db.workOrder.findMany({ where: { priority: "ACIL", status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] }, ...(all ? {} : { technicianId: u.id }) }, orderBy: { createdAt: "asc" }, take: MAX_EACH, select: { id: true, orderNo: true, createdAt: true, technicianId: true, technician: { select: { name: true } }, customer: { select: { name: true } } } });
      for (const w of rows) out.push({ key: `acil:${w.id}:${w.technicianId ?? "-"}`, group: "Acil servis", title: `Acil servis #${w.orderNo}: ${w.customer.name}`, detail: !w.technicianId ? "Personel atanmadı" : w.technicianId === u.id ? "Size atandı" : `Personel: ${w.technician?.name ?? ""}`, href: `/is-emirleri/${w.id}`, tone: "red", at: w.createdAt.toISOString() });
    })());
  }

  await Promise.all(jobs);
  const rank = { red: 0, orange: 1, blue: 2 };
  return out.sort((a, b) => rank[a.tone] - rank[b.tone] || a.at.localeCompare(b.at));
}

const seenKey = (userId: string) => `bildirim.okundu:${userId}`;
export async function okunanlar(userId: string): Promise<string[]> {
  const v = await getSetting<unknown>(seenKey(userId), []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}
/** Gösterilen bildirimleri okundu say; listede artık olmayan eski anahtarlar atılır. */
export async function okunduSay(userId: string, keys: string[]) {
  await setSetting(seenKey(userId), [...new Set(keys)].slice(0, 500));
}
