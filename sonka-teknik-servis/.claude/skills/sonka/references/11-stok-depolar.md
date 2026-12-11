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

## Canlı doğrulama (2026-12-10)

Alt sekmeler: Stok durumu `/stok`, Depolar `/stok/depolar`, Toplu giriş / Excel `/stok/toplu`, Hareketler `/stok/hareketler`, Partner stoğu `/stok/partner`, Eksi stok / ödünç `/stok/eksi`.

### /stok — Stok durumu
- Alt yazı: depolardaki ürün miktarları; kalem ikonuyla sayım düzeltmesi, çöp kutusuyla kaldırma. "Excel'e aktar" → `/stok/disa-aktar` (xlsx indirme).
- Eksi stok varsa uyarı bandı: "<n> eksi stok satırı var → nereden geldiğini seçip kapatın" (→ /stok/eksi).
- "Kimin malı, nerede?" kutusu: firma malı ve partner malı ayrı tutulur, partner malı firma stoğuna sayılmaz. Her sahip için toplam + depo kırılımı.
- Depo kartları: depo adı, tür (Merkez / Teknisyen / Partner), toplam adet, "<n> çeşit ürün"; tıklayınca `/stok?depo=<id>` filtresi.
- Filtre: arama "Ürün adı, kodu veya barkod...", depo seçimi (Tüm depolar + depolar), "Sadece eksi stok" onay kutusu, Göster.
- Tablo: Ürün (ürün kartına link), Kod, Grup, Depo, Sahibi, Miktar (birimle, örn. "-1 Adet"), işlemler: Düzelt (sayım düzeltmesi, kalem), Sil. Altta "<n> kayıt".
- Not: satır = StockLevel (product × warehouse × owner).

### /stok/depolar
- Açıklama: Merkez ve şube depoları burada açılır/adlandırılır; teknisyen araç depoları ve partner depoları kullanıcı/partner açılınca otomatik oluşur.
- Satır içi form: "Yeni depo adı" (Örn. Avrupa Yakası Depo) + "Depo ekle".
- Tablo: Depo (stok filtresine link), Tür (Merkez/Şube/Teknisyen/Partner), Bağlı (bağlı kullanıcı veya partner adı, yoksa —), Çeşit ürün, Firma malı, Partner malı, işlemler: Adını değiştir; Sil yalnız merkez/şube deposunda (otomatik depolarda yok).
- Veri modeli: Warehouse { name, type MAIN|BRANCH|TECHNICIAN|PARTNER, branchId?, userId? (teknisyen), partnerId? }.

### /stok/toplu — Toplu stok girişi
- İki sekme: "Tablo ile toplu giriş" / "Excel ile yükle".
- Tablo modu üst alanlar: İşlem (Stok girişi / Stok çıkışı (fire, sayım farkı) / Depolar arası transfer), Depo, Stok sahibi (Kendi stoğumuz / partnerler), Açıklama (Örn. Ekim alımı, irsaliye no 1234). Transfer seçilince hedef depo da istenir (kılavuz).
- Satır tablosu: #, Ürün (select "KOD · Ad"), Miktar (0), Satırı sil. Varsayılan 3 satır; "Satır ekle"; kaydet butonu dolu satır sayısını gösterir ("0 satırı kaydet", boşken pasif).
- Excel modu: sütunlar Stok adı (ya da Stok kodu / Barkod), Miktar; isteğe bağlı Depo, Açıklama, Satış fiyatı. Stok durumu Excel çıktısı aynı biçimde geri yüklenebilir. "Örnek Excel" → `/stok/toplu/ornek`. Dosya seçici ".xlsx".

### /stok/hareketler
- Alt yazı: giriş, çıkış, transferlerin tamamı; elle yapılmış hareket silinebilir, iş emrine bağlı hareket iş emrinden düzeltilir. "Excel'e aktar" → `/stok/hareketler/disa-aktar`.
- Katlanır "Tek ürün stok girişi / transfer" bölümü: giriş formu (Ürün, Depo, Stok sahibi, miktar) ve transfer formu (Ürün, Kaynak depo, Hedef depo — seçeneklerde "(Merkez)/(Teknisyen)/(Partner)" türü yazar, Stok sahibi).
- Filtre: Ara (Ürün, kod, açıklama...), Depo (Tümü + depolar), İşlem (Tümü/Giriş/Çıkış/Transfer), Başlangıç, Bitiş, Göster.
- Tablo: Tarih, İşlem, Ürün (link), Miktar, Depo, Sahibi, Açıklama, Yapan, (sil — yalnız elle yapılan hareketlerde). Altta "<n> hareket".

### /stok/partner — Partner stoğu
- Açıklama: partnerin gönderdiği ürünler — kaç geldi, hangi depoya/teknisyene verildi, kim kullandı, şu an kimde.
- Filtre: Partner (select), Başlangıç, Bitiş, Göster. "Excel'e aktar" → `/stok/partner/disa-aktar?partner=<id>`.
- 4 kutu: "<Partner>'dan gelen · tüm zamanlar", "İşlerde kullanılan · tüm zamanlar", "Borca sayılan (firmaya geçen) · tüm zamanlar", "<Partner> malı şu an (tüm depolar)".
- Boş durum: partner malı girişini Hareketler veya Toplu giriş ekranında "Stok sahibi: <partner>" seçerek yapın.

### /stok/eksi — Eksi stok / ödünç
- Açıklama: teknisyen sistemde kaydı olmayan ürünü kullanınca deposunda eksi görünür.
- "Nasıl kapatılır?": çoğunlukla mal gelmiş ama girilmemiştir → satırdaki kutuya adedi yazıp "Stok girişi yap"; eksi kendiliğinden kapanır. Teknisyen firma malını taktıysa veya başka depodan alındıysa "Başka bir durum mu?".
- "Eksi satırlar (n)": her satır "<ürün> <miktar>", "<depo> · <sahip> malından <n> adet kayıtsız kullanılmış".
  - Hızlı giriş: Miktar (varsayılan eksi kadar), Not (isteğe bağlı), "Stok girişi yap". İpucu: kullanılan + araçta duran adedi yazın (1 takıldı, 3 araçta → 4).
  - "Başka bir durum mu?": "Bu ürün nereden geldi?" select (seçenekler: başka depo/firma stoğu; yoksa "Nereden geldiği bilinmiyor (sıfırla)"), Açıklama (zorunlu, ör. sayımda fark çıktı) → eksi sıfırlanır, açıklama stok hareketine yazılır. "Kaydet ve kapat" / Vazgeç.
- "Partnerlere ödünç verilen firma malları (n)": partner kendi malını gönderince (önce partner adına stok girişi) ödünç kapatılır; o depodaki partner malından ödünç kadarı firma stoğuna geçer. Boşsa "Açık ödünç yok."
- Veri modeli: PartnerLoan { partnerId, productId, warehouseId, quantity, closedAt?, workOrderId? }.
