// Müşteri telefonu denetimi (2026-12-29 ekran incelemesi madde 3: "123" uyarısız kaydediliyordu).
// Sunucu (müşteri formu, partner portalı, santral hızlı kayıt) ve internetsiz ekran aynı kuralı kullanır;
// bu dosya hem sunucuda hem tarayıcıda çalışır. Yalnız kayıtta denetlenir, eski kayıtlar gösterimde reddedilmez.

/** Boşsa ya da geçerliyse null; değilse Türkçe hata mesajı.
 *  Türkiye: baştaki 0 / +90 atılınca 10 hane (cep ve sabit). Yurt dışı: + ya da 00 ile başlar, 8-15 hane. */
export function phoneError(raw: string | null | undefined, label = "Telefon"): string | null {
  const t = (raw ?? "").trim();
  if (!t) return null;
  const intl = /^(\+|00)/.test(t);
  let s = t.replace(/\D/g, "");
  if (intl && s.startsWith("00")) s = s.slice(2);
  if (intl && !s.startsWith("90")) {
    return s.length >= 8 && s.length <= 15 && !s.startsWith("0") ? null : `${label}: yurt dışı numarası ülke koduyla birlikte 8-15 hane olmalı (ör. +49 151 2345 6789)`;
  }
  if (s.startsWith("90") && s.length === 12) s = s.slice(2);
  else if (s.startsWith("0") && s.length === 11) s = s.slice(1);
  return s.length === 10 && !s.startsWith("0") ? null : `${label}: numara eksik ya da fazla. Türkiye numarası alan koduyla 10 hane olmalı (ör. 0532 123 45 67); yurt dışı numarasını + ile başlayarak yazın.`;
}
