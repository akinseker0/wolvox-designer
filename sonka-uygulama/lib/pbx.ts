// Santral ve SMS (15-santral-sms.md) — yardımcılar
import "server-only";
import { db } from "@/lib/db";
import { SMS_KEYS, INTEGRATIONS } from "@/lib/integrations";

export const PBX_TABS: [string, string][] = [
  ["/santral", "Özet ve canlı"], ["/santral/aramalar", "Aramalar"], ["/santral/geri-ara", "Geri aranacak"], ["/santral/ara", "Numara ile ara"],
  ["/santral/bakim-aramalari", "Bakım aramaları"], ["/santral/memnuniyet", "Memnuniyet aramaları"], ["/santral/raporlar", "Raporlar"],
  ["/santral/programdan", "Programdan aramalar"], ["/santral/sms", "SMS"], ["/santral/ayarlar", "Ayarlar"],
];
export const SMS_TABS: [string, string][] = [
  ["/santral/sms", "SMS gönder"], ["/santral/sms/sablonlar", "Hazır metinler"], ["/santral/sms/gecmis", "Geçmiş"], ["/santral/sms/otomatik", "Otomatik SMS"], ["/santral/sms/ayarlar", "SMS ayarları"],
];

/** Periyodik bakım SMS'inin ve alacak hatırlatmasının (WhatsApp) varsayılan metinleri */
export const D_MAINT_SMS = "Sayın {musteri}, cihazınızın periyodik bakım zamanı {bakimtarihi}. Randevu için {firmatel} numarasından bize ulaşabilirsiniz. Servis kayıtlarınız: {hesabim} {firma}";
export const D_WA_REMINDER = "Merhaba {musteri}, {isno} numaralı işinizden {tutar} ödemeniz bulunmaktadır.\nIBAN: {iban}\n{firma} {firmatel}";

export const TOPIC: Record<string, string> = { ARIZA: "Arıza", RANDEVU: "Randevu", FIYAT: "Fiyat sordu", SIKAYET: "Şikayet", ODEME: "Ödeme", DIGER: "Bilgi / diğer" };
export const MAINT_CALL: Record<string, string> = { ALACAK: "Randevu verildi", DUSUNECEK: "Tekrar ara", ULASILAMADI: "Ulaşılamadı", ISTEMIYOR: "İstemiyor" };
export const SAT_CALL: Record<string, string> = { MEMNUN: "Memnun", SORUN: "Sorun var", ULASILAMADI: "Ulaşılamadı", ISTEMIYOR: "Görüşmek istemedi" };
export const SMS_KIND: Record<string, string> = { MANUAL: "Tek kişi", BULK: "Toplu", MAINTENANCE: "Periyodik bakım", MISSED_CALL: "Kaçan çağrı", SATISFACTION: "Memnuniyet", PAYLINK: "Ödeme linki", PORTAL_OTP: "Giriş kodu" };
export const smsKind = (k: string) => SMS_KIND[k] ?? (k.startsWith("AUTO") ? "Otomatik" : k);

export const AUTO_EVENTS: { key: string; label: string; body: string }[] = [
  { key: "WORK_ORDER_CREATED", label: "Servis kaydı açıldığında", body: "Sayın {musteri}, {isno} numaralı servis kaydınız alınmıştır. Planlanan tarih: {tarih}. {firma}" },
  { key: "TECHNICIAN_ASSIGNED", label: "Personel atandığında", body: "Sayın {musteri}, {tarih} tarihli servisiniz için personelimiz {personel} görevlendirilmiştir. {firma}" },
  { key: "WORK_POSTPONED", label: "Servis ertelendiğinde", body: "Sayın {musteri}, {isno} numaralı servisiniz {tarih} tarihine ertelenmiştir. {firma}" },
  { key: "WORK_DONE", label: "İşlem tamamlandığında", body: "Sayın {musteri}, servisiniz tamamlandı. Tutar: {tutar}, ödenen: {odenen}, kalan: {kalan}. Servis kayıtlarınız: {hesabim} {firma}" },
  { key: "PAYMENT_RECEIVED", label: "Ödeme alındığında", body: "Sayın {musteri}, {tahsilat} tutarındaki ödemeniz alınmıştır. Kalan borcunuz: {kalan}. {firma}" },
  { key: "WORK_CANCELLED", label: "Servis iptal edildiğinde", body: "Sayın {musteri}, {isno} numaralı servis kaydınız iptal edilmiştir. {firma}" },
];
export const AUTO_VARS = ["{musteri}", "{firma}", "{isno}", "{tarih}", "{personel}", "{hizmet}", "{tutar}", "{odenen}", "{kalan}", "{tahsilat}", "{hesabim}", "{degerlendirme}"];
export const BASIC_VARS = ["{musteri}", "{firma}", "{firmatel}", "{hesabim}"];
export const MAINT_OFFSETS: [number, string][] = [[-30, "1 ay kala"], [-15, "15 gün kala"], [-7, "1 hafta kala"], [-3, "3 gün kala"], [-1, "1 gün kala"], [0, "Bakım günü"], [7, "1 hafta geçince"]];

/** Santral ayarı (yoksa null) ve bağlantının açık olup olmadığı */
export async function pbxInfo() {
  const s = await db.pbxSetting.findFirst();
  return { setting: s, active: !!s?.isActive };
}

/** Aktif SMS sağlayıcısı (Entegrasyonlar'daki SMS kayıtlarından) */
export async function smsProvider() {
  const s = await db.integrationSetting.findFirst({ where: { key: { in: SMS_KEYS }, enabled: true } });
  return s ? INTEGRATIONS.find((i) => i.key === s.key) ?? null : null;
}

export function fmtDur(sec: number | null | undefined): string {
  const s = Math.max(0, Math.round(sec ?? 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Geri aranacaklar: son 7 günde cevapsız gelen, dönülmemiş ve sonradan aynı numarayla görüşülmemiş aramalar */
export async function openCallbacks() {
  const { addDays, dayStart } = await import("@/lib/finance");
  const rows = await db.call.findMany({
    where: { direction: "IN", answered: false, callbackDoneAt: null, startedAt: { gte: addDays(dayStart(new Date()), -7) } },
    orderBy: { startedAt: "asc" }, include: { customer: { select: { id: true, name: true } } },
  });
  if (!rows.length) return rows;
  const later = await db.call.findMany({ where: { answered: true, startedAt: { gte: rows[0].startedAt }, OR: [{ fromNumber: { in: rows.map((r) => r.fromNumber) } }, { toNumber: { in: rows.map((r) => r.fromNumber) } }] }, select: { fromNumber: true, toNumber: true, startedAt: true } });
  return rows.filter((r) => !later.some((l) => (l.fromNumber === r.fromNumber || l.toNumber === r.fromNumber) && l.startedAt > r.startedAt));
}

/** Menüdeki kırmızı sayaç: 30 dakikayı geçmiş geri aranacaklar */
export async function lateCallbackCount() {
  const lim = Date.now() - 30 * 60_000;
  return (await openCallbacks()).filter((r) => r.startedAt.getTime() < lim).length;
}
