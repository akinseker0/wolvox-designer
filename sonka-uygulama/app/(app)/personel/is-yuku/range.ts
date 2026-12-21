import { dayStart, isoDate } from "@/lib/format";
import { addDays } from "@/lib/finance";

/** Rapor aralığı: verilmezse bu ayın başından bugüne; ters verilirse yer değiştirir; en çok 5 yıl */
export function workloadRange(bas?: string, bit?: string) {
  const ok = (x?: string) => !!x && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
  const today = isoDate(new Date());
  let b = ok(bas) ? bas! : today.slice(0, 8) + "01";
  let e = ok(bit) ? bit! : today;
  if (b > e) [b, e] = [e, b];
  const from = dayStart(b);
  let to = addDays(dayStart(e), 1);
  if (+to - +from > 5 * 366 * 86400000) to = addDays(from, 5 * 366);
  const days = Math.max(1, Math.round((+to - +from) / 86400000));
  return { bas: b, bit: e, from, to, days };
}
