# Stok ve depolar (menü: Stok ve Depolar)
Sayfalar: /stok (Stok durumu), /stok/depolar, /stok/toplu (Toplu giriş / Excel), /stok/hareketler, Partner stoğu, Eksi stok / ödünç.
Depo türleri: Merkez, şube depoları, her teknisyene bir ARAÇ deposu (kullanıcı açılınca otomatik), her partnere bir depo (partner açılınca otomatik).
Stok sahibi: firma malı (mavi etiket) / partner malı (mor etiket). Her stok kaydı = ürün x depo x sahip -> miktar.
Her miktar değişimi bir hareket kaydı (giriş, çıkış, transfer, satış, iş emri kullanımı, proje, fatura, partner ödünç, sayım düzeltme).
Teknisyen menüde yalnız "Stok" görür: sadece kendi araç deposu, salt okunur.

## /stok
- Üstte "Kimin malı, nerede?" kutusu: firma/partner malının depolara dağılımı; altında depo kartları (tıklayınca o depoya süz).
- Filtre: arama (ad/kod/barkod), depo, "Sadece eksi stok", Göster. "Excel'e aktar" (yetki).
- Satır: kalem = "Stok düzelt" (sayım düzeltme), çöp = "Stok kaydını sil" (yetki: stok yönetme). Fark harekete yazılır.

## /stok/depolar
"Yeni depo adı" + "Depo ekle". Kalem ile yeniden adlandır, boş depo silinebilir.

## /stok/hareketler
- Açılır başlık "Tek ürün stok girişi / transfer":
  - Stok girişi: ürün, depo, sahip (kendi stoğumuz / partner), miktar -> "Giriş yap".
  - Depolar arası transfer: ürün, Kaynak depo, Hedef depo, miktar -> "Transfere gönder" (teknisyen aracına mal verme böyle).
- Liste: tarih, depo, sahip, yapan kişi, tür, miktar; iş emri kaynaklıysa iş no linki. Filtre: ürün, depo, işlem türü, tarih aralığı.
- Silme: yalnız elle yapılan hareketler (+ stok yönetme yetkisi). Bağlı hareketler kaynak kayıttan düzeltilir.
- Ürün kartında da "Stok işlemleri" kutusu aynı işlemleri yapar.

## /stok/toplu
- Sekme "Tablo ile toplu giriş": İşlem (Stok girişi / Stok çıkışı / Depolar arası transfer), depo, stok sahibi; satırlar ürün+miktar; "Satır ekle"; "N satırı kaydet".
- Sekme "Excel ile yükle": "Örnek Excel" (zorunlu: Stok adı veya kodu/barkod, Miktar); "Nasıl işlensin?" = Stok girişi (miktarı ekle) | Sayım (depodaki miktarı bu sayıya eşitle); "Eşleşmeyenleri yeni stok kartı aç" işareti; önizleme -> "Stok girişini kaydet" / "Sayımı işle".
Yetki: Toplu giriş ve Eksi stok sayfaları stok yönetme yetkisi ister; yalnız görme yetkisi olan listeleri görür.

# Eksi stok / ödünç -> /stok/eksi  (stok yönetme yetkisi)
Eksi stok nedeni: teknisyen iş emrinde aracına girilmemiş ürün kullanır, ya da mağaza satışında merkez depoda ürün yoktur (eksiye izin var).
Eksi stok veya açık ödünç varsa /stok üstünde kırmızı uyarı -> bu sayfaya link.
## "Eksi satırlar" listesi
- Satırda yeşil miktar kutusu (kullanılan + araçta hâlâ duran toplam) + not -> "Stok girişi yap" -> eksi kapanır.
- "Başka bir durum mu?" -> "Bu ürün nereden geldi?":
  - "<sahip> malı başka bir depodan alındı" -> kaynak depo seç, araca transfer.
  - "Firma malı takıldı (ödünç say)" (yalnız partner adına eksi satırlarda) -> firma malı seçilen depodan düşer, partnere ödünç yazılır.
  - "Nereden geldiği bilinmiyor (sıfırla)" -> açıklama zorunlu.
  - "Kaydet ve kapat".
## "Partnerlere ödünç verilen firma malları" listesi
Partner işinde araçta partner malı yoksa sistem eksik kalanı firma malından alır ve partnere ödünç yazar (araç eksiye düşmez).
Kapatma: partner malı gelince partner adına stok girişi -> ödünç satırında depo seç -> "Ödüncü kapat": o depodaki partner malından ödünç kadarı firma stoğuna geçer.

# Partner stoğu -> /stok/partner
Filtre: Partner, Başlangıç, Bitiş, Göster.
Üst kutular: partnerden gelen / işlerde kullanılan / borca sayılan / şu an tüm depolarda duran adet.
Kırmızı başlıklı borç tablosu: ürün, borç adedi, kullanıldığı işler.
Alt tablolar: her depo/teknisyen için partnerden alınan, verilen, işte kullanılan, elde duran + tüm hareketler.
