import "server-only";
// [MÜŞTERİ 2026-12-16] Ana sayfa dönem sekmeleri (Günlük / Haftalık / Aylık / Yıllık) ve kutuları.
// Her kutunun dönemle ilişkisi:
//  [Müşteri isteği, 2026-12-22] Tutar kutuları da seçili döneme bağlı ("bugün desem de haftalık desem de aynı yazıyor"):
//  - Toplam alacak / borç: cari açık kalemlerden vadesi seçili dönemin içinde olanlar. Vadesi bugünden önce geçmiş açık
//    kalemlerin toplamı ayrıca "vadesi geçmiş" diye kutunun başlığında yazar (dönemden bağımsız).
//  - Çek / senet: açık evraktan vadesi seçili dönemin içinde olanlar.
//  [Müşteri isteği, 2026-12-21] İş kutuları sadeleşti; açılan iş hemen "Bekleyen"e, biten iş "Tamamlanan"a düşer:
//  - Bekleyen servisler: henüz bitmemiş (Atanmamış, Atanan, Ertelenen) ve seçili dönemde planlanmış ya da açılmış servisler.
//    [Müşteri isteği, 2026-12-22] Eski "Bekleyen işler" ve "Yapılacak servis" kutuları tek kutu oldu; eski ?liste=servis adresi buna gider.
//  - Acil servis işleri: seçili dönemde açılmış, acil işaretli ve henüz bitmemiş işler.
//  - Biten servisler: dönem içinde biten işler (Yapıldı ve Tamamlanan); bitiş tarihi yoksa kapanış tarihi sayılır.
//  - Tahsilat: dönem içinde alınan tahsilatlar.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { dayStart, isoDate, n } from "./format";
import { addDays } from "./finance";
import { openItems } from "./cari-aging";
import { OPEN_STATUSES, isOwn, remaining } from "./cheque";

export const DONEM: [string, string][] = [["gun", "Günlük"], ["hafta", "Haftalık"], ["ay", "Aylık"], ["yil", "Yıllık"]];
/** bas / bit: yalnız "aralik" döneminde (iki tarih arası, YYYY-MM-DD) */
export type DashPeriod = { key: string; from: Date; to: Date; label: string; bas?: string; bit?: string; yil?: number };

/** İstanbul saatine göre bugünü içeren gün / hafta (Pzt–Paz) / ay / yıl. to hariç.
 *  [Müşteri isteği, 2026-12-21] "aralik": seçilen iki tarih arası (iki gün dahil); tarihler geçersiz, ters ya da 5 yıldan uzunsa v'deki döneme döner. */
