// [MÜŞTERİ 2026-12-25] Servis saati: planlanan tarihin yanında zorunlu saat. Saat, randevu başlangıcı (appointmentAt)
// olarak saklanır; aynı gün birden fazla işi olan personel hangisine saat kaçta gideceğini görür.
import { UserError } from "./action";
import { isoDate, parseDate } from "./format";

/** Formda saat alanı (scheduledTime) yoksa undefined (eski formlar, toplu yükleme); varsa boş olamaz. */
export function serviceTime(fd: FormData, day: Date | null): Date | null | undefined {
  if (!fd.has("scheduledTime")) return undefined;
  const t = String(fd.get("scheduledTime") ?? "").trim();
  if (!t) throw new UserError("Servis saatini seçin");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) throw new UserError("Servis saati okunamadı (ss:dd)");
  if (!day) throw new UserError("Planlanan tarihi seçin");
  return parseDate(`${isoDate(day)}T${t}`);
}

/** Tarih değişince saat korunur: randevunun saati yeni güne taşınır. */
export function moveTime(appointmentAt: Date | null, day: Date): Date | null {
  if (!appointmentAt) return null;
  const hm = appointmentAt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul", hour12: false });
  return parseDate(`${isoDate(day)}T${hm}`);
}
