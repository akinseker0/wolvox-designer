// [MÜŞTERİ 10] Servis tarafının ortak etiketleri (istemci bileşenleri de kullanır; "server-only" yok).
export const DEVICE_KIND: Record<string, string> = { CIHAZ: "Cihaz", ARITMA: "Su arıtma sistemi" };
export const REQUEST_TYPE: Record<string, string> = { TALEP: "Servis talebi", ARIZA: "Arıza", SIKAYET: "Müşteri şikâyeti", BAKIM: "Bakım", KURULUM: "Kurulum" };
/**
 * Öncelik ekranda yalnız Acil / Normal (müşteri isteği, 2026-12-17). Eski YUKSEK / DUSUK kayıtlar silinmedi,
 * "Normal" görünür; formda Normal seçili kalınca eski değer korunur.
 */
export const PRIORITY: Record<string, string> = { ACIL: "Acil", YUKSEK: "Normal", NORMAL: "Normal", DUSUK: "Normal" };
export const PRIORITY_CHOICES: Record<string, string> = { NORMAL: "Normal", ACIL: "Acil" };
export const PRIORITY_BADGE: Record<string, string> = { ACIL: "CANCELLED", YUKSEK: "", NORMAL: "", DUSUK: "" };
export const isAcil = (p: string | null | undefined) => p === "ACIL";
export const SERVICE_KIND: Record<string, string> = { ISCILIK: "İşçilik", ULASIM: "Ulaşım", DIGER: "Diğer hizmet" };
export const COST_TYPE: Record<string, string> = { PARCA: "Parça", ISCILIK: "İşçilik", ULASIM: "Ulaşım", DIGER: "Diğer" };
export const CONTRACT_STATUS: Record<string, string> = { AKTIF: "Aktif", ASKIDA: "Askıda", BITTI: "Bitti", IPTAL: "İptal" };
export const CONTRACT_BADGE: Record<string, string> = { AKTIF: "COMPLETED", ASKIDA: "POSTPONED", BITTI: "", IPTAL: "CANCELLED" };

export const pick = <T extends Record<string, string>>(map: T, v: string | null | undefined, def: keyof T): keyof T => (v && v in map ? v : def) as keyof T;

/** Kalemin maliyet türü: ürün parça sayılır, hizmet kendi türünden. */
export const costTypeOf = (kind: string, serviceKind?: string | null) => (kind === "PRODUCT" ? "PARCA" : serviceKind === "ISCILIK" || serviceKind === "ULASIM" ? serviceKind : "DIGER");

/** Garanti bitişine kalan gün (geçmişse eksi). */
export function warrantyDays(end: Date | null | undefined, now = new Date()) {
  if (!end) return null;
  return Math.floor((new Date(end).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400000);
}
export const inWarranty = (end: Date | null | undefined, now = new Date()) => { const d = warrantyDays(end, now); return d != null && d >= 0; };

/** Kalem ara toplamları (servis formu, iş detayı). */
export function costTotals(items: { costType: string | null; kind: string; quantity: unknown; unitPrice: unknown }[]) {
  const t: Record<string, number> = { PARCA: 0, ISCILIK: 0, ULASIM: 0, DIGER: 0 };
  for (const i of items) t[i.costType ?? (i.kind === "PRODUCT" ? "PARCA" : "DIGER")] += Number(String(i.quantity)) * Number(String(i.unitPrice));
  for (const k of Object.keys(t)) t[k] = Math.round(t[k] * 100) / 100;
  return t;
}