export function dashPeriod(v?: string, bas?: string, bit?: string, yilParam?: string): DashPeriod {
  const isDay = (x?: string) => !!x && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
  // İki tarih de verildiyse dönem sekmesi ne olursa olsun aralık geçerlidir (ana sayfadaki tarih formu)
  if (isDay(bas) && isDay(bit) && bas! <= bit!) {
    const from = dayStart(bas!), to = addDays(dayStart(bit!), 1);
    if (+to - +from <= 5 * 366 * 86400000) {
      const f = (x: string) => x.split("-").reverse().join(".");
      return { key: "aralik", from, to, label: bas === bit ? f(bas!) : `${f(bas!)} – ${f(bit!)}`, bas, bit };
    }
  }
  const key = DONEM.some(([k]) => k === v) ? v! : "gun";
  const today = dayStart();
  const [y, m] = isoDate(today).split("-").map(Number);
  const fmt = (x: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" }).format(x);
  const p2 = (x: number) => String(x).padStart(2, "0");
  if (key === "hafta") {
    const wd = new Date(today.getTime() + 3 * 3600000).getUTCDay() || 7;
    const from = addDays(today, -(wd - 1)), to = addDays(from, 7);
    return { key, from, to, label: `${fmt(from)} – ${fmt(addDays(to, -1))}` };
  }
  if (key === "ay") {
    const from = dayStart(`${y}-${p2(m)}-01`), to = dayStart(m === 12 ? `${y + 1}-01-01` : `${y}-${p2(m + 1)}-01`);
    return { key, from, to, label: new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", month: "long", year: "numeric" }).format(from) };
  }
  // [Müşteri isteği, 2026-12-22] Yıllıkta yıl seçilebilir (liste dashYears); seçilmezse bu yıl
  if (key === "yil") {
    const sel = Number(yilParam);
    const yy = Number.isInteger(sel) && sel >= 1990 && sel <= 2100 ? sel : y;
    return { key, from: dayStart(`${yy}-01-01`), to: dayStart(`${yy + 1}-01-01`), label: String(yy), ...(yy !== y ? { yil: yy } : {}) };
  }
  return { key, from: today, to: addDays(today, 1), label: fmt(today) };
}

const OPEN_WO = ["CENTER", "ASSIGNED", "POSTPONED"] as const;

/** Kutu anahtarı → servis süzgeci (sayım ve liste aynı süzgeci kullanır); personel verilirse yalnız o kişinin (teknisyen ya da satıcı) işleri */
export function woWhere(key: string, p: DashPeriod, personel?: string): Prisma.WorkOrderWhereInput | null {
  const w = woBase(key, p);
  if (!w || !personel) return w;
  return { AND: [w, personel === "NONE" ? { technicianId: null } : { OR: [{ technicianId: personel }, { sellerId: personel }] }] };
}
function woBase(key: string, p: DashPeriod): Prisma.WorkOrderWhereInput | null {
  // "İş adedi": dönemde açılan işler (iptal edilenler hariç)
  if (key === "is") return { status: { not: "CANCELLED" }, createdAt: { gte: p.from, lt: p.to } };

  if (key === "tamamlanan") return { status: { in: ["DONE", "COMPLETED"] }, OR: [{ doneAt: { gte: p.from, lt: p.to } }, { doneAt: null, completedAt: { gte: p.from, lt: p.to } }] };
  if (key === "bekleyen" || key === "servis") return { status: { in: [...OPEN_WO] }, OR: [{ scheduledAt: { gte: p.from, lt: p.to } }, { createdAt: { gte: p.from, lt: p.to } }] };
  // [Müşteri isteği, 2026-12-22] Atanan servis işleri: personele atanmış, henüz bitmemiş ve seçili dönemde planlanmış ya da açılmış servisler
  if (key === "atanan") return { status: "ASSIGNED", technicianId: { not: null }, OR: [{ scheduledAt: { gte: p.from, lt: p.to } }, { createdAt: { gte: p.from, lt: p.to } }] };
  // [Müşteri isteği, 2026-12-22] Bekleyen ve acil işler de seçili dönemde açılanlara göre (önce tarihe bakılmıyordu)
  if (key === "acil") return { status: { in: [...OPEN_WO] }, priority: "ACIL", createdAt: { gte: p.from, lt: p.to } };
  return null;
}

export async function dashCounts(p: DashPeriod, show: { money: boolean; cheque: boolean; jobs: boolean; bakim?: boolean }, personel?: string) {
  const cnt = (k: string) => (show.jobs ? db.workOrder.count({ where: woWhere(k, p, personel)! }) : Promise.resolve(0));
  const [is, servis, tamamlanan, bekleyen, acil, items, cheques, paid, bakim, atanan] = await Promise.all([
    cnt("is"), cnt("servis"), cnt("tamamlanan"), cnt("bekleyen"), cnt("acil"),
    show.money ? openItems(db) : Promise.resolve([]),
    show.cheque ? db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: { gte: p.from, lt: p.to } }, select: { docType: true, amount: true, paidAmount: true } }) : Promise.resolve([]),
    show.money ? dashPayments(p, 100000) : Promise.resolve([]),
    show.bakim ? db.maintenanceReminder.count({ where: bakimWhere(p) }) : Promise.resolve(0),
    cnt("atanan"),
  ]);
  const due = items.filter((i) => i.due >= p.from && i.due < p.to);
  const late = items.filter((i) => i.due < dayStart());
  const sum = (l: typeof items) => Math.round(l.reduce((s, i) => s + i.open, 0) * 100) / 100;
  const inCh = cheques.filter((c) => !isOwn(c.docType)), outCh = cheques.filter((c) => isOwn(c.docType));
  return {
    is, servis, tamamlanan, bekleyen, acil, bakim, atanan,
    alacak: { due: sum(due.filter((i) => i.open > 0)), late: sum(late.filter((i) => i.open > 0)), cnt: due.filter((i) => i.open > 0).length },
    borc: { due: 0 - sum(due.filter((i) => i.open < 0)), late: 0 - sum(late.filter((i) => i.open < 0)), cnt: due.filter((i) => i.open < 0).length },
    cek: { cnt: cheques.length, inSum: inCh.reduce((s, c) => s + remaining(c), 0), outSum: outCh.reduce((s, c) => s + remaining(c), 0) },
    tahsilat: { sum: Math.round(paid.reduce((s, x) => s + x.amount, 0) * 100) / 100, cnt: paid.length },
  };
}

