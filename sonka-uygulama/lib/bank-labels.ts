// Banka / kasa etiketleri (istemci bileşenleri de kullanır; sunucuya özel değil)

/** Banka hesap türleri (Wolvox BANKA_HESAP.HESAP_TURU karşılığı) */
export const BANK_KIND: Record<string, string> = {
  VADESIZ: "Vadesiz", VADELI: "Vadeli", KMH: "Ek hesap (KMH)", KREDI: "Kredi hesabı", KREDI_KARTI: "Kredi kartı", POS: "POS hesabı",
};

/** Banka / kasa fişi türleri: + giriş, − çıkış. Cari seçilebilenler `cari` ile işaretli. */
export const FIS_KIND: Record<string, { label: string; sign: 1 | -1; cari?: boolean; bank?: boolean; box?: boolean }> = {
  HAVALE_GELEN: { label: "Gelen havale", sign: 1, cari: true, bank: true },
  EFT_GELEN: { label: "Gelen EFT", sign: 1, cari: true, bank: true },
  HAVALE_GIDEN: { label: "Giden havale", sign: -1, cari: true, bank: true },
  EFT_GIDEN: { label: "Giden EFT", sign: -1, cari: true, bank: true },
  MASRAF: { label: "Banka masrafı", sign: -1, bank: true },
  KOMISYON: { label: "Havale / EFT komisyonu", sign: -1, bank: true },
  FAIZ_GELIR: { label: "Faiz geliri", sign: 1, bank: true },
  FAIZ_GIDER: { label: "Faiz gideri", sign: -1, bank: true },
  NAKIT_GIRIS: { label: "Nakit giriş", sign: 1, cari: true, box: true },
  NAKIT_CIKIS: { label: "Nakit çıkış", sign: -1, cari: true, box: true },
  GIDER: { label: "Masraf / gider", sign: -1, bank: true, box: true },
  DIGER_GIRIS: { label: "Diğer giriş", sign: 1, bank: true, box: true },
  DIGER_CIKIS: { label: "Diğer çıkış", sign: -1, bank: true, box: true },
};
/** Banka masraf / komisyon / faiz raporuna giren türler */
export const COST_CATEGORIES = ["MASRAF", "KOMISYON", "FAIZ_GELIR", "FAIZ_GIDER", "POS_KOMISYON", "KREDI_FAIZ", "KREDI_MASRAF"] as const; // [DENETİM] kredi dosya masrafı gelir / gider raporunda sayılıyordu, burada da görünür
export const CATEGORY_LABEL: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FIS_KIND).map(([k, v]) => [k, v.label])),
  POS_KOMISYON: "POS komisyonu", KREDI_FAIZ: "Kredi faizi ve vergisi", KREDI_ANAPARA: "Kredi anapara", KREDI_KULLANIM: "Kredi kullanımı", KREDI_MASRAF: "Kredi dosya masrafı",
  DOVIZ_ALIS: "Döviz alış", DOVIZ_SATIS: "Döviz satış", AKTARIM: "Ekstre aktarımı", KK_ODEME: "Kredi kartı borç ödemesi",
};


/** Kart çekiminde seçilebilen taksit sayıları. */
export const INSTALLMENTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/** Formdaki "installments" alanı: 1–36, geçersizse 1 (peşin). */
export function installmentsOf(v: FormDataEntryValue | null | undefined): number {
  const x = Math.trunc(Number(typeof v === "string" ? v : 1));
  return Number.isFinite(x) && x >= 1 && x <= 36 ? x : 1;
}
