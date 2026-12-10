# İş emirleri (ofis)
Her servis (montaj, filtre değişimi, arıza, nakil...) = iş emri. Merkezde açılır -> teknisyene atanır -> teknisyen bitirir -> yetkili hakediş tanımlayıp tamamlar. Tahsilat, foto, kullanılan ürün, fatura durumu iş içinde.
Listeler: /is-emirleri/{tum,merkez,atanan,yapilan,tamamlanan,ertelenen,iptal} (menüde sayaç). Ayrıca /is-emirleri/yeni, /is-emirleri/toplu (Excel), /is-emirleri/disa-aktar, detay /is-emirleri/<id>.
## Durum makinesi
MERKEZ (havuz) -> ATANAN (teknisyen telefonunda) -> YAPILDI (teknisyen bitirdi: foto+tahsilat) -> TAMAMLANAN (hakediş tanımlı, kilitli; yalnız süper admin değiştirir).
ERTELENEN: açık iş ileri tarihe; teknisyen varsa onda kalır. IPTAL: sebepli, tekrar açılmaz.
Açık (Merkez/Atanan/Ertelenen) -> ertele / iptal / merkeze geri al. Yapıldı -> yeniden aç (düzeltme).
## Liste süzgeçleri
Tarih (Hepsi | kayıt tarihi | planlanan teslim; başlangıç-bitiş), İlçe, Müşteri grubu, Atanan (teknisyen | Atanmamış), Hizmet türü, serbest arama (müşteri adı, tel, iş no, hizmet), Temizle. Geri dönüşte süzgeç korunur. Sütunlar: İş no, Müşteri, Hizmet, İlçe, Firma, Plan (satırda tarih kutusu; değişince otomatik kaydeder), Teknisyen (satırda seçim + onay), Durum, Tutar, Fatura (+ Fatura / Kesilecek / Cihazda / Kesildi), Detay. Toplu seçim: satır kutuları, "Listedekilerin hepsini seç", Teknisyen seçin -> "Seçilenleri ata"; "Merkez havuzu / Merkeze geri al"; "Seçilenleri faturalandır" (aynı müşterinin işleri tek faturada). Harita: açık + son 90 günde kapanan, renk=durum. Excel(n).
## Yeni iş emri alanları
Müşteri* (ad/tel/no ara; yoksa "Yeni müşteri ekle"), Gidilecek adres (müşteri adresleri | Yeni adres gir), Cihaz (müşterinin), Hizmet*, Teknisyen (boş = "Atanmamış (merkez)"), Satıcı (prim; varsayılan oturum sahibi), Planlanan tarih*, Açıklama. -> "İş emri oluştur". Kalemler açılışta zorunlu değil.
Müşteri kartından / mağaza satışından / kiralama sözleşmesinden iş açılabilir (bağlantı hazır gelir). Satış montajında satılan ürünler işe gelir, ayrıca ücretlenmez, iş içinde değiştirilemez.
Nakil/devir: hizmette "Yeni adres istesin (nakil / devir)" işaretliyse form ek bölüm: söküm (eski) adres + yeni montaj adresi. İş bitince cihaz ve açık bakım hatırlatmaları yeni adrese geçer. Detayda "Yeni adrese yol tarifi".
Toplu (Excel): Örnek Excel -> .xlsx yükle; müşteri telefondan tanınır, yoksa açılır; sarı firmalar "Firma eşleştirme"; Teknisyen (hepsine), Satıcı (hepsine); önizleme -> "... iş emrini oluştur".
## Atama
Listeden satır seçimi, detayda Atama kutusu (Teknisyen + Ata), Düzenle sayfası. Teknisyen değişirse eski teknisyenin aracından düşen ürünler ona geri döner. Atanan teknisyene telefon bildirimi.
## Erteleme / iptal
Erteleme: Neden + yeni Planlanan tarih -> Ertele. İptal: sebep -> İptal et. Sebepler iş geçmişine.
## İş detayı
Müşteri bilgileri (tel, adres, mini harita, Haritada aç, Ara, WhatsApp, Müşteri detayı); İş detayları (açıklama, teknisyen, kaydı açan, planlanan tarih, teknisyen notu, tahsilat özeti: İş tutarı/Alınan/Kalan); sağda durum + İşi Bitir | Tamamla, Düzeltme, Erteleme, İş Emri Silme; İş kalemleri, Fotoğraflar, müşteri notları, Müşterinin geçmiş işleri, Fatura, Atama, İş geçmişi (audit). Üstte Servis formu (yazdır) + e-posta ile gönder. "Eski görünüme dön" (kullanıcı tercihi).
## Kalem
Ürün / Hizmet ekle -> ara -> Hizmetler/Ürünler -> Ekle -> Birim fiyat + Miktar. Satır kalem simgesi -> Kaydet/Kaldır. Ürün için önce teknisyen atanmalı (ürün teknisyen ARAÇ deposundan düşer). Yapıldı işte kalem değişikliği = "düzeltme" (geçmişe yazılır, fark müşteri alacağına, hakediş değişmez).
## Fotoğraf
En fazla 4; tür: Kurulum, Montaj, Filtre değişimi, Diğer. En az 1 foto olmadan iş bitmez. Silme ayrı yetki.
## Tamamlama (hakediş)
Tamamla -> Teknisyen hakedişi: satır başına Hizmet + Hakediş (TL); ek tutar için Özel alan (yol, fazla mesai); "Hizmet / özel alan ekle". Partner işi ise partnerden alınacak pay zorunlu. Satıcı primi: satıcı + Prim (TL). -> "Tamamlandı olarak işaretle".
## Tahsilat
Teknisyen sahada nakdi iş bitirirken yazar -> teknisyen kasası. Kalan (kart/havale/açık hesap) müşteri alacağı. "Müşteriden alınacak" -> Tahsil et: Alınan tutar, Ödeme (Nakit | Kredi kartı [POS cihazı] | Havale/EFT [banka] | Diğer), Açıklama (slip/dekont) -> Tahsilatı kaydet. Online ödeme açıksa "Müşteriye ödeme linki gönder". Partner işinde kalanı partner tahsil eder (işte işaretlenir).
## Fatura işaretleme
Fatura kutusu: Faturalanacak olarak işaretle, e-Fatura kes, Ödeal cihazına gönder, harici kesildiyse numara + Faturalandı, "Bu iş faturalanmayacak". Kesilecekler -> /fatura/kesilecek.
## Düzeltme (yeniden açma)
Düzeltme -> geri alınacak tahsilatlar + kaldırılacak hakediş listelenir -> Sebep -> İşi yeniden aç (teknisyen varsa Atanan, yoksa Merkez). Hakedişi ödenmiş iş yeniden açılamaz; Tamamlanan işi yalnız süper admin açar.
Hakediş düzelt: Düzelt -> Düzeltmeyi kaydet; Sil -> hakediş kalkar, iş Yapıldı'ya döner.
## Silme
İş Emri Silme -> Silme sebebi -> Kalıcı olarak sil. Yapılmış iş doğrudan silinemez (önce yeniden aç + tahsilat geri al). Hakedişi ödenmiş iş silinemez.
## Yetkiler (ayrı ayrı)
yeni iş emri, teknisyen ata, kalem değiştir, tahsilat al, tamamla, sil, Excel, foto sil, hakediş düzelt.
İş bitirme koşulu: >=1 foto + kalan tutar için ödeme şekli seçili.

## Doğrulandı (canlı ekran): /is-emirleri/yeni formu
- Açıklama: müşteri aranıp seçilir, gidilecek adres belirlenir; teknisyen seçilmezse iş merkezde bekler; kalemleri (ürün/hizmet satırları) teknisyen yerinde ekler.
- Müşteri: arama kutusu ("Ad, telefon veya müşteri no", en az 2 karakter) + Ara butonu; bulunamazsa /musteriler/yeni bağlantısı. Seçilince adres seçimi gelir (müşterinin adresleri).
- Hizmet * (select, Hizmetler tanımından; ör. filtre değişimi, montaj).
- Teknisyen (select; varsayılan "Atanmamış (merkez)").
- Satıcı (iş başına prim alacak kişi) (select; "Yok" + kullanıcılar; varsayılan giriş yapan kullanıcı).
- Kayıt tarihi (salt okunur, şimdi), Planlanan tarih (tarih + hızlı butonlar Bugün / Yarın / Öbür gün).
- Açıklama (textarea: arıza, istek, randevu notu). Buton: "İş emri oluştur".