/** [Müşteri isteği, 2026-12-22] Periyodik servis bakım kutusu: periyodu girilmiş servis / bakımlardan (açık bakım hatırlatması)
 *  bakım tarihi seçili dönemin içinde olanlar. Kutu ve tıklayınca açılan liste aynı süzgeci kullanır. */
export function bakimWhere(p: DashPeriod): Prisma.MaintenanceReminderWhereInput {
  return { status: "OPEN", dueDate: { gte: p.from, lt: p.to }, customer: { deletedAt: null } };
}

/** Alacak / borç kutusunun listesi: vadesi seçili dönemin içinde olan açık cari kalemler */
export async function dashOpenItems(p: DashPeriod, yon: "alacak" | "borc") {
  const rows = (await openItems(db)).filter((i) => i.due >= p.from && i.due < p.to && (yon === "alacak" ? i.open > 0 : i.open < 0)).sort((a, b) => +a.due - +b.due);
  const names = new Map((await db.customer.findMany({ where: { id: { in: [...new Set(rows.map((r) => r.customerId))] } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
  return { rows, names };
}

export function dashCheques(p: DashPeriod) {
  return db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: { gte: p.from, lt: p.to } }, orderBy: { dueDate: "asc" }, take: 200, include: { customer: { select: { name: true } } } });
}

export type DashPayment = { id: string; amount: number; method: string; createdAt: Date; label: string; href: string | null; customer: string };

/** [DENETİM 2026-12-28] Tahsilat kutusu ve listesi tek kaynaktan: servis / satış tahsilatı (Payment) + cari tahsilat, çek / senet
 *  tahsili ve proje tahsilatı (kasa / banka hareketi). Geri alınanlar sayılmaz. Önce yalnız Payment okunuyordu; cari nakit ve
 *  havale tahsilatı kutuda görünmüyordu. take: listede en çok kaç satır (kutu hepsini sayar). */
export async function dashPayments(p: DashPeriod, take = 500): Promise<DashPayment[]> {
  const [pays, moves] = await Promise.all([
    db.payment.findMany({
      // cari kartından kartla tahsilat hem Payment hem kasa / banka hareketi yazar: kasa / banka hareketinden sayılır
      where: { reversedAt: null, method: { not: "OPEN" }, accountMovementId: null, createdAt: { gte: p.from, lt: p.to }, amount: { gt: 0 } }, orderBy: { createdAt: "desc" }, take,
      select: { id: true, amount: true, method: true, createdAt: true, workOrder: { select: { id: true, orderNo: true, customer: { select: { name: true } } } }, sale: { select: { id: true, saleNo: true, customer: { select: { name: true } } } }, customerId: true },
    }),
    db.cashMovement.findMany({
      where: { amount: { gt: 0 }, createdAt: { gte: p.from, lt: p.to }, OR: [{ kind: "TAHSILAT", refType: { in: ["AccountMovement", "ProjectCollection"] } }, { kind: "CEK_TAHSIL" }] },
      orderBy: { createdAt: "desc" }, take, select: { id: true, amount: true, method: true, createdAt: true, kind: true, refType: true, refId: true },
    }),
  ]);
  const refIds = (t: string) => [...new Set(moves.filter((m) => m.refType === t && m.refId).map((m) => m.refId!))];
  const [rev, ams, chs, pcs] = moves.length ? await Promise.all([
    db.cashMovement.findMany({ where: { kind: "IADE", amount: { lt: 0 }, OR: [{ refType: "CashMovement", refId: { in: moves.map((m) => m.id) } }, ...["AccountMovement", "Cheque", "ProjectCollection"].map((t) => ({ refType: t, refId: { in: refIds(t) } }))] }, select: { refType: true, refId: true } }),
    db.accountMovement.findMany({ where: { id: { in: refIds("AccountMovement") } }, select: { id: true, customerId: true, customer: { select: { name: true } } } }),
    db.cheque.findMany({ where: { id: { in: refIds("Cheque") } }, select: { id: true, customer: { select: { name: true } } } }),
    db.projectCollection.findMany({ where: { id: { in: refIds("ProjectCollection") } }, select: { id: true, project: { select: { id: true, name: true, customer: { select: { name: true } } } } } }),
  ]) : [[], [], [], []];
  const reversed = new Set(rev.map((r) => `${r.refType}|${r.refId}`));
  const am = new Map(ams.map((x) => [x.id, x])), ch = new Map(chs.map((x) => [x.id, x])), pc = new Map(pcs.map((x) => [x.id, x]));
  const out: DashPayment[] = [
    ...pays.map((x) => ({
      id: x.id, amount: n(x.amount), method: x.method, createdAt: x.createdAt,
      label: x.workOrder ? `Servis #${x.workOrder.orderNo}` : x.sale ? `Satış #${x.sale.saleNo}` : "Tahsilat",
      href: x.workOrder ? `/is-emirleri/${x.workOrder.id}` : x.sale ? `/satis/${x.sale.id}` : x.customerId ? `/musteriler/${x.customerId}/cari` : null,
      customer: x.workOrder?.customer.name ?? x.sale?.customer?.name ?? "—",
    })),
    ...moves.filter((m) => !reversed.has(`CashMovement|${m.id}`) && !reversed.has(`${m.refType}|${m.refId}`)).map((m) => {
      const a = m.refType === "AccountMovement" ? am.get(m.refId ?? "") : undefined, c = m.refType === "Cheque" ? ch.get(m.refId ?? "") : undefined, j = m.refType === "ProjectCollection" ? pc.get(m.refId ?? "") : undefined;
      return {
        id: m.id, amount: n(m.amount), method: m.method, createdAt: m.createdAt,
        label: m.kind === "CEK_TAHSIL" ? "Çek / senet tahsili" : j ? `Proje ${j.project.name}` : "Cari tahsilat",
        href: a ? `/musteriler/${a.customerId}/cari` : c ? `/finans/cek-senet/${c.id}` : j ? `/projeler/${j.project.id}` : null,
        customer: a?.customer.name ?? c?.customer?.name ?? j?.project.customer?.name ?? "—",
      };
    }),
  ];
  return out.sort((x, y) => +y.createdAt - +x.createdAt).slice(0, take);
}

/**
 * [Müşteri isteği, 2026-12-22] Yıllık yıl listesi: gelecek yıl her zaman, ileri yıllarda kayıt varsa o yıllar da (iş planı, vade, fatura vadesi);
 * geriye doğru son 5 yıl ve en eski kaydın yılı. Yeniden eskiye sıralı.
 */
export async function dashYears(thisYear: number) {
  const rows = await db.$queryRaw<{ lo: number | bigint | null; hi: number | bigint | null }[]>`
    SELECT MIN(y) AS lo, MAX(y) AS hi FROM (
      SELECT YEAR(DATE_ADD(\`createdAt\`, INTERVAL 3 HOUR)) AS y FROM \`WorkOrder\`
      UNION ALL SELECT YEAR(DATE_ADD(\`scheduledAt\`, INTERVAL 3 HOUR)) FROM \`WorkOrder\` WHERE \`scheduledAt\` IS NOT NULL
      UNION ALL SELECT YEAR(DATE_ADD(\`doneAt\`, INTERVAL 3 HOUR)) FROM \`WorkOrder\` WHERE \`doneAt\` IS NOT NULL
      UNION ALL SELECT YEAR(DATE_ADD(\`createdAt\`, INTERVAL 3 HOUR)) FROM \`Payment\`
      UNION ALL SELECT YEAR(DATE_ADD(\`dueDate\`, INTERVAL 3 HOUR)) FROM \`Cheque\`
      UNION ALL SELECT YEAR(DATE_ADD(\`createdAt\`, INTERVAL 3 HOUR)) FROM \`Invoice\`
      UNION ALL SELECT YEAR(DATE_ADD(\`dueDate\`, INTERVAL 3 HOUR)) FROM \`Invoice\` WHERE \`dueDate\` IS NOT NULL
    ) t WHERE y BETWEEN 1990 AND 2100`;
  // [MYSQL] Türkiye 2016'dan beri sabit UTC+3: yıl, saat +3 eklenerek bulunur (sunucuda saat dilimi tablosu gerekmez)
  const lo = Math.min(thisYear - 5, rows[0]?.lo != null ? Number(rows[0].lo) : thisYear);
  const hi = Math.max(thisYear + 1, rows[0]?.hi != null ? Number(rows[0].hi) : thisYear);
  return Array.from({ length: hi - lo + 1 }, (_, i) => hi - i);
}
