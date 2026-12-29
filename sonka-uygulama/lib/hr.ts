import "server-only";
import { db } from "./db";
import { n } from "./format";
import { monthBounds } from "./finance";
import { sideTabs } from "./menu-tabs";

// [MÜŞTERİ 13] Personel carisi ve raporları

export const MOVE_TYPES: Record<string, { label: string; owed: 1 | -1 | 0; advance: 1 | -1 | 0; cost: boolean; cash: -1 | 0 }> = {
  MAAS_TAHAKKUK: { label: "Maaş tahakkuku", owed: 1, advance: 0, cost: true, cash: 0 },
  PRIM: { label: "Prim", owed: 1, advance: 0, cost: true, cash: 0 },
  EK_ODEME: { label: "Ek ödeme", owed: 1, advance: 0, cost: true, cash: 0 },
  FAZLA_MESAI: { label: "Fazla mesai", owed: 1, advance: 0, cost: true, cash: 0 },
  MASRAF: { label: "Personel masrafı (cebinden)", owed: 1, advance: 0, cost: true, cash: 0 },
  SGK: { label: "SGK / işveren maliyeti", owed: 0, advance: 0, cost: true, cash: 0 },
  ODEME: { label: "Ödeme", owed: -1, advance: 0, cost: false, cash: -1 },
  AVANS: { label: "Avans", owed: 0, advance: 1, cost: false, cash: -1 },
  AVANS_MAHSUP: { label: "Avans mahsubu", owed: -1, advance: -1, cost: false, cash: 0 },
};
/** Hak türleri (ekrandan tek tek girilen) */
export const ACCRUAL_TYPES = ["MAAS_TAHAKKUK", "PRIM", "EK_ODEME", "FAZLA_MESAI", "MASRAF", "SGK"] as const;

export const LEAVE_TYPES: Record<string, string> = { YILLIK: "Yıllık izin", MAZERET: "Mazeret izni", RAPOR: "Raporlu", UCRETSIZ: "Ücretsiz izin" };

export const fullName = (e: { firstName: string; lastName: string }) => `${e.firstName} ${e.lastName}`.trim();
const r2 = (x: number) => Math.round(x * 100) / 100;

type Mv = { type: string; amount: unknown };
/** owed: personele ödenecek kalan (eksi = fazla ödendi); advance: açık avans */
export function balances(moves: Mv[]) {
  let owed = 0, advance = 0;
  for (const m of moves) {
    const t = MOVE_TYPES[m.type]; if (!t) continue;
    const a = n(m.amount as never);
    owed += t.owed * a; advance += t.advance * a;
  }
  return { owed: r2(owed), advance: r2(advance) };
}

export async function balancesByEmployee(ids?: string[]) {
  const rows = await db.employeeMovement.groupBy({ by: ["employeeId", "type"], _sum: { amount: true }, where: ids ? { employeeId: { in: ids } } : {} });
  const out = new Map<string, { owed: number; advance: number }>();
  for (const r of rows) {
    const t = MOVE_TYPES[r.type]; if (!t) continue;
    const b = out.get(r.employeeId) ?? { owed: 0, advance: 0 };
    const a = n(r._sum.amount);
    b.owed = r2(b.owed + t.owed * a); b.advance = r2(b.advance + t.advance * a);
    out.set(r.employeeId, b);
  }
  return out;
}

/** Verilen tarihte geçerli maaş (geçerlilik başlangıcı en yeni olan) */
export function salaryAt<T extends { validFrom: Date }>(list: T[], at = new Date()) {
  return [...list].filter((s) => s.validFrom <= at).sort((a, b) => +b.validFrom - +a.validFrom)[0] ?? null;
}

/** İki tarih arası iş günü (cumartesi-pazar hariç; resmî tatiller elle düzeltilir) */
export function workDays(from: Date, to: Date) {
  let k = 0;
  // Tarihler İstanbul gün başı olarak saklanır; sunucu saat diliminden bağımsız saymak için +3 saat kaydırılıp UTC günü kullanılır.
  const day = (x: Date) => { const t = new Date(x.getTime() + 3 * 3600_000); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 12); };
  const end = day(to);
  for (let t = day(from); t <= end; t += 86400000) { const w = new Date(t).getUTCDay(); if (w !== 0 && w !== 6) k++; }
  return k;
}

