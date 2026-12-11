# Ayarlar

## /ayarlar/genel — yetki "Genel ayarlar ve şubeler"
Bölümler:
- Firma logosu (PDF teklif üstünde; şeffaf PNG önerilir)
- Firma adı
- Telefonlar: "Numara ekle", her biri açıklama (ör. Muhasebe); İLK sıradaki = firma telefonu (teklif, fiş, mesaj, {firmatel})
- E-postalar: "E-posta ekle"; ilk sıradaki = firma e-postası
- Adres alanları
- Teklif bilgileri: Web sitesi, Vergi dairesi, Vergi no, Teklif geçerlilik süresi (gün), Teklif koşulları (her teklifin altına)
- Kaydet
- Giriş güvenliği ("Kullanıcılar" yetkisi; süperadmin hesaplarını yalnız süperadmin): kullanıcı başına iki anahtar
  - SMS kodu: şifreden sonra 6 haneli kod, 5 dk geçerli (aktif SMS sağlayıcı + kullanıcı cep no şart)
  - Doğrulama uygulaması (2FA, TOTP): ilk girişte QR (Google/Microsoft Authenticator); "sıfırla"
  - İkisi açıksa girişte kullanıcı seçer. Değişiklik sonraki girişte geçerli. Hatalı kod ve kodlu girişler İşlem geçmişine.
- Banka hesapları listesi (ekleme/düzenleme ayrı yetki; Ayarlar -> Banka ve POS). Varsayılan TL hesabın IBAN'ı alacak mesajında ve faturada.

## /ayarlar/subeler
"Yeni şube": Şube adı, Sorumlu, Telefon, İkinci telefon, E-posta, adres, Not -> "Şubeyi kaydet". Listede Düzenle / sil. Kullanıcının şubesi Kullanıcılar sayfasında "Şube" alanı. Üst çubukta aktif şube adı (ör. "Merkez") görünür.

## /ayarlar/kullanicilar — yetki "Kullanıcılar"
"Yeni kullanıcı": Ad, E-posta (giriş adı), Telefon (santral tıkla-ara cep no), Rol, Şifre + Şifre (tekrar) (min 8), Partner firma (rol Partner ise), Şube -> "Kullanıcıyı kaydet".
Teknisyen açılınca kasa + araç deposu otomatik ("Kasa / depo" sütunu).
Satır İşlemler: kalem "Kullanıcı düzenle" (ad, e-posta, telefon, rol, partner firma, şube); anahtar "Şifre değiştir" (Yeni şifre x2 -> "Şifreyi kaydet"); çöp = sil (işi/kasa/stok hareketi varsa silinmez, pasif yapılır); giriş simgesi "Bu kullanıcı olarak giriş yap" (süperadmin; üstte "<ad> olarak görüntülüyorsunuz" şeridi + "Geri dön").
Durum sütunu Aktif/Pasif tıklanarak değişir (pasif giriş yapamaz). Kendi hesabını pasif yapamaz/silemez. Süperadmini yalnız süperadmin değiştirir; son süperadmin silinemez.

## /ayarlar/roller — yetki "Roller, yetkiler ve menü düzeni"
"Yeni rol": Rol adı, "Yetkileri şu rolden kopyala", Açıklama -> "Rolü kaydet". Satırda "Yetkiler" -> gruplu checkbox listesi -> "Yetkileri kaydet" (hemen uygulanır). "Bu rolü kopyala", "Sistemin ilk ayarına dön". Altta "Yetki tablosu" (tüm roller yan yana matris). Süperadmin kısıtlanamaz. Partner rolü yalnız partner ekranı. Sistem rolleri silinmez; kullanıcısı olan rol silinmez.

## /ayarlar/menu — Menü düzeni (firma geneli)
"Menüler" listesi: sürükle veya Yukarı/Aşağı, ad kutusu (boş = varsayılan ad), simge seçimi, göz (gizle), "Altına taşı" / "Ana menü yap", yıldız (Favoriler en üstte) -> Kaydet; "Varsayılana dön". Görünürlüğü yine yetkiler belirler.

