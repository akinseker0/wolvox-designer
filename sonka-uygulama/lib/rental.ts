import "server-only";
import type { Prisma } from "@prisma/client";
import { n } from "./format";
import { dayStart, addDays } from "./finance";

/** Kiralama (09-kiralama.md) yardımcıları. */
export type RentalItem = { productId?: string | null; name: string; serialNo?: string | null; qty: number };
export const RENTAL_STATUS: Record<string, string> = { ACTIVE: "Aktif", ENDED: "Sona erdi", CANCELLED: "İptal" };
export const INST_STATUS: Record<string, string> = { ODENMEDI: "Ödenmedi", KISMI: "Kısmi", ODENDI: "Ödendi", GECIKTI: "Gecikti" };
export const INST_BADGE: Record<string, string> = { ODENMEDI: "b-CENTER", KISMI: "b-POSTPONED", ODENDI: "b-COMPLETED", GECIKTI: "b-CANCELLED" };

/** y-m'nin d. günü (İstanbul gece yarısı); ay sonunu aşarsa ayın son günü. */
export function dueOn(y: number, m0: number, d: number): Date {
  const last = new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();
  const dd = Math.min(d, last);
  return new Date(`${y}-${String(m0 + 1).padStart(2, "0")}-${String(dd).padStart(2, "0")}T00:00:00+03:00`);
}

const ymd = (d: Date) => { const s = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d).split("-").map(Number); return { y: s[0], m0: s[1] - 1, d: s[2] }; };

/** İlk vade: başlangıç ayındaki ödeme günü; o gün başlangıçtan önceyse sonraki ay. */
export function schedule(start: Date, months: number, payDay: number, fromIndex = 0): Date[] {
  const s = ymd(start);
  const first = dueOn(s.y, s.m0, payDay) < dayStart(start) ? 1 : 0;
  const out: Date[] = [];
  for (let i = fromIndex; i < fromIndex + months; i++) {
    const k = s.m0 + first + i;
    out.push(dueOn(s.y + Math.floor(k / 12), ((k % 12) + 12) % 12, payDay));
  }
  return out;
}

/** Taksit durumu: vadesi geçmiş ve tam ödenmemişse GECIKTI (türetilir). */
export function instState(i: { dueDate: Date; amount: Prisma.Decimal; paid: Prisma.Decimal; status: string }, today = dayStart(new Date())) {
  if (i.status === "ODENDI" || n(i.paid) >= n(i.amount) - 0.009) return "ODENDI";
  if (i.dueDate < today) return "GECIKTI";
  return n(i.paid) > 0 ? "KISMI" : "ODENMEDI";
}

export function endDate(c: { startDate: Date; months: number }) {
  const s = ymd(c.startDate);
  return addDays(dueOn(s.y + Math.floor((s.m0 + c.months) / 12), (s.m0 + c.months) % 12, s.d), -1);
}

/** Sıradaki bakım: başlangıç + (açılmış bakım işi sayısı + 1) × aralık. */
export function nextMaintenance(c: { startDate: Date; maintenanceMonths: number | null }, doneCount: number): Date | null {
  if (!c.maintenanceMonths) return null;
  const s = ymd(c.startDate);
  const k = s.m0 + c.maintenanceMonths * (doneCount + 1);
  return dueOn(s.y + Math.floor(k / 12), k % 12, s.d);
}

export const parseItems = (v: Prisma.JsonValue): RentalItem[] => (Array.isArray(v) ? (v as RentalItem[]) : []);

/** İçinde bulunulan ayın [başı, sonraki ayın başı) aralığı (İstanbul). */
export function monthRange(d = new Date()) {
  const s = ymd(d);
  return [dueOn(s.y, s.m0, 1), dueOn(s.y + Math.floor((s.m0 + 1) / 12), (s.m0 + 1) % 12, 1)] as const;
}
export const fmtDate = (d: Date | null | undefined) => (d ? d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—");

/** Liste/detay için hesaplanmış sözleşme özeti. */
export function contractView<I extends { dueDate: Date; amount: Prisma.Decimal; paid: Prisma.Decimal; status: string }>(c: { startDate: Date; months: number; maintenanceMonths: number | null; status: string; installments: I[]; workOrders: { status: string }[] }, today = dayStart(new Date())) {
  const inst = c.installments.map((i) => ({ ...i, state: instState(i, today) }));
  const overdue = inst.filter((i) => i.state === "GECIKTI");
  const overdueSum = overdue.reduce((a, i) => a + n(i.amount) - n(i.paid), 0);
  const total = inst.reduce((a, i) => a + n(i.amount), 0), paid = inst.reduce((a, i) => a + n(i.paid), 0);
  const maint = c.status === "ACTIVE" ? nextMaintenance(c, c.workOrders.filter((w) => w.status !== "CANCELLED").length) : null;
  const next = inst.find((i) => i.state !== "ODENDI") ?? null;
  return { inst, overdue, overdueSum, total, paid, rest: total - paid, maint, next, end: endDate(c) };
}