/** Bu yılın yıllık izin durumu: hak (yıllık + devreden), kullanılan, kalan */
/** İstanbul saatine göre yıl (sunucu UTC'de çalışsa da 1 Ocak izni doğru yıla düşer) */
export const trYear = (x: Date = new Date()) => new Date(x.getTime() + 3 * 3600_000).getUTCFullYear();

/** [2026-12-29 prova] Devreden izin tek bir yıla eklenir (önce her yılın hakkına ekleniyordu, her yıl yeniden kullanılabiliyordu).
 *  O yıl: personelin ilk yıllık izin kaydının yılı; hiç yıllık izin kaydı yoksa bu yıl (devreden henüz kullanılmadı, bu yıla görünür).
 *  Yıllık izin hakkı sınırsız, ne yazıldıysa o (kullanıcı kararı 2026-12-28). */
export function carryYear(leaves: { type: string; startDate: Date }[]) {
  const ys = leaves.filter((l) => l.type === "YILLIK").map((l) => trYear(l.startDate));
  return ys.length ? Math.min(...ys) : trYear();
}

/** firstYillik: sayfa izinlerin yalnız bir kısmını okuyorsa personelin ilk yıllık izninin tarihi (firstLeaveDates); verilmezse leaves'ten bulunur. */
export function leaveStatus(e: { annualLeaveDays: unknown; leaveCarryOver: unknown }, leaves: { type: string; days: unknown; startDate: Date }[], year = trYear(), firstYillik?: Date | null) {
  const cy = firstYillik !== undefined ? (firstYillik ? trYear(firstYillik) : trYear()) : carryYear(leaves);
  const carry = year === cy ? n(e.leaveCarryOver as never) : 0;
  const right = n(e.annualLeaveDays as never) + carry;
  const used = leaves.filter((l) => l.type === "YILLIK" && trYear(l.startDate) === year).reduce((s, l) => s + n(l.days as never), 0);
  return { right, carry, used, left: Math.round((right - used) * 10) / 10 };
}

/** Personel başına ilk yıllık izin kaydının tarihi (devredenin eklendiği yıl için). */
export async function firstLeaveDates(employeeIds: string[]) {
  if (!employeeIds.length) return new Map<string, Date>();
  const g = await db.leaveRecord.groupBy({ by: ["employeeId"], where: { employeeId: { in: employeeIds }, type: "YILLIK" }, _min: { startDate: true } });
  return new Map(g.filter((x) => x._min.startDate).map((x) => [x.employeeId, x._min.startDate!]));
}

/** [MÜŞTERİ 13c.3] Aylık personel maliyeti: hak türleri (maaş, prim, ek ödeme, mesai, masraf, SGK) + bağlı kullanıcının o ay oluşan hakedişleri */
export async function personnelCost(month: string) {
  const b = monthBounds(month);
  const [emps, moves] = await Promise.all([
    db.employee.findMany({ select: { id: true, firstName: true, lastName: true, userId: true, active: true }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] }),
    db.employeeMovement.groupBy({ by: ["employeeId", "type"], _sum: { amount: true }, where: { period: month } }),
  ]);
  const userIds = emps.map((e) => e.userId).filter((x): x is string => !!x);
  const earn = userIds.length ? await db.earning.groupBy({ by: ["userId"], _sum: { amount: true }, where: { userId: { in: userIds }, type: { not: "FIRMA_PAYI" }, createdAt: { gte: b.from, lt: b.to } } }) : [];
  const earnBy = new Map(earn.map((e) => [e.userId!, n(e._sum.amount)]));
  const rows = emps.map((e) => {
    const get = (t: string) => n(moves.find((m) => m.employeeId === e.id && m.type === t)?._sum.amount);
    const r = { id: e.id, name: fullName(e), active: e.active, salary: get("MAAS_TAHAKKUK"), prim: get("PRIM") + get("EK_ODEME"), overtime: get("FAZLA_MESAI"), expense: get("MASRAF"), sgk: get("SGK"), earnings: e.userId ? earnBy.get(e.userId) ?? 0 : 0, total: 0 };
    r.total = r2(r.salary + r.prim + r.overtime + r.expense + r.sgk + r.earnings);
    return r;
  }).filter((r) => r.active || r.total);
  return rows;
}

/** Personel sayfalarının sekmeleri: menüdeki "Personel" alt menüsü (yetkiye göre) */
/** Personel sayfalarının sekmeleri: yalnız sol menüde olmayan Personel sayfaları ("Yeni personel" listedeki "Personel ekle" düğmesinde). */
export const hrTabs = () => sideTabs("hr", undefined, ["/personel/yeni"]);