## /ayarlar/odeme — Banka ve POS (yetki "Banka hesapları ve POS cihazları")
- Bankalar -> "Yeni banka": Banka adı, Şube, Hesap sahibi, Hesap türü (para birimi), Hesap no, IBAN, "Belgelerde göster" (teklif/alacak mesajı/fatura), "Varsayılan hesap" -> "Bankayı kaydet". Havale tahsilatında alıcı banka bu listeden. Her banka hesabı = bir kasa (Bankalar grubu).
- POS cihazları -> "Yeni POS": POS adı, Banka (bağlı), Terminal no, Not -> "POS cihazını kaydet". Kart tahsilatında seçilir; tutar POS'un bağlı olduğu bankaya yazılır (çıkarım).

## /ayarlar/entegrasyonlar/eposta — SMTP (yetki "Entegrasyonlar")
SMTP sunucusu, Port, Güvenlik, Kullanıcı adı, Şifre (yaygın sağlayıcı örnekleri), Gönderen adı, Gönderen e-posta, "E-posta gönderimi aktif" -> Kaydet. "Deneme e-postası gönder": adres -> Gönder. Teklif ve servis formu e-postaları buradan.

## /ayarlar/entegrasyonlar
Her bağlantı satır: Aktif/Pasif ("Bilgiler girili, pasif" durumu da var), "Düzenle", aktifse ilgili ekrana kısa yol.
- SMS: Öztekcell, NetGSM, Verimor, Posta Güvercini, İleti Merkezi (tek aktif, Santral -> SMS ayarlarından seçilir)
- Turkcell e-Fatura (e-Fatura + e-Arşiv; test/canlı)
- Ödeal e-Fatura (POS cihazında fatura)
- Online tahsilat: Ödeal, PayTR, iyzico (çoklu açık olabilir; "Varsayılan seçimi" -> "Varsayılanı kaydet")
- Santral (tıkla-ara + kayıtlar; ayarları /santral/ayarlar)
- E-posta (SMTP)
- Google Haritalar (adres önerisi + otomatik konum)
- Yapay zeka yardımcısı (/ayarlar/entegrasyonlar/yapay-zeka)
Gizli alanlar kaydedildikten sonra gösterilmez: "Kayıtlı · değiştirmek için yazın" (boş bırakılırsa değişmez).

## /ayarlar/islem-gecmisi — Audit log (ayrı yetki)
Süzgeç: Kim (kişi | "Sistem (otomatik)"), İşlem, Kayıt türü, Başlangıç, Bitiş, Ara (iş no, müşteri, IP...) -> Göster; "Temizle". Sayfalama "Daha eski →" / "← Daha yeni".
Satır açılınca: her değişen Alan için Önce / Sonra, cihaz (user agent), sayfa. Giriş, hatalı giriş, çıkış da loglanır. Kayıtlar değiştirilemez/silinemez (append-only).

## /ayarlar/yedekleme (yedek alma ve geri yükleme ayrı yetkiler)
- "Yedek al": Yedek şifresi + tekrar (min 8) -> "Yedeği indir" -> tüm veri tek şifreli .jwyedek dosyası (fotoğraf/logo hariç; bunlar bulut depoda). Sunucuda her gece otomatik yedek.
- "Yedekten geri yükle": dosya (.jwyedek) + şifre -> "Dosyayı incele" (tarih, kim aldı, kayıt sayıları) -> "Bu yedeği geri yükle" -> pencere: "İşlem şifresi (veri silme şifresi)" + onay kutusuna "GERİ YÜKLE" yaz -> "Geri yükle". Öncesinde otomatik sunucu yedeği. Tüm veriyi siler ve değiştirir.
- "Son yedek işlemleri" listesi.

