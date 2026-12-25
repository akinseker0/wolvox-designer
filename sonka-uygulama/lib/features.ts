// Müşterinin istemediği modüller (2026-12-16 revizesi): cihaz kiralama, santral, partner firmalar; 2026-12-17: banka ve sanal POS bağlantıları.
// Kapalı modülün menüsü, sayfaları (middleware yönlendirir), yetkileri ve ekranlardaki bağlantıları gizlenir.
// Veritabanı tabloları ve eski kayıtlar yerinde kalır; modülü geri açmak için ilgili değeri true yapmak yeterli.
export const FEATURES = {
  /** Cihaz kiralama sözleşmeleri, taksitler (/kiralama) */
  kiralama: false,
  /** Santral: tıkla-ara, arama kayıtları, geri arama, bakım ve memnuniyet aramaları (/santral). SMS bu anahtardan bağımsızdır. */
  santral: false,
  /** Partner firmalar: partner müşterileri, partner kasası ve deposu, partner ekranı (/ortak), partner ekstresi */
  partner: false,
  /** Banka ve sanal POS bağlantıları (2026-12-17 revizesi): online tahsilat (Ödeal, PayTR, iyzico), ödeme linki,
   *  portalda "Kartla öde", Ödeal POS e-Fatura. Kapalıyken banka hareketleri ve dekontlar elle girilir (kasa / banka fişi, ekstre aktarımı). */
  sanalPos: false,
  /** Cihaz ve serviste garanti (2026-12-22 revizesi): cihaz kartındaki garanti başlangıç / bitiş, serviste "Garanti kapsamında",
   *  kalem garantisi, "Garantide" rozetleri, servis formundaki garanti satırı. Kapalıyken garanti yalnız stok kartında (Garantili ürün + süre).
   *  Kayıtlı değerler yerinde kalır, formlar onları silmez. */
  cihazGaranti: false,
  /** Atölye servisi (2026-12-25 revizesi): servis sayfasındaki kabul / dış servis / teslim bölümü, Atölye / dış servis listesi,
   *  servis formundaki geliş, ek parçalar ve teslim satırları. Kayıtlar silinmez; dış servis gideri tedarikçi carisinde kalır. */
  atolye: false,
  /** Sayım fişleri (2026-12-25 revizesi): /stok/sayim ve toplu girişteki sayım kipi. Yanlış miktar Stok durumundaki "Düzelt" ile düzeltilir.
   *  Eski sayımdan gelen hareketler Stok hareketleri'nde kalır. */
  sayim: false,
  /** Ayrılan stok (2026-12-25 revizesi): /stok/rezervasyon, "Stok ayır", Ayrılan / Kullanılabilir sütunları; siparişler de stok ayırmaz.
   *  Eski ayırma kayıtları yerinde kalır ama hiçbir hesaptan düşülmez. */
  rezervasyon: false,
  /** Çek defteri (2026-12-25 revizesi, kullanıcı: "çek defterini kaldır"): /finans/cek-senet/defterler ve yeni çekte defter seçimi.
   *  Kendi çekimizde numara elle yazılır, banka hesabı seçilir. Eski defterler ve verilmiş çekler yerinde kalır. */
  cekDefteri: false,
} as const;

export type Feature = keyof typeof FEATURES;
export const featureOn = (f: Feature) => FEATURES[f];

/** Kapalı modüllerin yolları. SMS sayfaları (/santral/sms) santral kapalıyken de açık kalır. */
const OFF_ROUTES: [Feature, RegExp][] = [
  ["kiralama", /^\/kiralama(\/|$)/],
  ["santral", /^\/santral(?!\/sms(\/|$))(\/|$)/],
  ["santral", /^\/api\/santral(\/|$)/],
  ["partner", /^\/ayarlar\/partnerler(\/|$)/],
  ["partner", /^\/stok\/partner(\/|$)/],
  ["partner", /^\/finans\/partner-ozet(\/|$)/],
  ["partner", /^\/ortak(\/|$)/],
  ["partner", /^\/partner-ekstre(\/|$)/],
  ["sanalPos", /^\/odeme(\/|$)/],
  ["sanalPos", /^\/api\/odeme(\/|$)/],
  ["sanalPos", /^\/api\/odeal(\/|$)/],
  ["sanalPos", /^\/finans\/odeme-linki(\/|$)/],
  ["atolye", /^\/is-emirleri\/atolye(\/|$)/],
  ["sayim", /^\/stok\/sayim(\/|$)/],
  ["rezervasyon", /^\/stok\/rezervasyon(\/|$)/],
  ["cekDefteri", /^\/finans\/cek-senet\/defterler(\/|$)/],
];

/** Yol kapalı bir modüle mi ait */
export function routeOff(pathname: string): boolean {
  return OFF_ROUTES.some(([f, r]) => !FEATURES[f] && r.test(pathname));
}

/** Kapalı modüllerin yetki anahtarları: rol ekranında gösterilmez, menüde sayılmaz. */
const OFF_PERMS: [Feature, RegExp][] = [
  ["kiralama", /^rentals\./],
  ["santral", /^pbx\./],
  ["partner", /^partners\./],
  ["sanalPos", /^finance\.payLink$/],
];
export function permOff(key: string): boolean {
  return OFF_PERMS.some(([f, r]) => !FEATURES[f] && r.test(key));
}
