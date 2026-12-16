// [MÜŞTERİ 6b.13] Faturanın taksitli vade planı: tutar eşit taksitlere bölünür, ilk taksit vade tarihinde,
// sonrakiler seçilen ay aralığıyla. Cari hareket her taksit için ayrı vadeyle yazılır (lib/cari-core.ts), vade raporları buna göre çalışır.
// Kuruş farkı son taksitte.
import { isoDate, parseDate } from "./format";

export const MAX_INSTALLMENTS = 36;

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Tarihe ay ekler (İstanbul günü; ayın son gününü aşarsa ay sonuna çeker). */
export function addMonths(d: Date, k: number): Date {
  const [y, m, day] = isoDate(d).split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + k, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  const iso = `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(Math.min(day, last)).padStart(2, "0")}`;
  return parseDate(iso)!;
}

export type DuePart = { no: number; count: number; dueDate: Date | null; amount: number };

export function splitDue(amount: number, dueDate: Date | null, count = 1, months = 1): DuePart[] {
  const n = Math.max(1, Math.min(MAX_INSTALLMENTS, Math.floor(count) || 1));
  if (n === 1 || !dueDate) return [{ no: 1, count: 1, dueDate, amount: r2(amount) }];
  const each = Math.floor((amount / n) * 100) / 100;
  return Array.from({ length: n }, (_, i) => ({
    no: i + 1, count: n, dueDate: addMonths(dueDate, i * Math.max(1, months)),
    amount: i === n - 1 ? r2(amount - each * (n - 1)) : each,
  }));
}

/** Formdan taksit sayısı ve aralığı; taksit için vade tarihi şart. Hata metni döner, çağıran UserError atar. */
export function readDuePlan(fd: FormData, dueDate: Date | null): { installmentCount: number; installmentMonths: number } | string {
  const c = Math.floor(Number(fd.get("installmentCount") ?? 1)) || 1;
  const m = Math.floor(Number(fd.get("installmentMonths") ?? 1)) || 1;
  if (c < 1 || c > MAX_INSTALLMENTS) return (`Taksit sayısı 1 ile ${MAX_INSTALLMENTS} arasında olmalı`);
  if (m < 1 || m > 12) return ("Taksit aralığı 1 ile 12 ay arasında olmalı");
  if (c > 1 && !dueDate) return ("Taksitli vade için ilk taksitin vade tarihini seçin");
  return { installmentCount: c, installmentMonths: c > 1 ? m : 1 };
}