## /ayarlar/veri-silme (ayrı yetki + firma "veri silme şifresi", giriş şifresinden farklı)
Gruplar (açıklama + kayıt sayısı): İş emirleri, Müşteriler (bağlı iş emri + satışları da siler), Satışlar, Ürünler, Teklifler, Kasa ve banka hareketleri, SMS geçmişi, diğerleri.
"Tamamen sil" -> şifre -> "Devam" -> önizleme liste+sayı, "Numaraları baştan başlat" (0001'den) -> "Evet, kalıcı olarak sil". Öncesinde DB yedeği.
(Bu sayfa canlı sitede AÇILMADI — yalnız kılavuzdan.)

## Canlı doğrulama (2026-12-10)

### /ayarlar/genel (canlı)
- Firma logosu: önizleme + "Logo ekle" (teklif PDF üstünde; şeffaf PNG önerilir).
- Firma adı.
- Telefonlar (çoklu satır): Numara türü select (Sabit hat / Cep / WhatsApp / Faks / Diğer), Numara (0212 000 00 00), Açıklama (ör. Muhasebe), "Numarayı kaldır"; "Numara ekle". İlk satır = firma telefonu (teklif, fiş, mesaj).
- E-postalar (çoklu): E-posta, Açıklama (ör. Fatura), kaldır; "E-posta ekle". İlk satır = firma e-postası.
- Adres (yapılandırılmış, müşteri adresiyle aynı bileşen): İl (81 il select) → İlçe (ile bağlı select) → Mahalle (ilçeye bağlı select), Cadde, Sokak, Apartman adı (Örn. Gül Apartmanı), Bina no, Kat, Daire no, Adres tarifi (kapı/yol tarifi). → Uygulamada il/ilçe/mahalle referans tabloları (Türkiye adres verisi) gerekir.
- Teklif bilgileri: Web sitesi, Vergi dairesi, Vergi no, Teklif geçerlilik süresi (gün; vars. 15), Teklif koşulları (çok satırlı; her teklifin altına). Tek Kaydet (logo hariç tüm üst bölüm).
- Giriş güvenliği: özet satırları "SMS kodu: n kullanıcı", "2FA: n kullanıcı", sağlayıcı yoksa uyarı "Aktif SMS sağlayıcısı yok; SMS kodu açılamaz". Tablo: Kullanıcı (baş harf avatarı, ad, rol, telefon) | SMS kodu switch (sağlayıcı yoksa pasif) | Doğrulama uygulaması switch. "Değişiklik kullanıcının bir sonraki girişinde geçerli olur." Kaydet (değişiklik olunca aktif).
- Banka hesapları: açıklama (çoklu banka ve para birimi TL/USD/EUR; "Belgelerde göster" işaretliler teklifte; varsayılan TL hesabın IBAN'ı alacak mesajı ve faturada). "Yeni banka hesabı" → /ayarlar/odeme/banka/yeni. Tablo (sıralanabilir): Banka, Hesap türü (para birimi), Hesap sahibi, IBAN / hesap no, Belgelerde (Evet/Hayır), POS (bağlı POS sayısı), İşlemler (Düzenle, Sil); altta "n kayıt".
- Veri modeli: Company { name, logoUrl, website, taxOffice, taxNo, quoteValidityDays, quoteTerms, iban?, address alanları }, CompanyPhone { type LANDLINE|MOBILE|WHATSAPP|FAX|OTHER, number, note, sortOrder }, CompanyEmail { email, note, sortOrder }; User.smsOtpEnabled, User.totpEnabled, User.totpSecret.

### /ayarlar/odeme — Banka ve POS (canlı)
- Açıklama: kart çekiminde POS ve banka, havale/EFT'de alıcı banka buradan seçilir.
- Bankalar tablosu (genel ayarlardakiyle aynı): Banka, Hesap türü, Hesap sahibi, IBAN / hesap no, Belgelerde, POS (sayı), Düzenle / Sil. "Yeni banka" → /ayarlar/odeme/banka/yeni.
- /ayarlar/odeme/banka/yeni: Banka adı, Şube (ör. şube adı/kodu), Hesap sahibi (unvan), Hesap türü (para birimi) select: TL hesabı / USD (dolar) hesabı / EUR (euro) hesabı / GBP (sterlin) hesabı, Hesap no, IBAN (TR00 0000 ... maskesi), "Belgelerde göster (teklif, alacak mesajı, fatura)" (vars. işaretli), "Varsayılan hesap", Not. Vazgeç / Bankayı kaydet.
- POS cihazları tablosu: POS, Banka, Terminal no, İşlemler; boşsa "POS cihazı yok." "Yeni POS" → /ayarlar/odeme/pos/yeni: POS adı (ör. Ofis POS), Banka (select: banka hesapları), Terminal no (opsiyonel), Not. Vazgeç / POS cihazını kaydet.
- Veri modeli: BankAccount { bankName, branch, holder, currency TRY|USD|EUR|GBP, accountNo, iban, showOnDocuments, isDefault, note } (her hesap aynı zamanda bir kasa/banka bakiyesi), PosDevice { name, bankAccountId, terminalNo?, note }.

### /ayarlar/kullanicilar (canlı)
- Açıklama: teknisyen açılınca kasa ve araç deposu otomatik oluşur. "Yeni kullanıcı" → /ayarlar/kullanicilar/yeni.
- Tablo (sıralanabilir): Ad, E-posta, Rol, Kasa / depo ("<ad> Kasası (₺bakiye) · <ad> Araç Deposu"; teknisyen dışı "—"), Durum (Aktif/Pasif düğmesi, tıklayınca değişir), İşlemler: "Bu kullanıcı olarak giriş yap" (kendisi hariç), Düzenle, Şifre değiştir, Sil (kendi hesabında ve süperadminde gösterilmez). Altta "n kayıt".
- /ayarlar/kullanicilar/yeni: Ad, E-posta, Telefon (cep), Rol (select: Partner / Satış / Süperadmin / Teknisyen + özel roller; vars. Teknisyen), Şifre (en az 8, göster), Şifre (tekrar), Partner firma (yalnız Partner rolü için; partner listesi), Şube (Yok + şubeler; vars. Merkez). Vazgeç / Kullanıcıyı kaydet. Not: partner rolündeki kullanıcı yalnız kendi firmasının tahsilat ekranını görür.
- Teknisyen oluşturulunca otomatik: CashBox { type TECHNICIAN, userId, name "<ad> Kasası" } + Warehouse { type TECHNICIAN, userId, name "<ad> Araç Deposu" }.
- Veri modeli: User { name, email (giriş adı, unique), phone, passwordHash, roleId, partnerId?, branchId?, isActive, smsOtpEnabled, totpEnabled, totpSecret?, createdAt }.

### /ayarlar/subeler (canlı)
- Tablo (sıralanabilir): Şube (link → /ayarlar/subeler/<id> düzenleme), İl / ilçe, Adres, Sorumlu, Telefon, E-posta, İşlemler (Düzenle, Sil). "Yeni şube" → /ayarlar/subeler/yeni.
- Form: Şube adı (Ör. Kadıköy şubesi), Sorumlu (Seçilmedi + kullanıcılar), Telefon, İkinci telefon, E-posta, Adres (il → ilçe → mahalle zincirli select [mahalle ilçe seçilene kadar pasif], Cadde, Sokak, Apartman adı, Bina no, Kat, Daire no, Adres tarifi), Not. Vazgeç / Şubeyi kaydet.
- Varsayılan şube "Merkez". Üst çubukta aktif şube adı görünür.
- Veri modeli: Branch { name, managerUserId?, phone, phone2, email, Address alanları (province, district, neighborhood, street(cadde), alley(sokak), buildingName, buildingNo, floor, apartmentNo, directions), note }.

### /ayarlar/roller (canlı) — ayrıntılı matris 19-yetki-matrisi.md'de
- Rol listesi açıklamaları: Partner (PARTNER) "Partner firma: yalnızca kendi tahsilat ekranı"; Satış (SALES) "Müşteri, satış, ürünler ve kendi hakediş dökümü."; Süperadmin (SUPERADMIN) "Tüm modüller, iş atama, kasa, stok, kullanıcı ve partner yönetimi."; Teknisyen (TECHNICIAN) "Atanan işler, iş kapatma, kendi kasa ve araç deposu, merkeze teslim."
- Yetki tablosunun rol sütun başlığında "n kişi · varsayılan" (sistem rolü) etiketi.

### /ayarlar/entegrasyonlar (canlı)
- Kart listesi; her kartta ad, durum rozeti (Aktif/Pasif), kısa açıklama, kurulum durumu ("Kurulmadı" vb.), "Düzenle" linki:
  - Öztekcell SMS → /santral/sms/ayarlar/oztek; NetGSM SMS → /ayarlar/entegrasyonlar/netgsm; Verimor SMS → .../verimor; Posta Güvercini SMS → .../postaguvercini; İleti Merkezi SMS → .../iletimerkezi
  - Turkcell e-Fatura → .../turkcell (GİB listesine göre e-Fatura/e-Arşiv otomatik seçilir; stoktan düşer)
  - Ödeal e-Fatura → .../odeal (tamamlanan işi Ödeal POS'a sepet olarak gönderir; cihazda onaylanınca fatura kesilir, fatura no iş emrine işlenir)
  - Ödeal online tahsilat → .../odeal-tahsilat; PayTR online tahsilat → .../paytr; iyzico online tahsilat → .../iyzico (ödeme linki; alacak kendiliğinden düşer, banka hesabına yazılır)
  - Santral (tıkla-ara) → /santral/ayarlar
  - E-posta (SMTP) → .../eposta
  - Google Haritalar → .../google-haritalar
  - Yapay zeka yardımcısı → .../yapay-zeka
- Ortak kalıp: bağlantı formu + "Aktif" checkbox + Kaydet; "Bağlantıyı test et" (kayıt yoksa pasif; gerçek işlem yapmaz); gizli alanlar şifre kutusu + göster.

### /ayarlar/entegrasyonlar/tahsilat — Online tahsilat (canlı)
- Birden çok sağlayıcı açık olabilir, biri varsayılan. "Varsayılan ödeme sağlayıcısı" radyoları: Ödeal / PayTR / iyzico (her birinde durum "Kapalı" + ayar linki; kapalıysa seçilemez). "Varsayılanı kaydet" (hiçbiri açık değilse pasif + uyarı).
- "Son online ödemeler" tablosu: Zaman, Müşteri, Sağlayıcı, Tutar, Durum, Ödeme no.

### Ödeal online tahsilat (canlı)
- Akış: müşteriye ödeme linki → Ödeal'ın 3D Secure sayfası → ödeme Ödeal'a sorularak doğrulanır → iş emri alacağından düşer → seçilen banka hesabına yazılır.
- Alanlar: Ortam (Test (sandbox) / Canlı), Tahsilatın yazılacağı banka hesabı (select), Client ID, Client Secret (gizli), Link geçerlilik süresi (gün; vars. 15), "Ödeal aktif (ödeme linkinde Ödeal seçilebilir)". Test: oturum alır, ödeme oluşturmaz. "Son online ödemeler" (Zaman, Müşteri, Tutar, Durum, Ödeme no).

### PayTR online tahsilat (canlı)
- Ön adımlar (PayTR mağaza panelinde): entegrasyon bilgilerini al; Bildirim URL'sine sitenin `/api/odeme/paytr/bildirim` adresini yaz; önce test modunda dene.
- Alanlar: Mağaza no (merchant_id), Tahsilatın yazılacağı banka hesabı, Mağaza parola (merchant_key, gizli), Mağaza gizli anahtar (merchant_salt, gizli), "Test modu (gerçek para çekilmez)" (vars. işaretli), "PayTR aktif". Doğrulama PayTR bildirimi (callback) ile.

### iyzico online tahsilat (canlı)
- Alanlar: API anahtarı, Güvenlik anahtarı (secret key, gizli), Tahsilatın yazılacağı banka hesabı, "Sandbox (deneme ortamı)" (vars. işaretli), "iyzico aktif". Test: kart BIN sorgusu. Doğrulama: sonuç iyzico'ya sorularak.
- Veri modeli: PaymentProviderSetting { provider ODEAL|PAYTR|IYZICO, env/testMode, credentials (gizli), bankAccountId, linkValidityDays?, isActive, isDefault }; PaymentLink/OnlinePayment { provider, customerId, workOrderId?, amount, status PENDING|PAID|FAILED|CANCELLED|EXPIRED, providerPaymentNo, token, expiresAt, paidAt }.

### Ödeal e-Fatura (canlı)
- Alanlar: API adresi (vars. Ödeal sandbox entegrasyon API kökü), Cihaz kodu (Ödeal POS uygulamasında cihaza verilen kod, ör. OFIS-POS), İş yeri anahtarı (merchant key), Gizli anahtar (secret key, gizli), "Entegrasyon aktif (kapalıyken iş emirlerinden Ödeal'a gönderilemez; elle fatura no girilebilir)".
- "Bildirim adreslerini Ödeal'a kaydet" (bir kez, canlıda; durum "Henüz kaydedilmedi"). Bildirim (webhook) yolları: `/api/odeal/payment-succeeded`, `/api/odeal/payment-failed`, `/api/odeal/payment-cancelled`, `/api/odeal/einvoice-created` (otomatik iletilir); `/api/odeal/einvoice-cancelled`, `/api/odeal/basket-cancelled` (Ödeal ekibine tanımlatılır).
- Veri modeli: OdealSetting { apiUrl, deviceCode, merchantKey, secretKey, isActive, webhooksRegisteredAt }; WorkOrder.odealBasketId?, invoiceNo?, invoiceMethod ODEAL.

### Google Haritalar (canlı)
- İki anahtar: Tarayıcı anahtarı (Maps JavaScript API + Places API (New); site alan adıyla kısıtlı), Sunucu anahtarı (isteğe bağlı; Geocoding API; sunucu IP'siyle kısıtlı; elle yazılmış/eski adresleri kapı düzeyinde bulur). Her hizmette aylık ücretsiz kota notu.
- "Aktif (kapalıyken adresler elle yazılır, konum OpenStreetMap ile bulunur)". "Sunucu anahtarını test et".
- "Müşteri konumlarının doğruluğu" özeti: doğruluk düzeyine göre müşteri sayısı (görülen: "İlçe düzeyinde (yaklaşık)"). → CustomerAddress.geoPrecision enum (ör. ROOFTOP/STREET/NEIGHBORHOOD/DISTRICT/NONE) + geoSource GOOGLE|OSM|MANUAL.

### Yapay zeka yardımcısı (canlı)
- Kılavuzdaki "Sisteme sor" kutusu; Anthropic Claude API kullanır; yalnız kullanıcının yetkili olduğu kılavuz bölümleri ve soru gönderilir, hiçbir kayıt gönderilmez, işlem yapamaz.
- Alanlar: API anahtarı (gizli), Model (iki seçenek: ucuz/hızlı model önerilen; daha akıllı model ~20 kat pahalı), Kullanıcı başına günlük soru sınırı (vars. 30), Aylık harcama sınırı (dolar; vars. 10), "Açık" checkbox. "Bağlantıyı test et".
- "Bu ay": Soru sayısı, Tahmini harcama, Aylık sınır (dolunca ay sonuna kadar durur).
- "Sorulan sorular": filtre linkleri Son 50 / İşe yaramadı (n) (?filtre=olumsuz) / Hata verenler (?filtre=hata).
- Veri modeli: AiSetting { apiKey, model, dailyLimitPerUser, monthlyBudgetUsd, enabled }; AiQuestion { userId, question, answer, tokensIn, tokensOut, costUsd, feedback NEGATIVE?, error?, createdAt }.

### E-posta (SMTP) (canlı)
- Yardım metni: kurumsal posta (mail.alanadi, 465 SSL), Gmail (uygulama şifresi), Yandex örnekleri.
- Alanlar: SMTP sunucusu, Port (vars. 465), Güvenlik (SSL (port 465) / STARTTLS (port 587)), Kullanıcı adı, Şifre (gizli), Gönderen adı, Gönderen e-posta (boşsa kullanıcı adı), "E-posta gönderimi aktif", Kaydet. "Deneme e-postası gönder" (adres + Gönder).
- Veri modeli: SmtpSetting { host, port, security SSL|STARTTLS, username, password, fromName, fromEmail?, isActive }.

### /ayarlar/islem-gecmisi — İşlem geçmişi (denetim kaydı, canlı)
- Açıklama: her ekleme/değişiklik/silme kendiliğinden kaydedilir (kim, ne zaman, hangi kayıt, öncesi/sonrası); girişler, hatalı giriş denemeleri ve çıkışlar da. Kayıtlar değiştirilemez, silinemez (append-only).
- Filtreler: Kim (kullanıcı listesi + "Sistem (otomatik)"), İşlem (Tümü / Ekleme / Değişiklik / Silme / Giriş / çıkış / Hatalı giriş), Kayıt türü (Ayar, Banka hesabı, Hakediş / prim, Hakediş satırı, İş emri, İş emri fotoğrafı, İş emri kalemi, İş emri olayı, Kasa, Kasa hareketi, Kategori, Kullanıcı, Marka, Proje, Proje kalemi, Stok bakiyesi, Stok hareketi, Şube, Unit, Ürün — listede yalnız kaydı olan türler çıkıyor gibi), Başlangıç/Bitiş tarihi, Ara ("İş no, müşteri, IP..."), Göster / Temizle. Sayfalama (~100/sayfa: "121 kayıt, Sayfa 1 / 2").
- Satır: zaman (sn hassas), kullanıcı + rol (veya "Sistem"), eylem rozeti (Ekledi / Değiştirdi / Sildi / Toplu ekledi / Giriş / Çıkış / Hatalı giriş), kayıt türü + kayıt etiketi, özet ("Alan: eski → yeni · ..."; toplu: "(8 kayıt) 8 kayıt eklendi").
- Satıra tıklayınca açılır: IP, Cihaz (user-agent'tan "Windows · Chrome"; tam UA tooltip), Sayfa (işlemin yapıldığı yol, ör. /ayarlar/subeler/<id>), Kayıt id, "Bu kaydın tüm geçmişi" linki (?tur=<Model>&kayit=<id>), alan bazında Önce/Sonra tablosu (alan adları Türkçe etiketli; bilinmeyenler ham: categoryId, uiSkin).
- Ayar değişiklikleri key bazlı: ör. companyName, companyPhones, companyEmails, companyLogoKey, fx.usd.checkedAt (sistem, kur kontrolü günde ~2 kez 10:00/16:00), santral.surveyStart → Ayarlar bir key/value tablosu (Setting { key, value Json }).
- Kullanıcı tercihi: User.uiSkin (klasik / modern / renkli) — üst bardaki "Görünüm" düğmesi.
- Veri modeli: AuditLog { id, createdAt, userId?, userRole?, isSystem, action CREATE|UPDATE|DELETE|BULK_CREATE|LOGIN|LOGOUT|LOGIN_FAILED, entityType (Prisma model adı: Branch, WorkOrder, ...), entityId?, entityLabel, count?, changes Json [{field, label, before, after}], ip, userAgent, path }. Prisma middleware/extension ile yazılıyor olmalı.

### /ayarlar/menu — Menü düzeni (canlı)
- Soldaki menünün sırası, adları, simgeleri firmadaki herkes için düzenlenir; görünürlük yine yetkilerle belirlenir.
- "Favoriler" bölümü (menünün en üstünde; yıldızla eklenir, sırası burada değişir; boşken "Henüz favori yok").
- "Menüler" listesi; her satırda: sürükle tutamacı, Simge select (Ana sayfa, Kişiler, Pano, Paket, Depo, Cüzdan, Yüzde, El sıkışma, Ayarlar, Takvim, Liste, Belge, Anahtar, Sepet, Konum, Yükleme, Telefon, Klasör, Fatura), ad textbox (placeholder = varsayılan ad; boş = varsayılan), Yukarı/Aşağı, Favorilere ekle, Gizle (herkesten gizler), alt menüsü olanlarda "Alt menüler (n)" açılır düğmesi, olmayanlarda "Altına taşı…" select; alt menüde "Ana menü yap".
- Varsayılan ana menüler ve alt menü sayıları: Ana sayfa; Müşteriler (2); İş Emirleri (7); İş Emirleri [kısıtlı kullanıcı menüsü]; Saha (internetsiz) [kısıtlı]; Teklifler (2); Satışlar (2); Görevlerim; Santral (14); Canlı Takip; Projeler (2); Cihaz Kiralama (3); Periyodik Bakım; Ürünler ve Hizmetler (6); Stok ve Depolar (6); Stok [kısıtlı]; Fatura (7); Finans (9); Finans [kısıtlı?]; Hakedişler; Partner Firmalar; Ayarlar; Ayarlar [kısıtlı?]. "Yalnızca kısıtlı yetkili kullanıcıların (ör. teknisyen) gördüğü menü" notu olan ikinci kopyalar teknisyen menüsüdür.
- Veri modeli: menü tanımı kodda sabit (key, varsayılan ad, simge, yol, gerekli yetki, parentKey, restrictedOnly); firmaya özel üst yazım MenuOverride { key, label?, icon?, order, parentKey?, hidden, favorite, favoriteOrder } (muhtemelen Setting içinde JSON: menu.layout).
