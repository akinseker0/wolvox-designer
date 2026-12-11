import { isoDate, parseDate } from "./format";
import { addDays, dayStart, monthKey } from "./finance";

/** Başlangıç (varsayılan ay başı) / Bitiş (varsayılan bugün), bitiş günü dahil */
export function dateRange(bas?: string | null, bit?: string | null) {
  const from = dayStart(parseDate(bas ?? undefined) ?? new Date(`${monthKey()}-01T00:00:00+03:00`));
  const last = dayStart(parseDate(bit ?? undefined) ?? new Date());
  return { from, to: addDays(last, 1), bas: isoDate(from), bit: isoDate(last) };
}
