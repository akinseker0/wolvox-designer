# Kopyanın durumu

**Borç / alacak sözcükleri (kullanıcı kararı, 2026-12-28):** bütün ekran, çıktı ve mesajlarda Wolvox'taki gibi carinin gözünden: **Borç (B)** = cari bize borçlu (ör. faturası ödenmemiş müşteri), **Alacak (A)** = cari bizden alacaklı (ör. tedarikçi). "Alacağımız / borcumuz" gibi kendi gözümüzden yazılmaz; menüdeki "Alacaklar" sayfasının adı "Müşteri borçları" oldu (adres `/finans/alacaklar` aynı).

İşaretler: **Çalışıyor** = ekran ve kayıt işlemleri gerçek veritabanıyla çalışır · **Taslak** = ekran var, dış
entegrasyon veya bazı işlemler henüz bağlı değil · **Yok** = henüz yazılmadı.
"Çıkarım" sütunu, davranışın Sonka'da doğrudan görülmeyip notlardan tahmin edildiği yerleri gösterir.

| Bölüm | Durum | Not / çıkarım |
|---|---|---|
| Veri modeli (73 tablo) | Çalışıyor | Eklentideki şemadan; çalışması için ilişki alanları eklendi (`[KOPYA]`). Tablo adlarının çoğu ve alanların işaretsiz olanları çıkarım. |
| Giriş, oturum, çıkış | Çalışıyor | E-posta + şifre; kullanıcıda açıksa ikinci adım (doğrulama uygulaması, ilk girişte QR ile eşleşir; ya da SMS kodu). Hatalı şifrede 15 dakikada e-posta başına 8, IP başına 30 deneme sınırı. |
| Rol ve yetki (72 yetki) | Çalışıyor | Menü, alt menüler, sayfa sekmeleri ve düğmeler yetkiye göre gizlenir; sunucu işlemleri de yetki kontrol eder. Ayar yetkisi olmayan menüde Ayarlar → Profil görür. |
| Kullanıcı taklidi | Çalışıyor | "… olarak görüntülüyorsunuz" + Geri dön. Yalnız süperadmin kullanabilir (düğme de yalnız ona görünür). |
| Genel arama | Çalışıyor | Ctrl K komut penceresi: Hızlı işlemler, Modüller, Kısayollar; yazdıkça müşteri, iş emri ve sayfa sonuçları; ok tuşları, Enter, Esc; "Detaylı arama" /ara sayfasını açar. Telefon "0532", "0532 12" ya da "+90 532" yazılarak da bulunur. |
| Açık sayfa sekmeleri | Çalışıyor | Tarayıcıda saklanır, en fazla 15. |
| Müşteriler: liste, arama, süzgeç, yeni/düzenle, sil | Çalışıyor | Aynı telefon uyarısı + "Aynı telefonla kaydet". Silme, işi/satışı olan müşteride engelli (çıkarım). |
| Müşteri kartı | Çalışıyor | Yetkili kişiler, dosya ekleri, vade / iskonto / cari para birimi, notlar, iş emirleri, periyodik bakım kutusu + elle hatırlatma, görev ekle, cihazlar (otomatik seri no), adresler (ana adres, soft-delete, harita iğnesi). |
| Müşteri haritası | Çalışıyor | Leaflet + OpenStreetMap. Adres kaydedilince konum arka planda adresten bulunur (Google Haritalar sunucu anahtarı girildiyse Google, yoksa ücretsiz OpenStreetMap; kesinlik derecesiyle). Kartta "Adresten bul" ile yeniden aranır; elle ya da "Buradayım" ile kaydedilen konuma otomatik arama dokunmaz. |
| Müşteri toplu ekle | Çalışıyor | Excel (.xlsx) ya da CSV. Kayıtlı telefonlar atlanır. |
| Excel'e aktarma | Çalışıyor | Gerçek .xlsx (başlık satırı kalın ve sabit, sütun genişlikleri ayarlı). |
| İş emri listeleri (7 durum) | Çalışıyor | Süzgeçler, sayaçlar, satırda plan tarihi ve teknisyen ata, toplu atama / merkeze alma, sayfalama, Excel. |
| Yeni iş emri / düzenle | Çalışıyor | Müşteri arama, adres seçimi veya yeni adres, cihaz, hizmet, teknisyen, satıcı, plan tarihi (Bugün/Yarın/Öbür gün), nakil hedef adresi. Hizmet fiyatını ilk kalem yapma kutusu kopyaya özgü. |
| İş detayı | Çalışıyor | Adım çubuğu, müşteri bilgileri (yol tarifi, ara, WhatsApp), iş detayları, kalemler, fotoğraflar (en çok 4), notlar, geçmiş işler, fatura işareti, iş geçmişi, silme. "Eski görünüme dön" yok. |
| Kalemler ve depo stoğu | Çalışıyor | Ürün teknisyenin şube deposundan, teknisyen yoksa merkez depodan düşer (kişiye ait depo yok, 2026-12-17); kalem silinince/iş iptal edilince aynı depoya geri döner. Eksi stoğa izin verilir (çıkarım). |
| İşi bitir (teknisyen) | Çalışıyor | ≥1 fotoğraf, nakit ≤ alınacak, kalan için Havale/Kart/Açık hesap; nakit teknisyen kasasına; konum müşteri adresine. Nakilde cihaz ve açık bakım yeni adrese geçer. |
| Tamamla (hakediş) | Çalışıyor | Hizmet/özel alan satırları, satıcı primi, partner payı (partner işinde zorunlu). Hizmette bakım periyodu varsa hatırlatma açılır/güncellenir. Hakediş düzelt / sil. |
| Tahsilat | Çalışıyor | Nakit (kasaya), kart (POS'un bankasına), havale (seçilen bankaya); kalan borç sınırı; ödeme sözü. Partner işinde kart ve havale partner kasasına "partner tahsil etti" olarak yazılır; "Partner tahsil etti" düğmesi kalan tutarı seçilen yöntemle partner kasasına tahsilat yapar, "Geri al" ters kayıtla geri alır. Partner işinde ödeme linki gösterilmez. Online ödeme linki çalışıyor (Finans bölümünde "Online tahsilat"). |
| Düzeltme (yeniden aç) ve silme | Çalışıyor | Tahsilatlar ters kayıtla geri alınır, ödenmemiş hakediş silinir; ödenmiş hakedişte engel; Tamamlanan yalnız süper admin. Yapılmış iş silinemez. |
| Servis formu | Çalışıyor | Yazdır / PDF kaydet (tarayıcı). "Mail gönder" taslak (e-posta altyapısı yok). |
| Toplu iş emri | Çalışıyor | Excel (.xlsx) ya da CSV; müşteri telefondan bulunur yoksa açılır. Sonka'daki "firma eşleştirme" adımı yok. |
| İş emri haritası | Çalışıyor | Açık işler + son 90 günde kapananlar, renk = durum. |
| Teknisyene telefon bildirimi | Çalışıyor | Web Push. Profil ayarlarında "Bildirimleri aç" ile her cihaz ayrı abone olur; iş atanınca (tekil, toplu, satıştan, kiralamadan) teknisyene bildirim gider, kendine atayana gitmez. Anahtarlar ilk kullanımda kendiliğinden üretilir, ücretli servis gerekmez. iPhone'da site ana ekrana eklenmeli. |

Bulut demoda denendi (2026-12-28): 2934fb7 açıldı, 0009 adımı uygulandı, kayıtlar aynı kaldı.

## Fatura kapama: ödenen ve kalan (2026-12-28)
- Cari tahsilat / ödeme formunda "Kapatılan fatura" seçilir (yalnız kalanı olan kesilmiş faturalar, kalanıyla). Satış faturasına tahsilat,
  alış / masraf faturasına ödeme bağlanır; kalandan fazlası bağlanamaz (fazlası faturasız ayrı kaydedilir). Fatura sayfasından "Tahsilat al" /
  "Ödeme yap" bu formu faturayla ve kalan tutarla açar.
- Fatura sayfasında ve satış / alış listelerinde "Ödenen" ve "Kalan" (TL). Servis ve mağaza satışından kesilen faturada o belgelerin
  tahsilatı da sayılır. Bağlı tahsilat geri alınınca ya da iade edilince fatura yeniden açılır.
- Vade takibi ve yaşlandırmada faturaya bağlanan ödeme önce o faturayı kapatır, kalanı eskiden yeniye.
- Veritabanı adımı: 0009_fatura-kapama (AccountMovement.invoiceId, boş başlar; eski kayıtlar değişmez).
  Sunucuda `npm run kurulum` (ya da demo başlatıcı) uygular. Elle uygulamak için `prisma/sql/0009_fatura-kapama.sql` dosyasındaki iki satır
  (boş bir sütun ve bir dizin) veritabanında bir kez çalıştırılır; hiçbir kaydı silmez ya da değiştirmez.
- Satış iade faturası ürün başına asıl faturada satılandan, önceki kesilmiş iadeler düşülünce kalan adetten fazlasını geri alamaz (tutar sınırına ek). Asıl faturası Sonka'da olmayan (elle no / tarih yazılan) iadeye sınır yok. Alış iadesi asıl alış faturasına bağlanmadığı için sınırı yok.
- Dövizli faturada ödenen ve kalan faturanın para biriminde tutulur (Wolvox gibi); faturaya bağlanacak tahsilat / ödeme o dövizle girilir.
- Faturaya bağlı tahsilat / ödemesi olan fatura iptal edilirken uyarı çıkar; para carinin hesabında kalır.
- İade faturasında daha önce stoktan çıkmamış (Sonka'da satılmamış) seri / lot numarası reddedilmez; taslakta ve kesimden sonra uyarı çıkar, numara stoğa girer (Wolvox döneminde satılmış cihazlar için).
- Vade takibi ve ekstrede servis / satış / faturanın kendi tahsilatı önce o belgenin borcunu kapatır; kesilmiş iade faturası asıl faturanın kalanını düşürür.

## Seçilen dört davranış değişikliği (2026-12-28)
- Servisten ya da mağaza satışından kesilmiş faturanın iadesinde ürün (seri / lot dahil) seçili depoya geri girer; iade iptalinde çıkar.
- Alış faturası iptal edilince, ürünün son alış fiyatını o fatura koyduysa fiyat bir önceki geçerli alış faturasının fiyatına,
  hiç kalmadıysa ilk alıştan önceki fiyata döner. Alışın değiştirdiği fiyat Fiyat geçmişine yazılır.
- Açılış stoğu Excel'i daha önce açılış girilmiş ürünler içeriyorsa uyarı ve kaydetmeden önce soru çıkar.
- Servis listesinde açık fatura taslağı olan işte "Faturalandır" yerine "Taslağı aç" çıkar; toplu faturalandırmada taslaklı iş varsa yeni taslak açılmaz.
Veritabanı adımı yok.

## Genel denetim düzeltmeleri (2026-12-28)

Rakamlarla açılan listeler karşılaştırıldı, akışlar dört rolde (yönetici, muhasebe, satış, teknisyen) masaüstü ve telefonda
ayrı bir test veritabanında denendi. Düzeltilenler:
- Fatura: iadesi kesilmiş fatura önce iade iptal edilmeden iptal edilemez; irsaliyeden kesilen faturanın iadesi kaydedilir;
  satış raporunda genel iskonto iki kez düşülmüyordu; varsayılan depo Merkez depo (fatura, alış siparişi, irsaliye).
- Excel: rapor Excel'lerinde ikinci "Toplam" satırı çıkmaz; kasa ekstresinde ödeme şekli Türkçe; gelir / gider Excel'inde
  kategori toplamları; hakediş Excel'i ekrandaki süzgeci uygular; stok durumu Excel'i aramayı uygular.
- Saat: tarih ve saatler her yerde İstanbul saatiyle (sipariş, irsaliye, teklif, fatura taslakları).
- Stok: aynı gün girilen maliyetli giriş o günün üretim maliyetine (önizleme ve kayıt) girer; 0 alış fiyatı ve dosyadaki
  0 maliyet "bilinmiyor" sayılır; seri / lot ürün toplu girişten ve Excel'den girilemez; stoğu olan ürün seri / lota
  alınamaz; iptal edilen üretimin firesi raporda yok; hareket tarihleri belge tarihine göre; telefonda formlar taşmaz.
- Cari, kasa, çek: ana sayfa Tahsilat kutusu cari, çek ve proje tahsilatlarını da sayar, geri alınanları düşer, liste ile
  aynı; kasadaki nakitten fazla cari ödemesi yapılamaz; geçmiş tarihli çek tahsili kasaya o güne yazılır; personel
  ödemesi / avansı kasa ekstresinde adıyla yazar.
- Servis, personel, proje: bugün planlı iş "Geciken"de görünmez; proje kârı Gelir / Gider ile aynı; iş yükü "Aralıkta
  biten" bağlantısı aralıkla açılır (servis listesinde "Bittiği tarih" süzgeci); Atanan işler "Tümü" bağlantısı; personel
  kartında hakediş türü adıyla; "Şimdi yedek al" listede "Elle" yazar.
Veritabanı adımı yok.

## Canlıya çıkış öncesi temel düzeltmeler (2026-12-22)

Kaynak: `/mnt/project-files/sonka/denetim/canliya-cikis-temel-eksikler-2026-12-22.md` (proje klasöründe, depoda değil). Kullanıcı 4, 5 ve yedeklemeyi seçti.

- **Açılış çek / senedi (madde 4):** Çek / senet girişinde ve evrak düzeltmede "Açılış evrakı" kutusu (`Cheque.isOpening`, Wolvox `CEK_SENET.DEVIR`; adım `0046_cek-acilis.sql`, yalnız sütun). İşaretli evrakın girişi cariye yazılmaz, çünkü tutarı carinin açılış bakiyesinde; ciro, müşteriye iade, protesto gibi sonraki işlemler yazılır (`chequeCariRows`). Listede ve kartta "Açılış" rozeti.
- **Eksi stok (madde 5):** Bir çıkış depoyu eksiye düşürünce `applyStock` (`lib/ledger.ts`) uyarı bırakır; `done()` bunu başarı mesajının altında sarı kutuda gösterir (`?uyari=`, `lib/negStock.ts`, kısa ömürlü çerez; işlem hata verirse `fail()` siler). Ayarlar > Genel > Eksi stok: "Stok eksiye düşecekse işlemi durdur" (varsayılan kapalı, `stok.eksiEngelle`). Açıkken satış, fatura, irsaliye, elle çıkış ve transfer durur; iş emri malzemesi durmaz, yalnız uyarır. Alış iade faturası (`lib/purchase.ts` kendi hareketini yazar) şimdilik uyarmaz.
- **Veritabanı ve yedek (sadeleşti):** Ayarlar > "Veritabanı ve yedek" (eski Yedekleme sayfası) tek yerde: Veritabanını aç (veri görüntüleyici), varsa veritabanı paneli bağlantısı; Şimdi yedek al; Dışa aktar (bilgisayara indir); İçe aktar (tek "Emin misiniz?" onayı, önce otomatik yedek); sunucudaki yedekler; sunucu dışı kopya kapalı bölümde. Ayarlar ana sayfasındaki ayrı Veri görüntüleyici ve panel kartları kaldırıldı.
  - Şifre sorulmaz (kullanıcı isteği). Dosyalar yine şifrelenir; anahtar `.env`'deki DATA_KEY'den türetilir (`autoBackupKey`, `lib/backupJob.ts`). Sunucu taşınırken DATA_KEY de taşınmalı. `.env`'de BACKUP_PASSWORD varsa o kullanılır.
  - Otomatik yedek ayar hiç kaydedilmemişse açık (her gece 03:00, 14 gün). Zamanlayıcı çalışmalı.
  - İçe aktarmada dosya bilinen anahtarlarla sırayla denenir (otomatik anahtar, BACKUP_PASSWORD, eski gece yedeği şifresi); hiçbiri açmazsa yalnız o zaman şifre sorulur (eski usul dosyalar). Veri silme şifresi ve "GERİ YÜKLE" yazma kalktı.
  - Toplu silme öncesi yedek de otomatik anahtarla alınır; silme işleminin kendisi veri silme şifresini istemeye devam eder.
- **SQL olarak indir (2026-12-22, kullanıcı isteği):** Veritabanı ve yedek sayfasında, yalnız süper yöneticiye. Şifresiz, standart PostgreSQL dökümü (`lib/sqlDump.ts`, `/api/yedek/sql`); pg_dump gerekmez, yapı PostgreSQL'in katalog işlevleriyle yazılır. Fotoğrafları içermez. Boş veritabanına `psql -v ON_ERROR_STOP=1 -f` ile hatasız yüklendiği ve tablo sayılarının tuttuğu denendi. SQL'in Sonka'ya içe aktarılması yok (kullanıcı kararı: onun yerine doğrudan bağlantı).
- **Doğrudan bağlantı (pgAdmin, DBeaver):** ayrı veritabanı kullanıcısı `sonka_ozel` (`lib/dbUser.ts`, her açılışta `instrumentation-node.ts`'ten): Sonka tablolarında SELECT, INSERT, UPDATE, DELETE (2026-12-23 güvenlik: TRIGGER kaldırıldı, `User` / `Setting` / `AuditLog` yalnız okunur, `User.passwordHash` ve `totpSecret` okunmaz, public şemasında PUBLIC'in CREATE izni kaldırılır); kendi nesneleri için `ozel` şeması (USAGE + CREATE). Tablo sahibi olmadığı için yapı değiştiremez. Şifre otomatik, `db.ozel` ayarında DATA_KEY ile şifreli; geri yüklemede korunur. Sayfada sunucu, port, veritabanı, kullanıcı, şifre (göster / kopyala), "İzinleri yenile". Dış bağlantı canlıda IP izni ya da SSH tüneliyle (README → Doğrudan bağlantı; `VERITABANI_DIS_ADRES`, `VERITABANI_DIS_PORT`).
- **Excel'den açılış yükleme (madde 3, 2026-12-23):** Mevcut toplu sayfalar genişledi, yeni ekran yok.
  - Sütun tanıma `lib/colMap.ts`: başlık satırı ilk 15 satırda aranır (Wolvox tablo çıktısında üstte başlık satırları olabilir), Türkçe harf ve noktalama farkı yok sayılır; Sonka adları, Wolvox alan adları (CARIKODU, TICARI_UNVANI, VERGI_NO, STOKKODU, STOK_ADI, BIRIMI, KDV_ORANI…) ve yaygın tablo başlıkları tanınır. Toplam satırı atlanır. Tanınmayan sütun için "Sütun eşleştirme" kutusunda seçim (`components/col-map.tsx`); zorunlu alan eşleşmezse kutu kendi açılır. Başlıksız dosyada eski sabit sıra geçerli.
  - Cari (`/musteriler/toplu`): vergi no (10 hane) / TC (11 hane), vergi dairesi, e-posta, adres, cari türü (tedarikçi), cari kodu (açıklamaya "Önceki program cari kodu"), açılış bakiyesi (tek sütun + B/A, ya da borç / alacak sütunları; tarih varsayılan 31.12.2026, `ACILIS` hareketi). Telefon, vergi no ya da TC ile kayıtlı cari bulunursa yeni kart açılmaz, yalnız açılış bakiyesi yoksa yazılır. Vergi no'lu firmada kart adı ticari ünvandır (faturada alıcı adı), ad soyad yetkili kişi olarak eklenir.
  - Stok (`/stok/toplu`): "Açılış stoğu (önceki programdan, maliyetiyle)" seçeneği: tarihli giriş, birim maliyet dosyadan ya da kartın alış fiyatından. Yeni kartta birim, KDV (0,2 → %20), alış ve satış fiyatı dosyadan; mevcut kartta alış fiyatı yalnız boşsa yazılır.
  - Örnek dosyalar güncellendi (`ornek-cari-listesi.xlsx`, `ornek-stok-listesi.xlsx`).
  - **Wolvox ekran başlıkları (2026-12-28, kullanıcı isteği):** "B/A/S", "T.C. Kimlik No", "Miktar Kalan", "Env.Birim Fiyatı" (yoksa alış fiyatı, o da yoksa "Birim Fiyatı") ve "KDV Satış Prk.%" kendiliğinden eşleşir. Wolvox bakiyeyi eksisiz verir; yön `signedBalance` ile B / A / S'den, yoksa toplam borç − toplam alacaktan bulunur. İkisi de yoksa ve hiç eksi tutar yoksa sayfada uyarı çıkar, kaydederken bir kez sorulur. Başlıklar Wolvox 9 form dökümünden (`plugin/.../data/formlar.json`) alındı, müşterinin gerçek dosyasıyla doğrulanmadı.

## Muhasebe sekmeleri (müşteri revizesi, 2026-12-21)

- Muhasebe sayfalarının üstündeki 16 sekme iki kademeye ayrıldı: üstte bölüm (Genel; Cari ve tahsilat; Kasa ve banka; Gelir ve gider; Raporlar), altında o bölümün sayfaları (`FIN_TAB_GROUPS`, `lib/menu.ts`; `SubTabs` `groups`). Yetkiye göre boş kalan bölüm gizlenir; telefonda iki satır da yana kayar. Sol menüde Satış raporları "Raporlar" başlığına alındı.
- Hata: Gelir / gider raporu ve Gider bütçesi sayfasında etkin sekme "Gelir / Gider" görünüyordu. Sayfalar kendi adresini veriyor; `SubTabs` birebir eşleşme yoksa adresi en uzun eşleşen sekmeyi seçer (`activeTab`, bütün sekme çubuklarında).

## Wolvox eklemeleri: müşteri grubu, satış raporları, cari hareketler (2026-12-21)

- **Müşteri grubu ve özel kodlar** (Wolvox `CARI.GRUBU / ARA_GRUBU / ALT_GRUBU`, `OZEL_KODU1-3`, tanımlar `GRUP / GRUP_ARA / GRUP_ALT` MODUL='CARI'): Müşteriler > Müşteri grupları ekranında üç kademe tanım (grup › ara grup › alt grup; ad 35, özel kod 20 karakter, Wolvox alan boyları). Kartta en alttaki seçilir, üst kademeler kendiliğinden yazılır; Wolvox adı metin tutar, burada tanıma bağlı (ad değişince kartlar da değişir). Kullanılan ya da altında grup olan tanım silinmez. Müşteri listesinde grup (üst grup altındakileri de getirir, "Grupsuz" seçeneği) ve özel kod (tam eşleşme, "-" boş olanlar) süzgeci; süzülen müşterilere toplu grup / özel kod verme (sayı değiştiyse reddedilir, süzgeçsiz toplu değişiklik yok). Excel'den toplu eklemede Grup ve Özel kod 1-3 sütunları, Excel'e aktarmada aynı sütunlar. Toplu SMS'te grup ve özel kod 1 süzgeci. Yetki `customers.groups` (tanım ve toplu atama; kartta grup seçmek `customers.edit`). Şema: `CustomerGroup` + `Customer` sütunları (`0042_musteri-grubu.sql`, yalnız yeni tablo, sütun ve dizin).
- **Satış raporları** (Muhasebe > Satış raporları, `/finans/satis-raporu`, `lib/salesReport.ts`; Wolvox Stok Bazlı Fatura Raporu, Stok Kâr / Zarar, Cari ve Stok Hareket Analizi Aylık, En Çok Satış Yapılan Müşteri / Ürün Grupları): kullanıcı kararıyla (2026-12-21) Wolvox'taki gibi yalnız kesilen (SENT, iptal edilmemiş) giden satış ve iade faturalarından; faturası kesilmemiş iş, mağaza satışı ve proje kalemi girmez. Bütün fatura satırları sayılır (iş emrinden, satıştan, projeden, siparişten aktarılanlar da); "kaynak" satırın nereden geldiğidir. İade eksi. Tutar satırın KDV hariç tutarı − fatura geneli iskonto payı (TL). Sekmeler: özet (kaynak), ürün ve hizmet, kategori, marka, müşteri, müşteri grubu (kademe seçilir), aylık analiz (satır: ürün / müşteri / grup / kategori; değer: KDV hariç, KDV dahil, miktar, brüt kâr; en çok 24 ay), satırlar (ekranda ilk 3000). Süzgeç: tarih, satış / iade, kaynak, müşteri grubu, özel kod 1-3, kategori, marka, ürün / hizmet türü, ad / kod; satıra tıklayınca o ürünün / müşterinin satırları. Maliyet: iş emrinden ve satıştan gelen satırda o belgedeki aynı ürün kaleminin alış fiyatı kopyası, projeden gelende proje kaleminin birim maliyeti, diğerlerinde dönem sonuna kadarki ağırlıklı ortalama maliyet, yoksa TL kart alış fiyatı; hizmet maliyeti 0. Yetki `reports.sales`; maliyet, brüt kâr, kâr oranı `reports.salesProfit`; Excel / PDF `finance.export`. PDF çok sütunda yatay sayfa (`lib/pdf.ts` `landscape`).
- **Cari hareketler** (Wolvox Cari Hareket Raporu ve Cari Hareket Analizi Aylık): Muhasebe > Cari hesaplar > Hareketler (`/finans/cari/hareketler`, `lib/cariMovements.ts`) bütün carilerin hareketleri; tarih, cari türü, işlem türü (gruplu), borç / alacak, müşteri grubu, özel kod 1, cari ve belge no süzgeci, işlem türüne göre toplam, belgeye bağlantı; "Aylık analiz" cari başına ay ay borç, alacak ya da net. Excel ve PDF. Müşteri kartında "Cari hareketler" kutusu: borç, alacak, bakiye ve son 10 hareket yürüyen bakiyeyle, ekstre / Excel / PDF bağlantıları (`cari.view`). Tek carinin tam ekstresi değişmedi (`/musteriler/[id]/cari`).

## Müşteri revizyonu 2 (2026-12-17)

- **Sol menü sadeleşti.** Muhasebeyle ilgili her şey (cari, alacaklar, çek/senet, satış ve alış faturaları, e-Fatura/e-Arşiv, satın alma siparişleri, kasa, banka, kredi, gelir/gider, raporlar) tek "Muhasebe" menüsünde; alt menü başlıklarla gruplu ("Cari ve tahsilat", "Faturalar", "Kasa ve banka", "Gelir, gider ve raporlar"). Firma menü sırasını değiştirdiyse başlıklar gösterilmez.
- **Ürünler ve hizmetler Stok'a katıldı.** Stok alt menüsü: "Stok ve depolar", "Ürün ve hizmet kartları" (ürün, hizmet, kategori, marka, birim, fiyat listeleri, dolar kuru), "Rapor, maliyet ve üretim". Adresler değişmedi.
- **Periyodik bakım → Teknik servis ve bakım** (menü, sayfa başlıkları, yetki adı, kılavuz). Müşteri kartındaki bakım kutusu ve hizmetteki "Periyodik bakım (ay)" alanı terim olarak kaldı.
- **Banka ve sanal POS bağlantısı yok** (`FEATURES.sanalPos=false`): online tahsilat (Ödeal, PayTR, iyzico), ödeme linki, Ödeal e-Fatura entegrasyonu ve müşteri hesabındaki "Kartla öde" gizli; adresleri ana sayfaya döner, API 404. Dekontlar tahsilat olarak elle girilir. Elle dosya ile banka ekstresi içe aktarma ve fiziki POS cihazı tanımı (bağlantı değil) duruyor.
- **Hakedişler Personel menüsünde** (sayfa adresi `/finans/hakedisler`, Personel sekmeleriyle açılır).
- **Ana sayfa "İş adedi"** kutusu: seçili dönemde açılan, iptal edilmemiş iş emri sayısı; tıklanınca liste.
- **Personel kartı:** fotoğraf (jpg/png/webp, yalnız personel yetkisi olanlar görür, önbelleğe alınmaz), çalışma şekli, öğrenim durumu, ehliyet sınıfı, kıdem (işe başlangıçtan hesaplanır); T.C. kimlik no (geçerlilik denetimi), doğum tarihi ve yeri, SGK sicil no, kan grubu. Kimlik ve özlük alanlarını yalnız "personel yönetimi" yetkisi olanlar görür ve düzenler. Şema değişikliği yalnız sütun ekleme (`0034_personel-kart.sql`).

- **Satış faturasına elle hakediş:** fatura sayfasında "Personel hakedişi" kutusu (hakediş ödeme yetkisi gerekir): personel + tutar + açıklama. Kayıt o kişinin Hakedişler listesinde "Satış primi" olarak bekler, fatura bağlantısıyla görünür; ödemesi Hakedişler'den yapılır. Taslak silinir ya da fatura iptal edilirse bekleyen hakediş silinir, ödenmiş olan kalır. Şema: `Earning.invoiceId` (`0035_fatura-hakedis.sql`, yalnız sütun + dizin).

- **Görevler ve hatırlatmalar:** menü ve sayfa adı değişti. "Yeni hatırlatma": ne, tarih + saat, not, kime (herkesin görevlerini yöneten başkasına da ekler; müşteri seçiliyken müşteriye bağlanır). Zamanı gelince açık sayfada sağ üstte uyarı çıkar (sayfa dakikada bir sorar); tarayıcı bildirimine izin verildiyse bildirim de açılır; zamanlayıcı çalışıyorsa telefon bildirimi (Web Push) bir kez gider. Tamam / 10 dk / 1 saat / yarın ertele. Menü sayısına zamanı gelmiş hatırlatmalar da eklenir. Şema: `Reminder` tablosu (`0036_hatirlatma.sql`). Demoda zamanlayıcı yalnız kur aldığı için telefon bildirimi demoda gitmez.
- **Görünüm düzeltmeleri:** uzun menü adları kesilmeden iki satıra iner; Muhasebe özet sayfası başlığı "Muhasebe"; teknisyendeki "Konum izni kapalı" uyarısı sayfanın son satırlarını örtmez ve "Kapat" ile kapanır.
- **Kişiye özel yetki (müşteri isteği, 2026-12-17):** Kullanıcı kartında "Yetkiler" bölümü: rolden gelen her yetki için "Rolden", "Ver" (rolde yoksa) ya da "Al" (rolde varsa). Etkin yetki = rol + verilen − alınan (`lib/perms.ts` `effectivePerms`, `userHasPermWhere`); teknisyen/satıcı listeleri ve bildirim alıcıları da bunu kullanır. Yalnız `users.manage`; kendi hesabına, süperadmine ve partner rolüne uygulanmaz; süperadmin olmayan yalnız kendisinde olan yetkiyi verip alır ve kendisinden güçlü kullanıcıya dokunamaz. Değişiklik işlem geçmişine yetki yetki "Rolden / Kişiye verildi / Kişiden alındı" olarak yazılır. Rol değişince artık bir şey değiştirmeyen kişiye özel kayıtlar silinir. Kapalı modüllerin yetkileri bu ekranda da görünmez. Rol ekranında modüller açılır kapanır gruplar oldu (her grupta "açık / toplam"). Kullanıcı listesinde kişiye özel yetkisi olanlarda not çıkar. Şema: `UserPermission` (`0038_kisi-yetki.sql`, yalnız yeni tablo).
- **Tedarikçi fiyat listeleri:** Fiyat listelerinde "Satış" ve "Tedarikçi" sekmeleri. Tedarikçi listesi bir tedarikçi cariye bağlanır, para birimi, KDV durumu, geçerlilik tarihleri ve Geçerli / Eski durumu vardır. Ürün tek tek eklenir ya da kart alış fiyatından (yalnız TL alış fiyatı, KDV hariç kabul) yüzdeyle doldurulur. Tedarikçinin gönderdiği PDF/Excel dosyası listeye eklenir (`/api/dosya/fiyat-listesi/...`, fiyat listesi yetkisi). Tedarikçi listeleri satış fiyatına, müşteri atamasına ve müşteri formuna karışmaz. Her listede "Excel'e aktar" ve "PDF" (satış listeleri de). Tedarikçi cari kartında "Bu tedarikçinin listeleri" bağlantısı. Alış faturası (alış ve alış iade; masraf hariç) ile satın alma siparişinde, seçilen tedarikçinin bugün geçerli listesindeki ürünler liste fiyatı ve satır iskontosuyla gelir; fiyat TL'ye çevrilir (son kurla; kuru olmayan döviz listesi atlanır) ve KDV dahil listede KDV hariçe indirilir. Birden çok geçerli liste varsa başlangıç tarihi en yeni olan kazanır. Listede olmayan ürünlerde kartın alış fiyatı gelir. Fiyat ve iskonto satırda elle değiştirilebilir; faturada ürün adının yanında liste adı görünür (`lib/pricing.ts` `supplierPrices`). Şema: `PriceList.supplierId` (`0037_tedarikci-fiyat.sql`, yalnız sütun + dizin). PDF dosya adlarında Türkçe harfler artık sadeleştirilir.
- **Projede üretim:** üretim deposu bir proje deposuysa reçete satırlarındaki depo yok sayılır, malzemelerin hepsi proje deposundan çıkar, mamul proje deposuna toplam maliyetle (malzeme + reçetedeki hizmet + diğer maliyetler) girer ve fiş projeye kendiliğinden bağlanır. Yeni üretimde proje seçiliyken proje deposu seçilebilir ve varsayılan gelir; yalnız devam eden projede. Proje sayfasında "Projede üretim" kartı: fişler, toplam ve birim maliyet, hedef kâr oranıyla önerilen birim fiyat (KDV hariç / dahil); "Satılan ürün olarak ekle" ürünü ve önerilen KDV dahil fiyatı kalem formuna getirir. Malzemeler projede gider sayılmaz; mamul satılınca proje kalemindeki maliyeti o tarihteki ağırlıklı ortalama maliyettir (aynı ürün başka yerde de üretildiyse ortalama karışır). Reçetede işçilik hizmeti varsa aynı işçiliği projeye ayrıca masraf olarak yazmayın, iki kez sayılır. Şema değişikliği yok (`Production.projectId` zaten vardı). Yönlendirmede `#bölüm` artık `?ok=` iletisiyle birlikte korunuyor.

- **Kutu ve düğme hizası (müşteri isteği, 2026-12-17):** Yan yana duran kutu, açılır liste ve düğmeler artık aynı çizgide ve aynı boyda. Üstünde etiketi olan kutunun yanındaki liste ve düğme alttan hizalanır (Kategoriler, Markalar, Birimler, Stok, Hareketler, Maliyet, Görevler, Kâr, Döviz kuru, Vade, Harita, Cihazlar, Bütçe, Rezervasyon); kutu yanındaki küçük düğme kutuyla aynı yükseklikte (iş emri süzgeci, personel, çek/senet, cari, kasa, depolar, ödemeler, ayarlar vb.). Telefonda etiketli kutu satırı tam genişliğe yayılır; satırında düzenleme kutusu olan tablolar (Kategoriler, Markalar, Stok vb.) telefonda kart görünümüne geçer ve her değerin yanında sütun adı yazar (`Table` hücrelere başlıktan `data-label` ekler). Yalnız görünüm değişikliği (`app/globals.css`, `components/ui.tsx`). Tablo satırında düzenleme formu hücreyi doldurur, açılır liste içeriğe göre değil sütuna göre genişler; böylece her satırda kutular aynı yerde başlar (Kategoriler, Markalar, Birimler, Menü düzeni). Tarama: ~150 sayfa masaüstü (1366) ve telefon (390) genişliğinde; kalan tek fark şifre kutusundaki göz düğmesi (kutunun içinde, bilerek küçük).
- **Excel raporları (müşteri isteği, 2026-12-22):** Bütün Excel dışa aktarımları `lib/csv.ts` `sheetResponse` içindeki tek şablonla çıkar: üstte firma adı, rapor adı, tarih aralığı / dönem (dosya adından), oluşturma tarihi ve kayıt sayısı; koyu renkli, sabitlenmiş başlık satırı ve otomatik süzgeç; tarihler gerçek tarih (gg.aa.yyyy), tutarlar ₺ ve binlik ayırıcılı sayı (döviz sütunu olan raporlarda simgesiz); tutar sütunlarında en altta Toplam (birim fiyat, bakiye, oran toplanmaz; kendi toplamı olan raporda ikinci toplam yok); yatay sayfa. Toplu yükleme şablonları (`ornek-*`) düz kalır. Stok durumu Excel'i toplu stok girişine yine yüklenebilir (yükleyici başlık satırını üstteki satırları atlayarak bulur, Toplam satırını almaz). Hakediş yükleme "Servis no" ve "Servis" türünü de tanır.
- **Tek sözlük (müşteri onayı, 2026-12-22):** Her kavram tek adla, yalnız ekrandaki yazılar değişti (adresler, veri ve kayıtlı olay adları aynı):
  iş / iş emri → **Servis** (menü başlığı "Teknik servis", düğme "Servis aç", "Servis no"); servisin "Hizmet" alanı → **Servis türü**; durumlar Merkez → **Atanmamış**, Yapıldı → **Bitti**, Tamamlanan → **Kapandı**;
  ana sayfa kutuları **Bekleyen servisler** (eski Bekleyen işler + Yapılacak servis: seçili dönemde planlı ya da açılan, bitmemiş), **Atanan servis işleri** (personele atanmış; listede Personel sütunu), **Acil servis işleri**, **Biten servisler**, **Periyodik servis bakım** (seçili dönemde bakımı gelen açık hatırlatmalar; alttaki ayrı bakım kartı kalktı);
  menüde **Bakım hizmeti** altında **Periyodik servis**; teknisyen → **Personel** (yetki ve rol adı "Teknisyen" kaldı), Ayarlar > Kullanıcılar → **Personel girişleri**; stok kartı → **Ürün kartı**;
  Gelen faturalar → Alış faturaları içinde **e-Fatura ile gelenler**; Kesilen faturalar → **Satış faturaları**; Muhasebe Bekleyenler → **Fatura bekleyenler**; sipariş ve hakediş hep tam adıyla (**Satış siparişi**, **Satın alma siparişi**, **Personel hakedişi**, **Proje hakedişi**); muhasebe dışında Cari → **Müşteri / Tedarikçi**, "Cari ekstre" → **Hesap ekstresi**.
  Servis fişi XML öğe adları (Teknisyen vb.), servis olay türleri ("İş yapıldı" vb.) ve Excel içe aktarma başlık eşleşmeleri bilerek aynı bırakıldı.
- **Düğme kuralı (müşteri isteği, 2026-12-22):** Liste sayfalarında ana iş tek düğme: koyu renkte, sayfa başında en sağda (CSS `order`), adı "fiil + ne" (Müşteri ekle, Proje aç, Personel ekle, Teklif hazırla, Satış yap, Satış faturası kes, Alış belgesi ekle, Satın alma siparişi oluştur, Üretim yap, Satış irsaliyesi kes, Bakım sözleşmesi ekle, Çek / senet al (yanında sade "Çek / senet ver"), Şube / Banka / POS / Kullanıcı / Sayaç ekle). Süzgeç ve arama düğmeleri ile satır düğmeleri (Fatura kes, Tahsil et, Tamam, öde) sade stilde. "Yeni iş emri", "Yeni stok kartı", "Yeni sipariş" adları tek sözlük onayından sonra değişecek. Form sayfalarında kaydet düğmesi formun sonunda kalır.
- **Boş ekranda yol gösterme (müşteri isteği, 2026-12-22):** `Empty` bileşeni `add` alır. Liste hiç kayıt yokken (süzgeç ya da arama yokken) bir cümlelik açıklama ve "İlk ... ekle" düğmesi çıkar: iş emirleri, projeler, personel, teklifler, satışlar, satın alma siparişleri, alış belgeleri, üretim, stok kartları, bakım sözleşmeleri; sayım, krediler, araçlar ve hazır metinlerde açıklama formu gösterir.
- **Proje sayfası fatura düğmeleri (müşteri isteği, 2026-12-22):** Malzeme ve masraf kartındaki "Alış faturası ekle", "Satın alma siparişi oluştur" ve Satış kartındaki "Satış faturası kes" aynı renk ve boyda; adlar ne yaptığını söylüyor. Yerleri ve gittikleri sayfalar aynı.
- **Ana ekran ve proje sayfası hizası (müşteri isteği, 2026-12-22):** 1366, 1536, 1920 ve telefon (390) genişliğinde denendi. Ana ekranda dönem sekmeleri, tarih aralığı ve personel seçimi aynı yükseklikte; telefonda tarih aralığı tek satır. Bakım tablosu ve kasa özeti tam genişlikte (yarım sütunda tablo sıkışıyordu). Proje sayfasında kalem satırlarında İade ve Sil yan yana, Sil hep aynı sütunda; telefonda kalem kartlarında sütun adları yazar, alt toplam satırı tam genişlikte. Telefonda sayfa başı düğmeleri ikişerli, eşit genişlikte (tüm sayfalarda). Yalnız görünüm.

## Kaldırılan bölümler (müşteri isteği, 2026-12-16)

Cihaz kiralama, santral ve partner firmalar `lib/features.ts` anahtarlarıyla kapatıldı: menü, sekme, yetki listesi, ekranlardaki alanlar ve sütunlar gizli; adreslerine gidilirse ana sayfaya döner (API 404). Kod ve veritabanı tabloları yerinde duruyor, anahtar `true` yapılınca geri gelir. SMS (müşteri portalı doğrulama kodu, otomatik SMS) santralden ayrılıp kendi "SMS" menüsüne taşındı; adresler `/santral/sms/...` olarak kaldı. Eski partner kayıtları kendi işimiz gibi görünür; grup kapsamlı fiyat listesi düzenlenince kapsamı düşer. Cihaz takibinde "Önümüzdeki dönem" seçeneklerine 1 yıl ve 2 yıl, garanti süresine 1/2/3 yıl hazır seçenekleri eklendi.

## Ana sayfa (00)

| Parça | Durum | Not |
|---|---|---|
| Operasyon Merkezi (finans özeti yetkisi) | Çalışıyor | Kısayollar, Günlük / Haftalık / Aylık / Yıllık sekmeleri (müşteri isteği, 2026-12-16), dönem kutuları (aşağıda), kutuya tıklayınca aynı süzgeçle liste, son iş emirleri + satırda atama, 1 ay içinde bakım, kasa özeti, son stok hareketleri, bugünkü görevler. |
| Teknisyen ana sayfası | Çalışıyor | Kendi açık işleri kart olarak: Ara, WhatsApp "yola çıktım", Yol tarifi, Nakil rozeti, alınacak tutar. İnternetsiz de açılır (bkz. İnternetsiz işlemler). |
| Diğer roller | Çalışıyor | Karşılama, müşteri sorgula, bugünkü görevler. |

### Dönem kutuları (lib/dashboard.ts)

Dönem İstanbul saatiyle bugünü içeren gün, hafta (Pazartesi–Pazar), ay ya da yıl. Bakiye niteliğindeki kutular dönemin sonuna kadar vadesi gelenleri (geçmiş vadeler dahil) gösterir; olay sayan kutular yalnız dönem içini sayar.

| Kutu | Dönemle ilişkisi | Tıklanınca |
|---|---|---|
| Toplam borç (B) | Carilerin borcu: cari açık kalemlerden vadesi dönem sonuna kadar gelen borç; etikette vadesi geçmiş borç da yazar. Yetki: cari görüntüleme. | Kalem listesi + Vade takibi bağlantısı |
| Toplam alacak (A) | Aynı hesap, carilerin alacağı (cari bizden alacaklı). | Kalem listesi + Vade takibi |
| Çek / senet | Açık evraktan vadesi dönem sonuna kadar gelenler; tutar alınacak (müşteri evrakı), etikette ödenecek (kendi evrakımız). | Evrak listesi + Çek / senet sayfası |
| Tahsilat | Dönem içinde alınan tahsilatların toplamı (geri alınanlar ve açık hesap hariç, iadeler düşülür). | Tahsilat listesi |
| Yapılacak servis | Planlanan tarihi dönem içinde olan açık işler (merkezde, atanan, ertelenen). | İş listesi |
| Tamamlanan servis | Bitiş tarihi dönem içinde olan işler (yapılan + tamamlanan). | İş listesi |
| Bekleyen işler | Planlanan tarihi dönem sonuna kadar olan ya da tarihsiz açık işler (gecikenler dahil). | İş listesi, önce öncelik |
| Acil işler | Bekleyen işlerden önceliği Acil olanlar. | İş listesi |

## Servis sonrası müşteri değerlendirmesi (müşteri isteği, 2026-12-25)
- Biten serviste (DONE / COMPLETED) "Müşteri değerlendirmesi" kutusu: giriş istemeyen bağlantı (`/degerlendirme/<anahtar>`, 24 bayt rastgele; `ServiceRating`, `prisma/sql/0005`), "WhatsApp ile gönder" (hazır mesaj, personel gönderir) ve "Bağlantıyı kopyala". Müşteri değerlendirince yıldız, yorum ve tarih aynı kutuda görünür.
- Sayfa yalnız firma adı, hizmet ve servis tarihini gösterir (müşteri adı, telefon, adres, tutar yok); 1-5 yıldız ve isteğe bağlı yorum (en çok 1000 karakter). Her servise bir değerlendirme; değerlendirilmiş bağlantıda form yerine teşekkür, bulunamayan ve iptal servisin bağlantısında açık mesaj. Arama motorlarına kapalı.
- Son adımda, verilen yıldıza bakılmadan herkese "Google'da da yorum yaz" (Ayarlar > Genel > Google yorum bağlantısı, yalnız https; boşsa düğme yok). Google yalnız memnun müşteriden yorum istenmesine izin vermediği için ayrım yapılmaz.
- SMS: otomatik SMS'te "İşlem tamamlandığında" metnine `{degerlendirme}` yazılırsa bağlantı gider (programın internet adresi APP_URL yoksa boş). Varsayılan metin ve kurallar değişmedi; hiçbir SMS kendiliğinden açılmadı. Sahte SMS sunucusuyla denendi; gerçek SMS hesabı ve alan adı olmadan gerçek gönderim denenmedi (doğrulanmadı).

## Görevler yalnız takvimde, serviste zorunlu saat (müşteri isteği, 2026-12-25)
- Müşteri kartındaki "Görevler ve hatırlatmalar" bölümü ve düğmesi kaldırıldı; görev kayıtları silinmedi. Görev ve hatırlatmalar yalnız Takvim'den ("Bu güne ekle") tarih ve saatle eklenir; toplantı gibi müşteriye / servise bağlı olmayan kayıtlar da. Eski /gorevler adresi takvime gider; görevin kendi sayfası (/gorevler/[id]) duruyor. Herkesin görevini yöneten kişi başkasına verdiği görevleri de takvimde görür. Bildirimdeki hatırlatma takvimin o gününe gider. İnternetsiz ekrandaki görev listesi olduğu gibi kaldı (takvim internetsiz açılmıyor).
- Servis aç: planlanan tarihin yanında Saat zorunlu (`scheduledTime`, `appointmentAt` olarak saklanır; `lib/service-time.ts`). Ayrı "randevu başlangıcı" alanı kalktı, "Diğer bilgiler"de yalnız isteğe bağlı bitiş saati var. Satış montaj servisi, bakım sözleşmesi, bakım hatırlatmasından servis, erteleme ve internetsiz servis formunda da saat zorunlu. Listede plan tarihi değişince ve ertelemede saat korunur (bitiş saati aynı süreyle kayar). Saatsiz eski servisler açılır; düzenlenirken saat istenir. Toplu Excel yüklemesinde saat sütunu yok (saat sonra düzenlemede girilir).
- Listelerde (atanan, merkez, ertelenen, geciken, acil), ana sayfa listelerinde, teknisyen ana sayfasında ve internetsiz iş listesinde aynı günün işleri saat sırasıyla; saat tarihin yanında.
- Örnek veri: yeni kurulan demoda planlanan tarihi olan servislere çeşitli mesai saatleri verilir (aynı personelin aynı gün aynı saatte iki işi olmaz; `prisma/servis-saati.ts`). Veri olan demo için elle: `npm run -s demo:servis-saati -- --onayla` (yalnız `.demo/ayarlar.json`daki demo veritabanına bağlanır; kurulumda / güncellemede kendiliğinden çalışmaz). Planlanan tarihi olmayan örnek servislere saat verilmez.

## Üst çubukta geri / ileri düğmeleri (müşteri isteği, 2026-12-25)
- Menü düğmesinin yanında programın kendi geri ve ileri düğmeleri (`components/nav-history.tsx`). Tarayıcının geçmişiyle çalışır, böylece filtreli listeye dönünce adres ve filtreler korunur; tarayıcının kendi düğmeleri de çalışmaya devam eder.
- Yalnız bu sekmede Sonka içinde açılan sayfalar arasında gezer: girişten sonraki ilk sayfada Geri, en son sayfada İleri pasiftir; giriş sayfasına ya da Sonka dışına dönmez. Sayfa yenilense de sıra korunur (her geçmiş kaydında sıra numarası, sekmede `sessionStorage`).
- Telefonda ilk satır sığmadığı için düğmeler ikinci satırda, menü düğmesinin altında ve aramanın solunda.
- Kaydedilmemiş formdan çıkarken uyarı (2026-12-25): kayıt formuna (sunucu işlemi) yazılmışsa sayfadan çıkmadan önce "Sayfada kal / Kaydetmeden çık" sorulur. Geri / ileri düğmeleri, sayfa içi bağlantılar, Ctrl K ve tarayıcının geri / ileri düğmesi (Sonka içindeki sayfalar arasında) için; sekmeyi kapatma, yenileme ve adres çubuğundan çıkışta tarayıcının kendi sorusu. Arama / filtre formları, Cari bul / Ürün bul pencereleri, üst çubuk ve menü sayılmaz; form gönderilince ve sayfa değişince sıfırlanır. Takvimde ay değiştirme ve bildirimdeki bazı kodla geçişler sormaz.

## Krediler Wolvox kredi işlemlerine göre (müşteri isteği, 2026-12-24)
- Yeni kredi (Muhasebe > Krediler): "Oranla hesapla" (aylık faiz %, BSMV ve KKDF faizin yüzdesi, taksit sayısı, aralık, ilk taksit) ya da "Bankanın planını Excel'den al" (.xlsx / .csv; vade, anapara, faiz, BSMV / KKDF, taksit tutarı başlıklardan okunur). Kaydetmeden önce ödeme planı ön izlemesi; vade ve tutar hücreleri elle değiştirilebilir. Plandaki anapara toplamı kredi anaparasına eşit değilse kaydedilmez. Hesap `lib/loan-plan.ts` (tarayıcı ve sunucu aynı).
- Oranla plan eşit taksit: brüt oran = aylık faiz × (1 + BSMV + KKDF); her taksitte faiz = kalan anapara × aylık faiz, vergi = faiz × (BSMV + KKDF), kuruş farkı son taksitte. Bankaların yuvarlaması kuruş düzeyinde farklı olabilir (doğrulanmadı); fark varsa bankanın planı Excel'den alınır ya da hücre düzeltilir.
- Erken kapatma (kredi kartında): seçilen gün kapatılırsa ödenecek tutar = kalan anapara + vadesi geçmiş taksitlerin faiz ve vergisi + sıradaki taksitin faizinin önceki vadeden bu yana geçen güne düşen payı. Banka başka tutar söylerse yazılır, fark faiz satırına gider. Bankadan / kasadan anapara ve faiz ayrı çıkar; kalan taksitler silinmez, "Erken kapatmayla kapandı" olur (`BankLoanInstallment.cancelledAt`, kapatma satırı `earlyClose`). Geri alınabilir.
- Eski krediler değişmez: eski usul (toplam faiz / vergi eşit bölünür) sunucuda hâlâ kabul edilir; şemaya yalnız iki sütun eklendi (`prisma/sql/0004_kredi-erken-kapatma.sql`).

## Bankalar Muhasebe menüsünde, sade banka formu, tatilde kayan valör (müşteri isteği, 2026-12-24)
- Muhasebe > Bankalar (`/finans/bankalar`, Kasalar'ın altında, "Kasa ve banka" sekmesinde): banka hesaplarının listesi (tür, IBAN, kart komisyonu, bakiye, dönemde giren / çıkan), para birimi toplamları, "Banka hesabı ekle", hareketler ve Düzenle. Görme `finance.allCash`, ekleme / düzenleme `settings.bankPos`; yalnız tanım yetkisi olan listeyi ve düzenlemeyi görür, bakiye görmez.
- Ayarlar'daki "Banka hesapları" kartı ve sekmesi kalktı. Kasa ve masraf merkezi tanımları Kasalar sayfasının altında ("Kasa tanımları"); Kasalar'daki banka kutusu kalktı. Eski `/ayarlar/odeme...` adresleri yeni yerlere yönlenir. Firma menü düzeni kayıtlıysa yeni bağlantı önceki bağlantının (Kasalar) arkasına gelir.
- Banka formu: hesap adı, banka, tür, IBAN, para birimi, varsayılan hesap görünür; kredi kartı, KMH / kredi (limit) ve vadeli / KMH / kredi (faiz) alanları tür seçilince gelir (CSS `:has`). Gerisi kapalı "Diğer seçenekler" altında, dolu alan varsa açık. Gizlenen alanlar da gönderilir: tür değişince kayıtlı değer silinmez. Taksit oranları kapalı bölümde.
- Kart parasının yatma günü (valör) cumartesi, pazar ya da resmî tatile denk gelirse sonraki iş gününe kayar (`lib/holidays.ts`, `lib/bank.ts` posRows). Sabit tatiller kuralla; Ramazan ve Kurban bayramları 2026 ve 2027 için Diyanet dini günler takviminden. Diyanet'in yayımlamadığı 2028 ve sonrası için yalnız sabit tatiller ve hafta sonu; yayımlanınca listeye eklenmeli. Arife ve 28 Ekim iş günü. Komisyon ve tutar değişmez.

## Kartla ödemede banka seçimi, ayrı POS tanımı yok (müşteri isteği, 2026-12-24)
- Wolvox gibi: kartla ödemede de havalede de banka hesabı seçilir (yeni satış, satış kartı, servis, alacaklar, teknisyenin tahsilat bekleyenleri, cari tahsilat, kiralama, iade, çevrimdışı ekran). Listede TL, açık ve kredi kartı olmayan hesaplar var; varsayılan hesap seçili gelir. Taksit seçimi aynı.
- Ayarlar > Banka hesapları (eski adı "Banka ve POS"): "POS ekle" ve POS listesi kalktı. Banka hesabının kartında isteğe bağlı "Kartla ödeme" bölümü (peşin komisyon %, paranın yatma günü / valör) ve taksit oranları; boşsa komisyon 0, valör 0.
- Teknik yol: `PosDevice` tablosu kalır; arkada bankaya bağlı tek kayıt tutulur (`lib/ledger` `bankPos`, `mainPosOf`). İlk kartla ödemede ya da komisyon girilince açılır. Bir bankada eski birden çok POS varsa oranı girilmiş ilk kayıt kullanılır; ötekiler, oranları ve geçmiş ödemeleri değişmez (bankanın kartında "Önceki POS tanımları"). POS raporu satırları banka adıyla görünür.
- Eski kayıtlar: `posDeviceId` ile gelen eski form / internetsiz bekleyen kayıt ve cari `pos:` kaynağı çalışmaya devam eder; yenisi `bankId` ve `kart:<bankaId>`.
- Banka hesabı yoksa ödeme ekranında "Kart ve havale için banka hesabı gerekir" ve yetkisi olana "Banka hesabı ekle". Hareketsiz banka komisyon bilgisiyle birlikte silinir; kartla ödeme alınmış banka silinmez.
- Doğrulandı: eski sürümle yapılan kartla satış, 3 taksit cari tahsilat ve iade ile yeni sürümdeki aynı işlemler banka (+1.300), cari ve komisyon (40 TL) sonuçlarında aynı; güncelleme eski kayıtların bakiyesini ve rapor toplamlarını değiştirmedi.

## Satılan cihaz kendiliğinden müşteri kartına (müşteri isteği, 2026-12-24)
- Satışta "Müşterinin cihazlarına ekle" kutusu kalktı: müşteri seçiliyse cihaz kategorisindeki ürün kayıtta müşterinin kartına eklenir (adet kadar). Doğrudan kesilen satış faturası da kesimde ekler; satıştan gelen satırda (satışta müşteri varsa) ikinci kez açılmaz, servis ve hakediş satırları ve iade faturası eklemez.
- Satış ya da fatura iptalinde servisi, bakım hatırlatması / sözleşmesi olan ya da elle değiştirilmiş (`CustomerDevice.editedAt`) kart silinmez. Fazla açılan kart cihaz kartındaki "Cihazı sil" ile silinir.

## "Perakende" yerine "Müşteri seçilmedi" (müşteri isteği, 2026-12-24)
- Müşteri seçmeden yapılan satış bir müşteri türü değil; ekranlarda "Perakende" / "Perakende müşteri" yerine "Müşteri seçilmedi" yazar (yeni satış, satış listesi ve kartı, alacaklar, bekleyenler, faturası kesilmeyenler, diğer fatura, fiyat geçmişi, kâr ve satış raporları, hakediş, çevrimdışı ekran, kılavuz, uyarılar). Müşteriye verilen satış fişinde müşteri satırı hiç çıkmaz. Yeni satışta müşteri seçiliyken düğme "Müşteriyi kaldır".
- Davranış aynı: müşterisiz peşin satış yapılır, borç bırakılamaz ("Müşteri seçilmeden borç bırakılamaz; tamamını tahsil edin ya da müşteri seçin"), montaj servisi açılamaz. "Bir şey sor"daki "perakende" arama kelimesi duruyor.
- Ürün bul'daki "Yalnız stokta olan" tek satırda, kutucuk yazının yanında (arama kutusunun genişleme kuralı kutucuğa da uyuyordu).

## Cari bul ve Ürün bul pencereleri (müşteri isteği, 2026-12-24)
- Cari ve ürün seçilen arama kutularının yanında büyüteç düğmesi; Wolvox'taki "Cari bul" / stok bul gibi seçim penceresi açar (`components/finder.tsx`, `/api/cari-bul`, `/api/urun-bul`). Yazarak arama aynen duruyor.
- Pencere: üstte arama, altında arama yazmadan da açılan 50'şerlik sayfalı liste; sütun başlığına basınca sıralar; ok tuşları, Enter ile seçim, Esc ile kapatma. Telefonda tam ekran. Çevrimdışı ekranda yok (orada bu seçim kutuları kullanılmıyor).
- Cari bul: no, ad / unvan, telefon, il, ilçe, vergi no (müşteri kartlarını görebilene), bakiye (cari hesapları görebilene); süzgeç il / ilçe ve müşteri / tedarikçi. Seçim, yazarak seçimle aynı adrese gider (`?customerId=`), sayfanın taşıdığı değerler korunur. `CustomerPick` kullanan bütün sayfalar ve Servis aç ekranı; sayfanın "yalnız kendi müşterilerimiz" süzgeci pencerede de geçerli. Açabilenler, müşteri seçme kutusunu açabilenlerle aynı.
- Ürün bul: kod, barkod, ad, marka / grup, firma stoğu, satış fiyatı; alış ekranlarında (alış faturası, satın alma siparişi, alış / alış iade irsaliyesi) alış fiyatı, yalnız alış ya da katalog yetkisi olana. Süzgeç grup ve yalnız stokta olan. Belgelerde pencere açık kalır, ürünler art arda eklenir; satır, belgenin kendi listesinden seçmekle aynı dolar (fiyat listesi, iskonto, birim, döviz aynı). Satış faturası, alış faturası, satış (kasa), teklif / sipariş, irsaliye, satın alma siparişi; servis kalemi ve proje malzemesi seçim kutusunu doldurup kapanır.
- Hız (8000 cari, 8000 ürün): ilk sayfa 0,1–0,6 saniye, bakiye ya da il sıralaması 0,4 saniye.

## Filtre değişim periyodu stok kartında (müşteri isteği, 2026-12-24)
- Stok kartında yeni isteğe bağlı alan: **Kaç ayda bir değişir (ay)** (`Product.changeMonths`, adım `0002_filtre-periyodu.sql`, yalnız sütun ekler). Boşsa ürün filtre sayılmaz.
- Cihaz satılınca (müşteri seçili satışta ya da satış faturasında kendiliğinden), müşteri kartından eklenince ya da kurulum / montaj işi bitince, cihazın katalog ürününün **aktif reçetesindeki** bu alanı dolu parçalar cihaza filtre olarak eklenir (`lib/device-filters.ts`). Son değişim = kurulum tarihi, sonraki = kurulum + periyot. Kurulum tarihi yoksa tarih yazılmaz; kurulum işi bitince ya da cihaz kartında kurulum tarihi ilk kez girilince, tarihi boş parçalara hesaplanır.
- Aynı ürün cihazda varsa ikinci kez eklenmez; elle girilmiş periyot ve tarihlere dokunulmaz. Stok kartında periyot değişince var olan cihazlar değişmez.
- Reçetesi olmayan ya da katalog ürününe bağlı olmayan cihaza (ör. yeni müşteri formunda yalnız adı yazılan cihaz) bir şey eklenmez; filtreler eskisi gibi elle girilir.
- Cihaz kartında elle parça eklerken periyot boşsa stok kartından gelir; "Ürün reçetesindeki parçaları ekle" periyodu da getirir.
- Satış iptalinde servisi olmayan cihaz eskisi gibi silinir; filtreleri de silinir. Çevrimdışı satış aynı sunucu işlemine gittiği için aynı davranır (çevrimdışı ekranda ayrıca denenmedi).
- `addMonths` artık Türkiye takvimiyle hesaplıyor ve ay sonunu aşmıyor: UTC sunucuda 1 Temmuz + 6 ay 31 Aralık çıkıyordu (bütün periyot, vade ve bakım hesaplarında).

## Müşteri listesi sadeleşti (müşteri isteği, 2026-12-24)
- Kurumsal / Bireysel ayrımı kalktı: listedeki rozet, iki sayı kutusu ve "Müşteri türü" süzgeci; formdaki ve çevrimdışı formdaki kutu; kartta "Müşteri tipi"; müşteri Excel'indeki "Tür" sütunu. Firma unvanı, vergi no ve dairesi formda her zaman açık; kartta unvan varsa "Firma unvanı" satırı. Alacaklar ve kâr raporundaki "Müşteri grubu" sütunu / kartı yalnız partner modülü açıkken görünür.
- `Customer.isCompany` veritabanında duruyor; kayıtta unvan doluysa ya da vergi no 10 haneliyse kendiliğinden işaretlenir. Unvan artık kutuya bağlı olmadan kaydedilir. Fatura alıcısı bu alana bakmıyor (vergi no / TC kimlik nodan).
- Süzgece İl eklendi (İlçe'nin önünde); il seçilince yalnız o ilin ilçeleri gelir. Listede "İlçe / il". Excel, sayfalama, toplu grup / özel kod ve Toplu SMS bağlantısı il süzgecini de taşır. Not (doğrulanmadı ama koda göre): müşteri listesi il / ilçeyi ana adresten süzer, Toplu SMS sayfası herhangi bir adresten; birden çok adresi farklı ilçede olan müşteride iki liste ayrışabilir.
- Listede telefonun yanındaki "WhatsApp" yazısı kalktı; müşteri kartındaki WhatsApp düğmesi duruyor.
- Demo verisi müşterilerin özel kod 1 alanına artık "Avrupa / Anadolu / Merkez" yazmıyor. Var olan demo veritabanında temizlik: `UPDATE Customer SET specialCode1 = NULL WHERE BINARY specialCode1 IN ('Avrupa','Anadolu','Merkez');`

## Çek / senet al ve ver (müşteri isteği, 2026-12-24)
- "Giriş bordrosu oluştur" yerine iki düğme: **Çek / senet al** (müşteriden; müşteri çeki ya da senedi) ve **Çek / senet ver** (satıcıya; kendi çekimiz ya da senedimiz). Alt sekmede de aynı iki ad.
- İçeride yalnız Çek ya da Senet seçilir. Önde: cari, tarih, kendi çekimizde banka hesabı; satırlarda numara, vade, tutar, müşteri çekinde banka.
- Kapalı "Diğer seçenekler": çek defteri, bordro açıklaması, teminat, açılış evrakı, toplu giriş ve ek sütunlar (şube, hesap no, keşideci / borçlu, keşide yeri, kefil, satır açıklaması). Hiçbir alan silinmedi.
- Kayıt işlemi, cari ve kasa etkisi, bordro numarası, durum değiştirme ve eski kayıtlar aynı. Eski `/finans/cek-senet/yeni?tur=...` bağlantıları çalışır; `?yon=ver` verme ekranını açar. Bordro türleri "Alınan (müşteriden)" ve "Verilen (satıcıya)" adıyla görünür.

## Cari mutabakat ve cari virman kaldırıldı (müşteri isteği, 2026-12-24)
- Mutabakat: Muhasebe > Cari hesaplar > Mutabakatlar sekmesi, cari ekstresindeki "Mutabakat" kartı, mutabakat mektubu PDF'i ve cariye giden oturumsuz yanıt sayfası (`/mutabakat/...`) programdan çıktı. Daha önce gönderilmiş bağlantılar artık açılmaz.
- Virman: Cari hesaplar > Virman sekmesi ve sayfası programdan çıktı; yeni virman yazılamaz.
- Veritabanı değişmedi: `CariReconciliation` tablosu ve kayıtları yerinde, eski yedekler içe aktarılır. Eski virman satırları ekstrede ve bakiyede "Virman" türüyle aynen görünür; birini silmek iki carideki satırı birlikte geri alır.
- Ekstre, ekstre paylaşımı, dekont, tahsilat, vade takibi, yaşlandırma ve kasalar arası aktarım aynen çalışır.

## Düzen taraması (müşteri isteği, 2026-12-23)

Listelerde işlem düğmeleri üst üste biniyor, satırlar taşıyordu. Neden: düğme dizisi sınıfı (actions / inline) doğrudan tablo hücresine verilmişti; hücre esneyip satırın dışına taşıyordu. 26 hücrede düğmeler hücre içindeki bir kutuya alındı. Personel girişlerinde Durum artık her satırda aynı rozet; aktif / pasif yapma düğmesi işlemlere taşındı ("Pasif yap" / "Aktif yap"). Ödeme ayarlarında Aktif / Pasif de rozet. 153 sayfa 1366, 1920 ve 390 genişlikte tarandı (üst üste binen ya da hücreden taşan öğe, yatay taşma, kesik düğme yazısı): önce 6 ekranda sorun, sonra 0. Yalnız Chromium'la denendi; Edge aynı motoru kullanır (doğrulanmadı).

## Bir şey sor (müşteri isteği, 2026-12-22)

Her sayfada sağ altta "Bir şey sor" sohbet baloncuğu (önce ana sayfada kutuydu, 2026-12-22 baloncuğa taşındı). **Çalışıyor**, yapay zeka gerekmez. Yapay zeka katmanı **Taslak**: sahte anahtarla denendi, gerçek anahtarla denenmedi; hiçbir cevap ona dayanmaz. Ayrıntı: lib/sor/README.md.

**2026-12-29 (kullanıcı: "yapay zeka bağlayamayacağız … çok fazla soru cevaplayabilsin", üç yol için "Evet, üçünü de yap"):**

| Parça | Durum | Not |
|---|---|---|
| İsimle sorma (cari, ürün, personel, il / ilçe, kasa / banka, depo, proje, servis no) | Çalışıyor | 42 konu: borç, vade, ekstre, ödeme, telefon, adres, servis, bakım, cihaz, fatura, stok, fiyat, alış, raf, personel programı, izin, maaş... İsim her soruda veritabanından okunur, yeni cari hemen sorulabilir. Aynı isimde seçtirir. 20.000 cariyle denendi. |
| Nasıl yapılır | Çalışıyor | 222 iş; adımlar kılavuzdan okunur, sayfa ve kılavuz bağlantısı çıkar. Kılavuzdaki eski ekran adları 29 Aralık ekranlarına göre düzeltildi; para anlatan bölümler teknisyende görünmez. |
| Rapor soruları | Çalışıyor | 28 konu 82 oldu. "Tahsilat" cevabı artık ana sayfadaki kutuyla aynı (cari, çek ve proje tahsilatı da sayılır); hasılat, gider ve satış cevapları KDV hariç / dahil olduğunu yazar. |
| Yetki | Çalışıyor | Yetki isim aranmadan önce bakılır. Teknisyen yalnız kendi açık servislerinin müşterilerini sorabilir, tutar görmez; göremeyeceği müşteri "bulamadım" cevabını alır. |

Uzun, sohbet diliyle yazılan soruda anlamı değiştirmeyen sözcükler atılıp yeniden denenir. Kodu görmeden yazılmış 130 soruluk listenin ilk koşusu: 78 doğru, 23 bir dokunuşta öneri, 25 cevapsız, 4 yanlış (yanlışlar sonra düzeltildi). Müşteri imzası ekranı olmadığı için imza sorusu cevaplanmaz.

Karşılaştırma, tahmin ve geçmiş bir günün kasa / stok bakiyesi cevaplanmaz, öneri gösterilir. Baloncuğa (seçim listesi, borç cevabı, adımlar, teknisyen) bulut demoda telefon ve masaüstü genişliğinde bakıldı. Orada çıkan iki hata düzeltildi: "bulamadım" cümlesi adı kesmeli ekiyle yazıyordu; bize borcu olmayan (A) caride "Vadesi geçmiş" satırı çıkıyordu.

## Görevlerim (18)

**Müşteri revizesi 2026-12-22:** Görev ve hatırlatmalar takvimin parçası. Menüdeki ayrı "Görevler ve hatırlatmalar" girişi kaldırıldı; Takvim'de güne tıklayıp "Bu güne ekle" ile Hatırlatma ya da Görev eklenir (yönetici görevi başkasına da verebilir). Kayıtlar silinmedi, takvimde görünür; görev sayacı artık Takvim'in yanında. Görev detay sayfası (/gorevler/…) ve liste adresi çalışmaya devam eder, menüde yok.

| Parça | Durum | Not |
|---|---|---|
| Sekmeler, kişi seçimi, arama, gelişmiş filtre | Çalışıyor | Yapılacaklar görünümü Gecikenler / Bugün / Yaklaşanlar bölümleriyle. |
| Yeni görev (müşteri arayarak veya müşterisiz) | Çalışıyor | |
| Görüşmeyi kaydet, ertele (Yarın, 2 gün, 1 hafta, +1 gün), bitir, sil, yeniden aç | Çalışıyor | Silme yumuşak (Silinen sekmesi). Erteleme saati şimdiki saatten hesaplanır (çıkarım). |
| Görev detayı, düzenleme, görüşme geçmişi | Çalışıyor | |
| Excel | Çalışıyor | .xlsx |
| Bakım görevinin sonucu bakım kaydına | Çalışıyor | Eşleme çıkarım: Olumlu → Alacak, Olumsuz → İstemiyor, Meşgul/Düşünecek → Düşünecek; "Görüşüldü" işlenmez. |
| Menüde görev sayacı | Çalışıyor | Takvim'in yanında; bugün ve geciken açık görevler (Türkiye saatine göre). |

## Periyodik bakım (04)

| Parça | Durum | Not |
|---|---|---|
| Kutular, detaylı arama, iki liste, satırda tarih değiştirme, WhatsApp bakım mesajı | Çalışıyor | Yalnız kendi müşterilerimiz. |
| Bakım ekle (aynı adresteki açık hatırlatmanın yerine geçer) | Çalışıyor | Sayfada ve müşteri kartında. |
| Görüşme notu + "Tekrar ara" görevi, iş emrine dönüştür, tarihi değiştir, kapat | Çalışıyor | Müşteri kartında. Dönüşen iş Merkez'e düşer. |
| Listeye SMS | Çalışıyor | Etkin SMS sağlayıcısıyla gider (bkz. SMS ve santral bağlantıları); numara başına bir SMS, gidenlerde "SMS: tarih" görünür. |
| Excel | Çalışıyor | .xlsx |

## Ürünler ve hizmetler (10)

| Parça | Durum | Not |
|---|---|---|
| Ürün listesi, arama, sağ panelde kart (bilgiler, resim, depolardaki miktar, hareketler) | Çalışıyor | |
| Yeni ürün, kod/barkod tekrar kontrolü, barkod üret (EAN-13, 200 önekli) | Çalışıyor | Barkod öneki çıkarım. |
| Dolar alış fiyatı → TL alış fiyatı, kur değişince yeniden hesap | Çalışıyor | |
| Ürün silme | Çalışıyor | Stoğu olan silinemez; kullanılmışsa yumuşak silinir ve kod/barkod boşaltılır. |
| Kategori, marka, birim, hizmet | Çalışıyor | Ayrı yeni/düzenle sayfaları yerine aynı sayfada satır içi düzenleme. Kullanılmış hizmet pasife alınır. |
| Dolar kuru: elle giriş | Çalışıyor | |
| Dolar kuru: TCMB'den çek | Taslak | Düğme TCMB'nin günlük kur dosyasını okur; bu ortamda erişilemediği için denenemedi. Otomatik günlük çekme yok. |

## Stok ve depolar (11)

| Parça | Durum | Not |
|---|---|---|
| Stok listesi, sahip özeti, depo kartları, filtre, satırda düzeltme ve silme | Çalışıyor | Teknisyen yalnız kendi aracını salt okunur görür. |
| Stok girişi, çıkışı, depolar arası transfer (firma veya partner malı) | Çalışıyor | Aynı depoya transfer engelli. |
| Stok hareketleri listesi, elle yapılan hareketi silme | Çalışıyor | Menüdeki adı 2026-12-21'de "Hareketler"den "Stok hareketleri" oldu. Transferin iki ayağı birlikte silinir. |
| Ana sayfa iş kutuları | Çalışıyor | 2026-12-22 (müşteri isteği: "günlükte günlüğü, haftalıkta haftalığı göreyim"): bütün iş kutuları seçili döneme bağlı. **Bekleyen işler** = seçili dönemde açılmış ve henüz bitmemiş işler; **Acil işler** = seçili dönemde açılmış, acil işaretli, bitmemiş işler (alttaki eski notlar geçersiz). Alacak, borç ve çek kutuları yalnız vadesi seçili dönemin içinde olanları sayar (2026-12-22, ikinci istek: "bugün desem de haftalık desem de aynı yazıyor"); vadesi bugünden önce geçmiş açık kalemlerin toplamı kutu başlığında "vadesi geçmiş" diye ayrı yazar. 2026-12-21 sadeleşti: **Bekleyen işler** bütün açık işler (Merkez, Atanan, Ertelenen), tarihe bakılmaz; açılan iş hemen buraya düşer, altında dönemde açılan iş sayısı yazar. **Yapılacak servis** planı dönemde olan açık işler, **Acil işler** acil işaretli açık işler, **Tamamlanan işler** dönemde biten işler (Yapıldı ve Tamamlanan). "İş adedi · açılan" kutusu kalktı. Liste seçilmemişken alttaki kart bekleyen işleri (son açılan üstte) gösterir. "Tümü" bağlantıları `/is-emirleri/bekleyen` ve `/is-emirleri/biten` sayfalarına gider (sekme çubuğunda görünmezler; Excel bu listelerle alınır). |
| İşlerde personel süzgeci | Çalışıyor | 2026-12-21: İş emirleri listelerinde "Atanan" yerine "Personel" süzgeci: işte teknisyen ya da satıcı olarak yer alan kişi, ya da "Atanmamış (merkez)"; ayrılmış personel "(ayrıldı)" diye listede kalır. Excel aynı süzgeçle. Eski `atanan` adresleri çalışmaya devam eder. Ana sayfada da Personel seçimi var; yalnız iş kutularını ve iş listesini süzer. |
| Ana sayfada iki tarih arası | Çalışıyor | 2026-12-22: yıl listesi veriden gelir (`dashYears`): gelecek yıl her zaman, ileri yıllarda iş planı, ödeme, çek vadesi ya da fatura kaydı varsa o yıllar da; geriye son 5 yıl ve en eski kaydın yılı. Tarih aralığı, Yıllık'ın yanındaki yıl seçimi (`yil` parametresi) ve personel seçimi dönem sekmeleriyle tek satırda; yıl ve personel seçilince sayfa kendiliğinden yenilenir. 2026-12-21: Başlangıç / Bitiş; iki tarih verilince bütün kutular (alacak, borç, çek, tahsilat, iş kutuları) o aralığa göre hesaplanır (`dashPeriod` "aralik"). Ters ya da geçersiz tarihte seçili döneme döner; en çok 5 yıl. Kutulara tıklayınca aralık korunur, Temizle ile kalkar. |
| Personel iş yükü raporu | Çalışıyor | Personel > İş yükü raporu (`/personel/is-yuku`, `lib/workload.ts`, `workorders.viewAll`, 2026-12-21): her teknisyenin bugün ve bu hafta planlı işi, bugün biten, açık, geciken ve seçilen tarih aralığında biten işi, günlük ortalama; atanmamış işler ayrı satır. Sayılara tıklayınca o personelin iş listesi açılır. Excel (`workorders.export`). İş yükü işi yapan teknisyene göre sayılır, satıcıya göre değil. |
| Çek / senet raporu | Çalışıyor | Muhasebe > Raporlar > Çek / senet raporu ve Çek / senet sekmelerinde (`/finans/cek-senet/rapor`, `lib/chequeReport.ts`, 2026-12-21). Önceden ayrı rapor yoktu (evrak listesi, vade takvimi vardı). Süzgeç: evrak türü, vade ve düzenleme tarihi aralığı, teminat, cari / evrak. Portföy, bankadaki, vadesi geçmiş alınacak, ödenecek toplamları; durumlara göre adet / tutar; açık evrakın vade dağılımı (geçmiş, 7, 30, 90 gün, sonrası); cari bazında alınacak / ödenecek, vadesi geçmiş ve en yakın vade. Excel. |
| Stok kartında garanti | Çalışıyor | 2026-12-22 (son hali): stoktan ürüne tıklayınca açılan stok kartının üstünde "Garantili ürün" kutusu; işaretlenince garanti süresi (sayı + Yıl / Ay, zorunlu, en çok 20 yıl) girilir ve kutunun kendi Kaydet düğmesiyle kaydedilir (`saveProductWarranty`, `Product.warrantyMonths`). Yeni stok kartında da formun başında. Tarih girilmez; listede "garantili 2 yıl". Garanti başka ekrana yayılmaz: satışta cihaza bağlama yok; cihaz ve iş emrindeki garanti gösterimi `FEATURES.cihazGaranti = false` ile kapalı (iş emrinde garanti kapsamında, kalem garantisi, "Garantide" rozetleri, servis formu garanti satırı, cihaz kartı garanti alanları, cihaz takibindeki garanti sekmesi). Kayıtlı değerler yerinde, formlar silmez. Wolvox stok kartında karşılığı yok (Wolvox garantiyi seri no başına tutar, doğrulanmadı). |
| Depo hareketleri (Wolvox depo hareket raporu) | Çalışıyor | Stok > Depo hareketleri (`/stok/depo-hareketleri`, `lib/depoReport.ts`, 2026-12-21): depo seçilir; tarih aralığı, yön (giren / çıkan), işlem türü ve ürün süzgeci. Üstte ürün bazında özet (başlangıç tarihi verilince devir, giren, çıkan, kalan); altta hareketler, giren ve çıkan ayrı sütunda, belge sütununda fatura, iş emri, satış, üretim, sayım, proje aktarımı, irsaliye ya da "Elle". Kapatılmış depolar da seçilebilir. Excel'e aktar (`stock.export`). Yetki Stok hareketleriyle aynı (`stock.viewAll`, `stock.manage`). İşlem ya da yön süzülünce devir ve kalan gösterilmez. |
| Stok kartı düzeni | Çalışıyor | 2026-12-21: ürün seçiliyken liste solda dar (kod, ad, bakiye) ve kaydırınca yanında kalır; kart sağda. "Depolardaki miktar" tablo oldu (depo, miktar, min / max); kapatılmış depoda 0 kalan kayıt gösterilmez. 1100 pikselin altında liste üstte. |
| Depolar: ekle, adını değiştir, sil | Çalışıyor | Yeni depo şube deposu olarak açılır; araç ve partner depoları burada silinmez. |
| Toplu stok (tablo) ve dosyadan yükleme (giriş veya sayım), örnek dosya | Çalışıyor | Excel (.xlsx) ya da CSV. Eşleşmeyen satır için yeni kart açma seçeneği var. |
| Partner malı stoğu, emanet kapatma | Çalışıyor | Emanet kaydında tarih, depo ve (iş emrinden geldiyse) kalem tutulur. |
| Eksi stok giderme (giriş, başka depodan, emanet, sıfırla) | Çalışıyor | Açıklama zorunlu. |
| İş emrinde partner malı kullanılınca otomatik emanet | Çalışıyor | Partner işinde önce araçtaki partner malı kullanılır, kalanı araçtaki firma malından düşer. Partnerde "otomatik stok transferi" açıksa eksik kadar mal partner deposundan ana depoya transfer edilir; yine kalan olursa açık emanet (partner firmaya borçlu) açılır. Kalem değişince ya da silinince hareketler ve açık emanet yeniden hesaplanır; kapatılmış emanete dokunulmaz. |
| Excel | Çalışıyor | .xlsx |

- **Stok ve depolar (müşteri isteği, 2026-12-15):** Ürün kartında tür (ticari mal, hammadde, yarı mamul, mamul, yedek parça, sarf, demirbaş), açıklama, model, ikinci birim ve katsayısı (ör. kutu = 12 adet; girişte ikinci birimle yazılınca adede çevrilir), seri ya da lot takibi, min / max stok. Fiyat değişikliği kimin değiştirdiğiyle kaydedilir. Kategori bir alt grup alır (iki kademe). Hizmet kartında kod ve birim.
- Depoda amaç (merkez, şube, araç, yedek parça, hurda, emanet …), araç plakası; ürünün depodaki yeri (koridor-raf-göz) ve o depo için min / max.
- Seri / lot: seri izlenen üründe giriş, çıkış ve transferde numara zorunlu, adetle sayısı tutmalı; stokta olmayan seri çıkamaz, var olan seri tekrar girilemez. Lotta numara ve son kullanma tarihi. `/stok/seri`: numara arama, nerede olduğu, hareket geçmişi.
- Fire / hurda: çıkışta sebep (fire, hurda, kayıp, numune …). `/stok/raporlar?r=fire` dönem fire / hurda tutarı (elle çıkış + üretim firesi).
- Ayrılan stok: `/stok/rezervasyon` müşteriye ya da projeye depo bazında ayırma, son geçerlilik tarihi, Kullanıldı / İptal; proje sayfasında "Projeye stok ayır". Stok listesinde Ayrılan ve Kullanılabilir sütunları; kullanılabilir eksiye düşerse uyarı verir ama ayırmayı engellemez.
- Sayım fişi: `/stok/sayim` depo (ve isteğe bağlı kategori) için fiş açar, sistem miktarı canlı görünür, raf sırasıyla dizilir, farklı / sayılmamış süzgeci, fazla / eksik tutarı, Excel. "Sayımı uygula" farkı düzeltme hareketi olarak yazar (fazla için ortalama maliyet).
- Raporlar: kritik stok (min altı, önerilen sipariş; depo bazında da), hareketsiz stok (gün ve depo seçilir, ortalama maliyetle değer), fire / hurda. `/stok/fiyat-gecmisi`: ürünün alış ve satış fiyatları (fatura, satış, elle giriş) ve kart fiyatı değişiklikleri.
- Elle yapılan hareketi silme seriyi geri alır; seriye sonradan çıkış olmuşsa giriş silinmez.
- Doğrulanmadı / eksik: seri ve lot numarası yalnız elle stok işleminde seçiliyor; satış, fatura ve iş emri henüz seri seçtirmiyor (Satış ve Servis bölümünde). Sayımda seri / lot izlenen ürünün farkı uygulanmaz, ürün kartından numarasıyla girilir. Transfer fişi numarası İrsaliye bölümünde.

## Finans (13)
- Yapıldı: Özet; Kasalar (dönem: günlük/haftalık/aylık/tarih aralığı/tümü, kasa transferi); kasa detayı (merkeze teslim, dönem özeti, Nakit/Kart/Havale süzgeci, sıralanabilir hareketler, kasa kapatma ve geri alma); banka hareketleri; Günlük kasa + Excel; Alacaklar (müşteri ve iş bazında, ödeme sözü, tahsil et, WhatsApp hatırlatma); Hakedişler (ay, durum, personel; toplu ve tekil ödeme, kendi kasasından mahsup, düzelt, sil, geri al; teknisyen ve satıcı yalnız kendi kaydını görür) + Excel; Partner özeti (cari hareketler, ödeşme, yazdırma sayfası, Excel, e-posta taslağı); Gelir / Gider (ay, kalem ekle/düzenle/sil, ödendi/tahsil edildi kasaya işleyerek veya yalnız işaretle, geri al, tekrarlanan kalemleri bu aya aktar); Kâr / Zarar + Excel; Teknisyen performansı.
- Yapıldı: iş emri ve satış satırında eklendiği andaki alış fiyatı (unitCost) saklanıyor; kâr hesabı bunu kullanıyor.
- Online tahsilat (Ödeal ÖdeLink, PayTR iFrame, iyzico Checkout Form): Alacaklar ve iş emri ekranından ödeme linki (birden çok sağlayıcı açıksa seçilir, yoksa varsayılan); link ekranında kopyala, SMS ile gönder, WhatsApp, durumu sorgula, iptal; "Online ödeme linkleri" listesi (bekleyenler ve son 7 günde ödenenler). Müşteri `/odeme/<link>` sayfasında tutarı görür, "Kartla öde" ile sağlayıcının 3D Secure sayfasına gider; kart bilgisi sunucumuza hiç gelmez. Ödeme yalnız sağlayıcıdan doğrulanınca (PayTR imzalı bildirim, iyzico ve Ödeal sorgusu; Ödeal webhook imzası) işlenir, tutar ve para birimi kendi kaydımızla karşılaştırılır, aynı ödeme ikinci kez işlenmez; alacaklara eskiden yeniye dağıtılır, seçilen banka hesabına yazılır, fazla ödeme linkte not olarak görünür. İade ya da iptal uygulamadan yapılmaz (sağlayıcı panelinden). Varsayılan test modu.
- Hakediş toplu ödeme yalnız ekranda listelenen bekleyen hakedişleri öder; bu arada liste değiştiyse ödeme durur.
- Döviz kuru (USD) TCMB'den her gün 10:00 ve 16:00'da kendiliğinden alınır (bkz. Zamanlanmış görevler).
- Taslak: hakedişleri Excel'den yükleme, alacaklarda toplu seçim.
- **Cari (müşteri isteği, 2026-12-15):** Cari listesinde sekmeler: Bakiyeler (tür: müşteri / tedarikçi / partner / personel, borçlu / alacaklı süzgeci, Excel ve PDF), Vade takibi (açık kalemler, vadesi geçenler, Excel), Yaşlandırma (alacak ve borç; vadesi gelmemiş, 0-30, 31-60, 61-90, 91-180, 180+ gün; Excel), Mutabakatlar, Virman (iki cari arasında aktarım; iki satır birlikte silinir). Cari ekstresi: tarih aralığı, açık / kapalı süzgeci (kapanış eskiden yeniye eşleştirilerek hesaplanır, saklanmaz), her satırda durum, Excel ve PDF, tahsilat / tediyede makbuz PDF'i (tutar yazıyla), dövizli hareket (para birimi, döviz tutarı, kur; kur boşsa günün kuru), geçmiş tarihli hareket (kasa hareketi de o tarihe yazılır). Ekstre paylaşımı: 14 gün geçerli giriş gerektirmeyen bağlantı (`/ekstre/<anahtar>`), WhatsApp (wa.me, gönderme kullanıcıda) ve e-posta taslağı (mailto). Mutabakat: tarih itibarıyla bakiye, mektup PDF'i, bağlantı ile müşteri `/mutabakat/<anahtar>` sayfasından "Mutabıkız / Mutabık değiliz" yanıtlar (ad zorunlu, itirazda açıklama zorunlu, yanıttan sonra kilitlenir), ya da elden alınan yanıt elle girilir. Dövizli cari: cari para birimi; bakiye döviz karşılığı ve kur farkı dekontu.
- Müşteri kartında: cari türü personel işareti, vade günü, iskonto oranı, cari para birimi; yetkili kişiler (ad, görev, telefon, e-posta); dosya ekleri (resim, PDF, Word, Excel).
- Döviz kurları: USD'nin yanında EUR, GBP, CHF de TCMB'den alınıyor; elle kur girilebiliyor.
- Pasif / eksik: WhatsApp ve e-posta otomatik gönderilmiyor (WhatsApp API ve SMTP yok). Vade ve iskontonun fatura ve teklife kendiliğinden gelmesi fatura ve satış bölümünde yapılacak.
- **Banka ve kasa (müşteri isteği, 2026-12-15):** Banka hesabında tür (vadesiz, vadeli, KMH, kredi, kredi kartı, POS), banka adı, ana hesap / alt hesap, limit, faiz, açılış-kapanış tarihi. Kasalar sayfasında banka varlığı para birimine göre ayrı, TL karşılığıyla; resmi / gayri resmi süzgeci; kapalı hesap gizlenir.
- Banka fişi (gelen/giden havale-EFT, masraf, komisyon, faiz gelir/gider) ve kasa fişi (nakit giriş/çıkış, gider): belge no, işlem tarihi (kayıt zamanı ayrı tutulur), cari seçilirse cariye tahsilat / ödeme yazar, havale masrafı ayrı satır, döviz hesapta kur. Fiş "Geri al" ile ters kayıtla kapanır; fişe makbuz / tediye fişi PDF'i (`/makbuz-pdf/<id>?kasa=1`). Banka ve kasa hareketleri Excel ve PDF ekstre olarak iner.
- Aktarım: kasa↔banka↔banka; para birimleri farklıysa hedef tutar istenir, döviz alış / satış olarak kur hesaplanır.
- Krediler (`/finans/krediler`): kredi kullanımı (anapara, faiz, BSMV, masraf, taksit sayısı, ilk vade), eşit taksit planı, taksit ödeme (kasa ya da bankadan, anapara ve faiz ayrı satır), ödemeyi geri alma, ödenmemiş taksiti düzeltme, hiç ödeme yoksa kredi silme; açık / kapanan rapor ve Excel.
- POS: cihazda peşin komisyon ve valör günü, taksit sayısına göre oran tablosu. POS raporu (`/finans/pos`) kart çekimlerinden komisyon, net, valör tarihi ve blokede tutarı hesaplar; "komisyonu işle" farkı bankadan POS komisyonu gideri olarak düşer. Ödemelerde taksit alanı var (varsayılan 1).
- Banka masrafları raporu (`/finans/banka-masraf`): masraf, komisyon, POS komisyonu, kredi faizi, faiz gelir/gider; Excel.
- Ekstre aktarımı: CSV dosyası ya da yapıştırılan satırlar (tarih;açıklama;tutar), aynı gün + aynı tutar + aynı açıklama tekrar eklenmez, başlık satırı atlanır.
- Ayarlar → Ödeme: kasalar (şube, resmi / gayri resmi, ana kasa, aktif), masraf merkezleri. Banka / kasa fişi ve gelir-gider kaleminde masraf merkezi, proje, şube, personel seçilir; gelir-giderde masraf merkezi süzgeci (`?mm=`), ödemede kasa hareketine de geçer.
- **Kredi kartı ve POS (müşteri isteği, 2026-12-15):** Şirket kredi kartı bir banka hesabı türüdür (kesim günü, son ödeme günü, kartı kullanan personel, yalnız son 4 hane; kart numarası saklanmaz). `/finans/kredi-kartlari`: kart borcu, kullanılabilir limit, son ekstre ve son ödeme, gelecek ay taksitleri, kart × kategori harcama raporu. Kart sayfası ay ay ekstre gösterir; harcama (taksitli olursa aylara bölünür, istenirse gider kaydı da açılır), iade, faiz / masraf, banka ya da kasadan borç ödeme, CSV ekstre aktarımı, Excel / PDF ekstre, her satırda "Geri al". Kart hesabı kasa / banka listelerine, belgelere, ödeme kaynağına ve POS'a girmez. Ana sayfada yaklaşan son ödemeler; son ödeme 3 gün kala bildirim (zamanlanmış görev).
- Taksit seçimi: iş emri, satış, alacaklar, saha, kiralama ve mağaza kasasında kartla tahsilatta taksit sayısı seçilir; POS raporu komisyonu taksite göre hesaplar. Cari sayfasında "Kredi kartı" kaynağı ile POS'tan cari tahsilat (taksitli, istenirse ilgili fatura seçilir).
- Tahsilat iadesi: iş emri, satış ve cari POS tahsilatında kısmi ya da tam "İade" (sebep zorunlu, kalan iade edilebilir tutar denetlenir); kasa / bankadan çıkış, caride "Tahsilat iadesi" satırı, POS raporunda eksi satır. İadesi olan tahsilat geri alınamaz.
- Pasif: banka API'si ile otomatik ekstre çekme yok (yalnız CSV / yapıştırma). Sanal POS sağlayıcısında iade otomatik yapılmaz; "Sağlayıcıda iade edildi" işareti not düşer.
- Çıkarım: partner cari bakiye formülü (bizim tahsilat − firma hakedişi ± ödeşme), "tekrar gelen" için iş bitişinden sonraki 30 gün, kâr hesabında iptal/yapılmadı işaretli kalemlerin düşülmesi, Gelir / Gider'de projelerden kâr, o ay tarihli proje kalemlerinin geliri eksi gideridir (iptal edilen projeler hariç).

## Ayarlar (16) ve Partner firmalar (14)
- Yapıldı: Ayarlar giriş sayfası; Genel ayarlar (firma adı, logo yükle/kaldır, çoklu telefon ve e-posta, yapılandırılmış adres, teklif bilgileri, giriş güvenliği anahtarları, banka hesapları listesi); Şubeler (liste, yeni, düzenle, sil; ana şube ve kullanıcısı olan şube silinmez); Kullanıcılar (yeni, düzenle, şifre değiştir, aktif/pasif, sil, bu kullanıcı olarak giriş; teknisyen yetkili rolde kasa ve araç deposu kendiliğinden açılır; kayıtları olan kullanıcı silinmek yerine pasif yapılır; kendi hesabı ve son süperadmin korunur); Roller (yeni rol, başka rolden kopyala, gruplu yetki listesi, bu rolü kopyala, sistemin ilk ayarına dön, sil, yetki tablosu); Menü düzeni (sıra, görünen ad, favoriler en üstte, gizle, varsayılana dön; sol menüye uygulanıyor); Banka ve POS (banka ekle/düzenle/sil, varsayılan hesap para birimi başına tek, POS ekle/düzenle/sil); Entegrasyonlar (SMS x5, e-Fatura / e-Arşiv (BirFatura, EDM), Ödeal e-Fatura, Ödeal / PayTR / iyzico tahsilat, SMTP, Google Haritalar; aktif/pasif, test modu, tek aktif SMS, varsayılan ödeme sağlayıcısı); İşlem geçmişi (kim, işlem, kayıt türü, tarih, arama süzgeçleri; 100'lük sayfalar; satır açılınca IP, cihaz, sayfa, Önce/Sonra; kaydın tüm geçmişi); Partner firmalar (liste, yeni, satır içi düzenle + otomatik stok transferi, sil; kayıtta kasa ve depo kendiliğinden açılır; kullanımdaki partner silinmez).
- Gizli alanlar: kaydedildikten sonra sayfaya hiç yazılmaz ("Kayıtlı · değiştirmek için yazın"), boş bırakılırsa eski değer kalır, işlem geçmişine yalnız "kayıtlı" olarak düşer. Değerler veritabanında şifreli durur (AES-256-GCM; anahtar `.env`'deki `DATA_KEY`, yoksa `AUTH_SECRET`). Eski düz kayıtlar `db:seed` çalışınca şifrelenir. Santral API anahtarı ve doğrulama uygulaması gizli anahtarları da şifreli.
- Taslak: e-posta (SMTP) dış servise bağlanmıyor; SMS sağlayıcıları, online tahsilat (Ödeal, PayTR, iyzico; ayar sayfasında "Bağlantıyı dene" ve son ödeme denemeleri) ve Google Haritalar gerçek istek gönderir; Toplu veri silme yalnız açıklama ve kayıt sayısı gösteriyor, uygulamadan geri yükleme yok (geri dönüşü olmayan işlemler bilerek eklenmedi); menüde simge seçimi ve alt menü taşıma yok; üst çubuktaki menü düğmesi masaüstünde sol menüyü gizler/gösterir (telefonda değişiklik yok); alt bilgide Kılavuz ile Genel ayarlardan girilen Destek ve yazılımcı bağlantıları görünür; Kılavuz sayfası boş; Partner rolündeki kullanıcının partner ekranı yok.
- Yedekleme: 2026-12-21'de yeniden yazıldı, aşağıdaki "Yedekleme yeniden (2026-12-21)" bölümü.
- Güvenlik: her sayfada güvenlik başlıkları (CSP: yalnız kendi sitemiz, PayTR çerçevesi ve ödeme sağlayıcılarına form; başka sitenin sayfayı çerçeveye almasına izin yok; HTTPS'te HSTS); harita kütüphanesi dış CDN yerine kendi sunucumuzdan; yüklenen dosyanın içeriği türüyle karşılaştırılır (png/jpg/webp/heic/pdf), dosyalar `nosniff` ve kısıtlı CSP ile sunulur; şifre değişince (kendi ya da yönetici) o kullanıcının diğer cihazlardaki oturumları kapanır; tüm sunucu işlemleri yetki kontrolünden geçer (barkod üretme eksiği giderildi).
- Kendi sunucuya kurulum: `sunucu/kur.sh` temiz Ubuntu 22.04/24.04'e tek komutla kurar (Node.js 22, PostgreSQL yalnız içeriden, nginx + Let's Encrypt, ufw, fail2ban, otomatik güvenlik güncellemeleri, systemd hizmeti, PDF tarayıcısı, gece uygulama yedeği + pg_dump kopyası, pgAdmin için SSH tüneli ya da tek IP izni; pgAdmin kullanıcısını ve sorgu ekranının kullanıcısını uygulama açar, veritabanı kullanıcısı bu yüzden CREATEROLE); `sunucu/guncelle.sh` güncelleme. Ubuntu 24.04 kapsayıcısında denendi (systemd, SSL ve güvenlik duvarı adımları hariç): derleme, 46 veritabanı adımı, ilk yönetici, nginx üzerinden giriş, 243 sayfa ve uygulama yedeği. 2026-12-23 güvenlik: PostgreSQL her zaman 16 (22.04'te resmi PostgreSQL deposundan; 16'dan eskisi bulunursa kurulum durur); `.env` kaybolursa `/etc/sonka/env.kopya`'dan geri gelir, yeni DATA_KEY üretilmez; kopyadaki anahtar farklıysa eski kopya tarihli adla saklanır; kopyada ilk yönetici şifresi tutulmaz.
- Canlıya yükleme: `npm run paket` cPanel (Passenger) için hazır klasör ve zip üretir (Next.js standalone, Linux veritabanı motorları, `app.js` başlangıç dosyası, kökte node_modules yok). Sunucuda `npm run kurulum` veritabanı adımlarını (`prisma/sql`) uygular ve ilk yöneticiyi açar; üretim ortamında örnek şifreyle yönetici açılmaz, sonraki kurulumlarda varsayılan hesap geri gelmez. Boş veritabanına kurulup tüm roller sayfa sayfa denendi.
- İl → İlçe → Mahalle zincirli listeler: 81 il, 973 ilçe, 73 bin mahalle (`data/adres/`, MIT lisanslı turkey-neighbourhoods 4.0.3 verisi); ilçe il seçilmeden, mahalle ilçe seçilmeden kapalı; listede olmayan mahalle yazılabilir.
- Çıkarım: kullanıcı silmede "kaydı var" kontrolü, veritabanının ilişki engeline göre yapılıyor; teknisyen kasası ve deposu rol "Saha personeli" yetkisi taşıyorsa açılıyor; özel rol kodu addan üretiliyor.

## Saha ekranı, internetsiz (03)

- **Yapıldı:** `/saha` sayfası. İş listesi telefona (localStorage) kaydedilir; internet yokken de açılır, işler kapatılır. Kapatılan iş fotoğraflarıyla birlikte telefonda (IndexedDB) sıraya girer, internet gelince, sayfa açılınca ve 30 saniyede bir sırayla gönderilir. "Sırada", "Gönderilemedi" + sebep, "Tekrar dene", "Telefondan sil" gösterilir. Kartta Ara, Yol tarifi, İŞİ BİTİR; kapatma formunda nakit, kalan ödeme şekli, fotoğraf türü ve dosyası, not, konum kaydı var.
- İş kapatma kuralları iş emirleri ekranıyla aynı yerden çalışır (`lib/finishWork.ts`): nakit ≤ alınacak tutar, en az 1 en çok 4 fotoğraf, kalan için ödeme şekli (partner işinde açık), teknisyen kasasına nakit, konum, nakil işinde cihaz ve hatırlatma taşıma.
- `GET /api/saha/liste` (teknisyenin atanmış ve ertelenmiş işleri) ve `POST /api/saha/bitir`. Aynı iş ikinci kez gönderilirse (internet kopup tekrar denendiğinde) hata vermez, "zaten bitti" döner.
- `public/sw.js` (servis çalışanı): saha sayfası önce ağdan, yoksa telefondaki kopyadan; Next.js dosyaları önbellekten. `manifest.webmanifest`, `offline.html`, düz renkli yer tutucu simgeler.
- **Taslak / eksik:** Simgeler gerçek logo değil. Bu ekranda ürün ekleme yok (belgedeki gibi). Oturum süresi dolmuşsa sıradaki işler "Oturum kapanmış" uyarısıyla bekler, yeniden giriş gerekir. Ekran gerçek telefonda denenmedi; API ve sayfa sunucuda denendi.
- **Tahmin:** Sıranın otomatik gönderim aralığı (30 sn), sunucu hatasında (5xx) bekleyip yeniden deneme, iş kuralı hatasında (422) "Gönderilemedi" olarak durdurma bizim kararımız.

## İnternetsiz işlemler (müşteri isteği, 2026-12-16)

İnternet çekmeyen yerde işlem yapılır, telefonda saklanır, internet gelince kendiliğinden kaydedilir. Ayrı bir ekran yok: internet yokken programın kendi sayfaları telefondaki son bilgilerle açılır. Bekleyen kayıtlar **Bekleyen işlemler** (`/cevrimdisi`) ekranında; üst çubukta "İnternet yok", "N bekliyor", "N gönderilemedi" düğmesi her sayfadan buraya götürür.

| İşlem | Durum | Not |
|---|---|---|
| Mağaza satışı (sepet, nakit/kart/havale, taksit, seri no, müşteriye cihaz ekleme) | Çalışıyor | Satış numarası ve stok düşümü gönderildiğinde yapılır. Stok yetmese de satış kaydedilir, depo eksiye düşer (mağaza satışıyla aynı kural). Perakende müşteriye borç bırakılamaz. |
| Cari tahsilat (kasa, banka, POS) | Çalışıyor | Tarih işlemin yapıldığı gün. |
| İş emri tahsilatı | Çalışıyor | Kullanıcıya tahsilata verilmiş işler telefona alınır; kalan borç sınırı sunucuda yeniden bakılır. |
| Yeni müşteri | Çalışıyor | Müşteri numarası gönderildiğinde verilir. Aynı telefon uyarısı telefondaki listeyle yapılır, sunucu da yeniden bakar. |
| Yeni iş emri | Çalışıyor | Kayıtlı adres ve cihaz seçilir; telefonda açılan müşteride ana adres kullanılır. Nakil işinin yeni adresi internetsiz eklenemez. Teknisyene bildirim gönderildiğinde gider. |
| Müşteri notu, görev, stok giriş/çıkış/transfer | Çalışıyor | |
| Telefonda açılan müşteriye satış, tahsilat, iş emri, not | Çalışıyor | Önce müşteri gönderilir, bağlı işlemler sonra; müşteri gönderilemezse bağlı olanlar "Bekliyor" kalır. |

- **Nasıl çalışır:** Okuma verisi (müşteriler, adresler, cihazlar, ürünler, fiyatlar, stok, kasa/banka/POS, teknisyenler) `GET /api/cevrimdisi/veri` ile telefona (IndexedDB) alınır; yalnız kullanıcının rolünün görebildiği kadar (müşteri görme yetkisi olmayana yalnız kendi işlerinin müşterileri). İnternet varken 10 dakikada bir, bağlantı gelince ve "Verileri güncelle" ile tazelenir.
- Kayıtlar telefonda sıraya girer ve `POST /api/cevrimdisi/gonder` ile ekrandaki formların kullandığı aynı sunucu işlemine gider (`lib/offline.ts`): yetki, stok, belge numarası, kayıt geçmişi oradaki gibi gönderim anında yapılır. Her kaydın telefonda üretilen bir kimliği var (`OfflineOp` tablosu); internet kopup aynı kayıt yeniden gönderilirse ikinci kez kaydedilmez. Aynı anda üç kez gönderme denemesinde tek kayıt açıldığı denendi.
- Satış, ödeme, kasa/banka ve stok hareketi, iş emri tahsilatı, cari tahsilat, yeni müşteri, iş emri, müşteri notu ve görev, gönderim anıyla değil işlemin telefonda yapıldığı anla yazılır (`lib/actionTime.ts`). İleri tarih kabul edilmez; 30 günden eski işlem gönderilmez.
- Telefona kaydedilen sayfa kabuğu girişten hemen sonra hazırlanır; ilk açılıştan sonra internetsiz açılır.
- Gönderilemeyen kayıt sebebiyle "Gönderilemedi" görünür; Düzelt (form dolu açılır, aynı kimlikle yeniden gönderilir), Tekrar dene, Sil.
- Çıkışta gönderilmemiş kayıt varsa uyarı verilir; çıkışta telefondaki veriler, sıra ve önbellek silinir. Başka kullanıcı olarak görüntülerken internetsiz işlem kapalı.
- Servis çalışanı (`public/sw.js`, önbellek `sonka-v5`): program sayfaları önce ağdan açılır; ağ yoksa aynı adreste telefondaki kabuk (`/cevrimdisi` kopyası) açılır ve adrese göre ekranı seçer.
- **İnternetsiz yapılamayanlar ve sebebi:** e-Fatura / e-Arşiv gönderimi, SMS, e-posta, online ödeme linki, TCMB kuru (dış servise bağlanır); raporlar, Excel, PDF ve yazdırma (sunucudaki güncel veriden üretilir); mevcut kaydı düzeltme ve silme (başkası aynı anda değiştirmiş olabilir, çakışma riski); toplu içe aktarma. Cihaz kiralama, santral ve partner firmalar kaldırılacağı için bu işe katılmadı.
- **Bilgisayarda gerçek Chrome ile internet kapatılarak denendi (2026-12-16):** bulunan üç hata düzeltildi: kaydettikten sonra formun temizlenmemesi (ikinci basışta tahsilat iki kez sıraya giriyordu; artık form temizlenir, çift dokunuş engellenir, sıradaki iş emri tahsilatı "Tahsilat sırada" görünür), eski saha ekranı ve `/cevrimdisi` sayfasının internetsiz yeniden yüklenince açılmaması (servis çalışanı sayfayı önbelleğe geç kopyalıyordu), satış ve stok hareketinin gönderim tarihiyle yazılması.
- **Denendi:** Yerel demoda yönetici ve teknisyen hesabıyla API: 7 işlem türü, telefonda açılan müşteriye iş emri/satış/tahsilat/not, aynı kaydın yeniden ve aynı anda gönderilmesi, hatalı kaydı düzeltip yeniden gönderme, yetkisiz işlemin reddi. **Doğrulanmadı:** gerçek telefonda interneti kapatıp deneme (bu ortamda tarayıcı yok).
- **Tahmin / bizim kararımız:** Veri tazeleme aralığı (10 dk), gönderim aralığı (30 sn), 10 dakikadan uzun yarıda kalan gönderimin kendiliğinden yeniden denenmemesi (çift kayıt riskine karşı), telefona en çok 30.000 müşteri alınması.

### Saha ekranı kaldırıldı, internetsiz çalışma normal ekranlarda (müşteri isteği, 2026-12-17)
- Ayrı Saha ekranı (`/saha`), menüdeki yeri ve `/api/saha/*` uçları kaldırıldı. Eski bağlantılar ve bildirimler ana sayfaya gider. Tahsilat bekleyenler kartı teknisyen ana sayfasına taşındı.
- İnternet yokken telefondaki son bilgilerle açılan ekranlar: ana sayfa (açık işler), iş emirleri listesi (kendi işleri; tümünü görme yetkisi olana tüm açık işler) ve iş emri detayı (Ara, Yol tarifi, İşe başladım, **İşi bitir**: fotoğraf, imza, nakit, kalan ödeme, konum), müşteriler listesi, müşteri kartı (not, tahsilat, iş emri, satış, görev), yeni müşteri, görevlerim ve görev tamamlama, stok (depo toplamları, araç deposu), satış, yeni iş emri. Üstte "Telefondaki veriler: saat" yazar.
- Raporlar, muhasebe, kasa/banka bakiyeleri, faturalar ve ayarlar internetsiz açılmaz: "Bu ekran internet ister" ve telefondaki verilerin saati gösterilir.
- İş bitirme fotoğraflarla birlikte telefonda sıraya girer, `POST /api/cevrimdisi/gonder` çok parçalı istekle gider; bitirme, imza ve nakit tahsilat zamanı telefonda bitirildiği andır. Aynı iş ikinci kez gelirse "zaten bitti" döner. Eski saha sırasında kalan kayıtlar ilk açılışta yeni sıraya taşınır.
- **Denendi:** demoda yönetici, teknisyen ve satış hesabıyla veri alma (görme yetkisine göre iş, müşteri, stok), teknisyenle fotoğraflı ve imzalı internetsiz iş bitirme ve ikinci gönderim, görev tamamlama, fotoğrafsız bitirmenin ve yetkisiz bitirmenin reddi. **Doğrulanmadı:** gerçek tarayıcıda interneti kapatıp sayfaların açılması (bu ortamda tarayıcı yok).

### Projede malzeme akışı sadeleşti (müşteri onayı, 2026-12-17)

- Müşteri önce tek adımlı çıkış + iade önerisine "tamam böyle yap", sonra "sahaya gönder de değil" dedi: projede yalnız Malzeme çıkışı ve İade var, proje deposu ekranda görünmez.
- Proje sayfasının üstünde "Malzeme çıkışı" düğmesi: depo (varsayılan merkez), ürün, miktar seçilir; mal o depodan düşer ve ortalama alış maliyetiyle hemen projenin gideri olur. Bu, eski "Kullanılan ürün" kalemidir (`PRODUCT_USE`), yalnız adı değişti.
- "İade": malzeme çıkışı satırındaki İade ile artan miktar seçilen depoya döner, kalemin miktarı ve maliyeti düşer; hepsi dönerse kalem silinir (`returnProjectItem`). Sevk irsaliyesine yazılmış miktarın altına inilmez. Seri / lot izlenen üründe iade yerine kalem silinir.
- Proje deposu arka planda kaldı (veri ve kod duruyor). Aktarım formu ("Projeye stok aktar") ekrandan kalktı. Projede mal bekliyorsa (eski aktarım, projeye bağlı alış faturası, projeye üretilen ürün) yalnız o zaman "Projede bekleyen malzeme" kartı çıkar: kullanılır, depoya iade edilir ya da hepsi kullanıldı sayılır.
- Projeye üretim (`lib/production.ts`): malzeme projede yeterince bekliyorsa oradan, yoksa reçete satırının / reçetenin deposundan, o da yoksa merkez depodan çıkar; mamul projenin deposuna girer ve satılınca ya da kullanılınca gider olur. Çift maliyet yok. Mevcut kayıtlara dokunulmadı.

### Teknisyen performansı raporu kalktı (müşteri isteği, 2026-12-17)
- Muhasebe menüsündeki "Teknisyen performansı" ve sayfası kalktı; eski adres Kâr / Zarar sayfasına gider. Yetki açıklaması ve kılavuz güncellendi. Raporun Excel / PDF çıktısı ve ana sayfada kutusu yoktu.
- "Raporlar" yetkisi duruyor, çünkü aynı yetki günlük kasa ve kâr / zarar için de kullanılıyor. Veri silinmedi (rapor yalnız iş emirlerinden hesaplanıyordu).
- **Denendi (tarayıcı):** menüde yok, eski adres Kâr / Zarar'a gidiyor, kılavuz açılıyor.

### İş emri önceliği yalnız Acil / Normal (müşteri onayı, 2026-12-17)
- Yeni ve düzenle formunun (internetsiz form dahil) en üstünde "Normal / Acil" seçimi var; Acil seçilince kırmızı olur. Öncelik listesi (Düşük / Normal / Yüksek / Acil) kalktı.
- Liste ve iş detayında tek tıkla "Acil yap" / "Acil değil" (yetki: iş emri düzenleme); değişiklik işlem geçmişine yazılır. Acil işler kırmızı "Acil" etiketiyle görünür; Merkez, Atanan, Ertelenen ve Geciken listelerinde acil işler en üstte.
- Liste süzgecinde öncelik: Normal / Acil. Ana sayfadaki "Acil işler" kutusu ve süzgeci aynen çalışıyor.
- Eski YUKSEK / DUSUK kayıtlar silinmedi, enum duruyor; ekranda, servis formunda, PDF ve Excel'de "Normal" görünür, formda Normal seçili kaydedilince eski değer korunur. Demoda böyle kayıt yok.
- Ek düzeltme: proje sayfasındaki üretim satırında "Satılan ürün olarak ekle" ürün kutusunu boş bırakıyordu (sayfa yenilenmeden geçişte form eski hâlini tutuyordu); artık ürün ve fiyat birlikte gelir.
- **Denendi (tarayıcı):** düzenleyip Acil kaydetme, detayda ve listede Acil yap / Acil değil, sıra, süzgeç, eski YUKSEK kaydın korunması, ana sayfa kutusu, işlem geçmişi, yeni iş emri formu, internetsiz yeni iş emri formu, proje sayfasında ürün ve fiyatın gelmesi; konsolda hata yok.

### Personelde departmanlar kalktı (müşteri isteği, 2026-12-17)
- Menüdeki "Departmanlar" ve sayfası kalktı (eski adres personel listesine gider). Personel kartındaki departman alanı, listedeki departman filtresi ve sütunu, izin ve personel maliyeti raporundaki (ekran ve Excel) departman bilgisi, yetki açıklaması ve kılavuzdaki geçiş kaldırıldı.
- Veri silinmedi: `Department` tablosu ve kartlardaki `departmentId` duruyor; kart kaydedilirken eski departman bilgisine dokunulmaz. Demoda departman kaydı yok.
- Departmana bağlı başka iş yoktu (izin onayı, hakediş, görev ataması departman kullanmıyor).
- **Denendi (tarayıcı):** personel listesi, yeni personel, izinler, rapor ve Excel, kılavuz, kart düzenleyip kaydetme; konsolda hata yok.

### Arama Türkçe harflerde büyük / küçük harf ayırmıyor (kullanıcı isteği, 2026-12-17)
- Sorun (bilgisayardaki demoda görüldü): "Şahin" bulunuyor ama "şahin", "DİŞ", "örnek" yazınca "Eşleşen müşteri yok". Sebep: demo veritabanı yerel ayarsız (`--no-locale`) kuruluyor; PostgreSQL'in büyük / küçük harf duyarsız araması (ILIKE) o zaman yalnız İngilizce harfleri eşliyor. Sunucuda veritabanı başka ayarla kurulsa da aynı sonuç olsun diye veritabanı ayarına bağlı kalmadan çözüldü.
- Çözüm: `lib/trSearch.ts` + `lib/db.ts`. Uygulamadaki her arama ("mode: insensitive") veritabanına gitmeden önce aranan sözün Türkçe büyük / küçük biçimleriyle genişletilir (Ş/ş, Ö/ö, Ü/ü, Ç/ç, Ğ/ğ, İ/i, I/ı, â/î/û; en çok 64 biçim). Böylece müşteri seçme kutusu, müşteri, ürün, stok, iş emri, teklif, sipariş, irsaliye, fatura, proje, personel, çek / senet listeleri ve genel arama tek yerden düzeldi; sayfaların kodu değişmedi. Şema değişmedi.
- İngilizce i yazınca İ de, I yazınca ı da bulunur ("istanbul" → "İSTANBUL", "yildiz" ise "Yıldız"ı bulmaz: ı ile i farklı harf).
- **Denendi (tarayıcı, demo):** seçme kutusunda şahin, ŞAHİN, örnek, ÖRNEK, DİŞ, diş, MAVİ, yıldız, YILDIZ, çelik, ÇELİK, öztürk, şti, ayşe, AYŞE, koç, KOÇ, aydın hepsi doğru müşteriyi buldu; olmayan isim boş döndü; müşteri, ürün, stok, iş emri, e-Arşiv, teklif listelerinde ve genel aramada büyük / küçük harfle bulundu; Enter ile müşteri seçimi çalıştı. Fatura kesme ve stok çıkışı denemeleri yeniden geçti; sayfa hatası yok.

### Fatura tek adımda kesilir, stok işlemleri tek yerde (sadeleştirme 5/7 ve 7/7, kullanıcı onayı, 2026-12-17)
- **Faturayı kes (5/7):** Satış faturası formunun altında, kesme yetkisi olan ve e-Fatura / e-Arşiv açık olan kişide "Alıcı bilgilerini ve tutarları kontrol ettim" kutusu ve **Faturayı kes** düğmesi var; kutu işaretlenmeden düğme kapalı. Basınca fatura kaydedilir ve aynı adımda kesilir (önce taslak açıp ayrıca kesmek gerekmez). "Taslak olarak kaydet" eskisi gibi duruyor (isteğe bağlı). Kesilemezse taslak kalır ve "Taslak kaydedildi ama fatura kesilemedi: ..." yazar. Kesme kodu tek yerde (`issueOne`, `app/actions/invoices.ts`); taslak sayfasındaki "Faturayı kes" de aynısını kullanır. Kesme yetkisi olmayanda yalnız taslak düğmesi görünür.
- **Stok işlemleri (7/7):** Stok girişi, **stok çıkışı** (fire / hurda dahil) ve transfer artık **Stok** sayfasının üstünde tek kartta. Stok kartındaki (Ürünler) ayrı "Stok işlemleri" kartı kaldırıldı; yerine "Stok girişi / Stok çıkışı / Transfer" düğmeleri Stok sayfasını o ürün seçili ve ilgili bölüm açık olarak açar (ikinci birim, seri / lot alanları karta göre). Stok hareketleri sayfasındaki kopya kart da kaldırıldı, yerinde Stok sayfasına bağlantı var.
- Düzeltme: ürün kartından açılan işlemlerde varsayılan depo proje deposu olabiliyordu (proje deposu "genel amaçlı" işaretli açılıyor); proje depoları artık varsayılan seçilmez, merkez depo gelir.
- **Denendi (tarayıcı, demo):** yeni faturada kutu işaretlenmeden "Faturayı kes" kapalı; işaretleyince fatura tek adımda kesildi (deneme no TST...); "Taslak olarak kaydet" taslak açtı; Stok sayfasından çıkış yapıldı (merkez depo 45 → 43); stok kartından "Stok çıkışı" ürün seçili ve çıkış açık geldi, merkez depodan düştü; teknisyende işlem kartı görünmüyor; sayfa hatası yok.

### İş sayfası sade: atama ve bitir üstte, fotoğraf bitirde, bitir+tamamla tek adım (sadeleştirme 3/7, 4/7, 6/7, kullanıcı onayı, 2026-12-17)
- Üç madde aynı sayfayı (`app/(app)/is-emirleri/[id]/page.tsx`) değiştirdiği için birlikte yapıldı.
- **Üstte yalnız iş için gerekenler:** Müşteri ve iş (iş açıklaması, arıza, planlanan tarih, "İşe başladım" düğmesi bu kartta), yanında **Atama** kartı; altında **İŞİ BİTİR**; iş Yapıldı'daysa Tamamla; kapalı işte Müşteriden alınacak (tahsilat) ve Fatura. Açık işte **İş kalemleri** de üstte kalır, çünkü teknisyen parçayı orada ekliyor (planda Diğer'e gidecekti, küçük sapma).
- Geri kalanı kapalı **Diğer** bölümünde: erteleme / iptal, iş detayları, tespit, servis bilgileri, düzeltme, fotoğraf galerisi, imza ve servis formu paylaşma, teknisyen hakedişi, müşteri notları ve geçmiş işler, (açık işte) fatura, iş geçmişi, silme. Hiçbir bölüm silinmedi.
- "Eski görünüme dön" düğmesi kaldırıldı; herkes yeni görünümü görür (`setWorkOrderLayout` eylemi duruyor ama kullanılmıyor).
- **Fotoğraf İŞİ BİTİR'in içinde:** fotoğraf (çoklu), tür, tespit / yapılan iş ve not aynı formda; ilk fotoğraf yoksa zorunlu. İnternetsiz de sıraya girer.
- **Yapıldı + Tamamlandı tek adım:** tamamlama yetkisi olan kişide "Bitirince tamamla" kutusu işaretli gelir ve altında tek satır teknisyen hakedişi çıkar; bitirince iş doğrudan Tamamlandı olur ve hakediş yazılır. Kutu kaldırılırsa eskisi gibi yalnız Yapıldı olur. Tamamlama hata verirse iş yine Yapıldı kalır ve "İş bitirildi ama tamamlanamadı: ..." yazar. Teknisyende kutu görünmez. Birden çok hakediş satırı gerekiyorsa Diğer > Teknisyen hakedişi > Düzelt kullanılır.
- Bitir formunda hakediş tek satır, çünkü internetsiz form kuyruğu aynı adlı iki alanı olan formu kuyruğa alamıyor ve normal gönderime düşüyor; bu düşüşte tarayıcı denemesinde istek gitmedi (önceden de olan bir durum olabilir, doğrulanmadı, ayrıca bakılmalı).
- **Denendi (tarayıcı, demo):** Eski görünüm düğmesi yok; masaüstünde Atama ve İŞİ BİTİR ilk ekranda; telefonda (390 px) İŞİ BİTİR yaklaşık 900 px'te; Diğer kapalı, açılıyor; üst karttan teknisyen atandı; fotoğrafsız bitir engellendi; teknisyen fotoğrafla bitirdi (Yapıldı, 1 fotoğraf); internetsiz bitir sıraya girdi, internet gelince kaydoldu; yönetici bitir + tamamla tek adımda iki işte çalıştı (Tamamlandı, 200 TL hakediş, tespit yazıldı); kapalı işte tahsilat ve fatura üstte; sayfa hatası yok.

### Yeni iş emri sade: müşteri yazdıkça seçilir, form kısaldı (sadeleştirme 2/7, kullanıcı onayı, 2026-12-17)
- Müşteri kutusuna ad, telefon veya müşteri no yazınca eşleşenler hemen altta çıkar; birine tıklayınca form açılır ("Ara" düğmesine basmak gerekmez). Yeni iş emri: sayfayı aç, müşteriye tıkla, hizmeti seçip "İş emri oluştur" = 3 tık, tek ekran.
- Aynı kutu (`components/customer-live.tsx`, `CustomerPick` içinden) yeni satış, teklif, sipariş, irsaliye, fatura, proje, çek/senet, görev gibi müşteri seçilen tüm formlarda. Özel süzgeçli seçimde (Periyodik bakım: yalnız kendi müşterilerimiz) eski arama kaldı. Enter ya da "Ara" eskisi gibi çalışır (internetsiz de).
- Sonuçlar `/api/musteri-sec`'ten gelir: oturum ve müşteri seçilen bir sayfayı açma yetkisi gerekir; yalnız ad, no, telefon ve ilçe döner. Satıştan, bakım hatırlatmasından ya da sözleşmeden gelinen bağlantıdaki bilgiler (hizmet, tür, sözleşme, cihaz) müşteri seçilirken ve "Değiştir"de korunur.
- Formda görünenler: Acil/Normal, gidilecek adres, Hizmet, Teknisyen, Planlanan tarih, Cihaz, Açıklama. Yeni adres alanları yalnız "Yeni adres gir" seçilince açılır (müşterinin adresi yoksa açık gelir). Satıcı, talep türü, randevu saati, sözleşme, garanti ve "hizmet fiyatını ilk kalem ekle" kapalı **Diğer bilgiler** bölümünde; bakım/sözleşme/garanti bağlantısıyla gelinince açık gelir. Kullanılmayan "Kayıt tarihi" kutusu kaldırıldı. Alanların hiçbiri silinmedi, kayıt eskisi gibi.
- **Denendi (tarayıcı):** "Ayş" yazınca Ayşe Demir çıktı, tıklayınca form açıldı, iş emri oluştu; görünen alan 41'den 9'a indi; Yeni adres seçince adres alanları açıldı; bakımdan gelen bağlantıda bilgiler korundu ve Diğer açık geldi; Enter ile eski arama; proje, satış, teklif, fatura formlarında canlı arama; oturumsuz istek 401, yetkisi olmayan hesap 403; sayfa hatası yok.

### Sade menü: 15 ana başlık 9'a indi (sadeleştirme 1/7, kullanıcı onayı, 2026-12-17)
- Kullanıcı: "bence program hala kullanımı zor ve karışık" → sadeleştirme planı → "Hepsini yap".
- Ana başlıklar: Ana sayfa, İş Emirleri, Müşteriler, Satış, Projeler, Stok, Muhasebe, Personel, Ayarlar. Yöneticide toplam menü maddesi yaklaşık 114'ten 48'e indi.
- Teklif, sipariş, irsaliye ve mağaza satışı **Satış**'ta; bakım hatırlatmaları ve sözleşmeleri ("Teknik servis ve bakım" ara başlığı), görevler ve hatırlatmalar, canlı takip **İş Emirleri**'nde; SMS gönder **Müşteriler**'de. Ayarlar ve Projeler tek bağlantı (sayfalarında kartlar / düğmeler var).
- Az kullanılan alt sayfalar silinmedi: `lib/menu.ts` içinde `tabOnly`; sol menüde görünmez, sayfaların sekmelerinde (Muhasebe, Stok, Personel, fatura, SMS) ve düğmelerinde durur. Ayarlar > Menü düzeninde "(sekmede)" yazanların "Gizle" işareti kaldırılırsa menüye gelir.
- Görevlerin sayı rozeti İş Emirleri altındaki "Görevler ve hatırlatmalar" satırında. Eski Menü düzeni kayıtlarında kaldırılan başlıklar (Teklif ve Sipariş, İrsaliye, Satışlar, Görevler, Canlı Takip, Teknik Servis ve Bakım, SMS) yok sayılır.
- **Denendi (tarayıcı):** yönetici, teknisyen ve satış hesabında menü; 12 sekmedeki sayfa açılıyor ve doğru başlık seçili; Muhasebe sekmeleri tam; Menü düzeninden Krediler menüye açıldı; sayfa hatası yok.

### Eski biten işler "Faturası kesilmeyenler"de (kullanıcı isteği, 2026-12-17)
- Kullanıcı: "Eskileri de ekle". Bekleyenler sayfası kurulmadan önce biten, tutarı olan ve faturası kesilmemiş işler listede görünmüyordu (kural yalnız yeni bitenleri işaretliyordu).
- `lib/veriDuzelt.ts`: sunucu açılınca bir kez çalışır (`instrumentation-node.ts`), `Setting` tablosuna `veri.eskiFaturaBekleyenler` anahtarını yazar ve bir daha çalışmaz. Biten/tamamlanan, tutarı 0'dan büyük, fatura durumu "yok" olan işleri ve müşterisi seçili, iptal edilmemiş satışları "kesilecek" yapar. Hiçbir şey silinmez.
- Atlananlar: kesilmiş (gönderilmiş) faturası olanlar; fatura durumuna daha önce elle dokunulanlar (iş geçmişinde "Fatura" olayı, satışta fatura durumu kaydı; ör. "Faturalanmayacak" denenler).
- **Denendi:** demoda 7 eski iş listeye girdi, tutarı 0 olan ve faturası kesilmiş iş girmedi; "Faturalanmayacak" geçmişi ve kesilmiş faturası olan iş atlandı. Demoda satış kaydı olmadığı için satış kısmı yalnız hatasız çalıştığı kadar denendi (doğrulanmadı).

### Acil işler tek yerde (müşteri isteği, 2026-12-17)
- Müşteri: "bekleyen işlerde mesela acil olarak işaretle olsa acil işlerde görünebilse sonra çünkü acil işi bulamadım".
- İş Emirleri menüsünde ve liste sekmelerinde **Acil işler** (`/is-emirleri/acil`): acil işaretli açık işler (merkez, atanan, ertelenen), planlanan tarihe göre sıralı, sayısıyla. Excel çıktısı da aynı süzgeci kullanır. Yeni alan yok; mevcut `priority = ACIL`.
- Ana sayfadaki "Acil işler" kutusu artık dönemden bağımsız tüm açık acil işleri sayar (önce yalnız dönem sonuna kadar planlananları sayıyordu; ileri tarihli acil iş görünmüyordu). Kutunun listesindeki "Tümü" Acil işler sekmesine gider.
- Ana sayfadaki iş listelerinde (Bekleyen işler, Acil işler, Yapılacak servisler…) açık işin Öncelik sütununda "Acil yap" / "Acil değil" düğmesi.

### Tablolarda kolonlar ortalı (müşteri isteği, 2026-12-17)
- Müşteri: "tüm gridleride kolonları ortala". Ekrandaki tüm tablolarda başlıklar ve hücreler (tutarlar, düğmeler, rozetler dahil) ortalı; tek kural `app/globals.css` içinde (`.main :is(th, td)`).
- Basılan belgeler (fatura ve teklif PDF'i, servis formu, satış fişi: `.qpdf`, `.sf`, `.fis`) ve Excel çıktıları değişmedi. Telefonda satır kartına dönen formlar (`table.stack`: fatura, alış faturası, satış satırları) ve yetki tablosu telefonda eski sola hizalı görünümünde.
- Servis ve çek / senet takviminde gün başlıklarındaki sola hizalama kaldırıldı, hücrelerle aynı ortalı.
- **Denendi (tarayıcı):** iş emirleri, müşteriler, alacaklar, bekleyenler, stok, ürünler, personel, satış faturası, takvim (bilgisayar), satış faturası ve iş emirleri (telefon), servis formu; konsolda hata yok.

### Fatura ve tahsilat akışı sadeleşti (müşteri onayı, 2026-12-17)
- Muhasebe > **Bekleyenler** (`/finans/bekleyenler`), iki sekme: **Faturası kesilmeyenler** (eski "Fatura kesilecekler"; satırdan "Fatura kes" ya da taslağı varsa "Taslağı aç", "Faturalanmayacak", aynı müşterinin işlerini seçip tek fatura) ve **Tahsilatı bekleyenler** (kalanı olan işler ve satışlar; satırda "Parayı kim alacak" teknisyen seçimi ve "Tahsilat al").
- "Fatura kesilecek işaretle" adımı ekrandan kalktı: tutarı olan her biten iş (`lib/finishWork.ts`) ve müşterisi seçili her mağaza satışı (`app/actions/sales.ts`) kendiliğinden Faturası kesilmeyenler'e düşer. Perakende satış ve tutarsız iş düşmez. Eski PENDING kayıtlar listede görünür; veri silinmedi. Bu değişiklikten önce bitmiş ve işaretlenmemiş işler listeye kendiliğinden girmez; iş sayfasındaki "Fatura kes" ile kesilebilir.
- Biten iş sayfasının üstünde "Fatura kes" (taslağı doğrudan açar, taslak varsa onu) ve "Tahsilat al" (sayfadaki tahsilat formuna gider). "Müşteriden alınacak" kartında "Parayı kim alacak" seçimi; seçilen teknisyenin ana sayfasındaki "Tahsilat bekleyenler" ve internetsiz tahsilat aynen çalışır (`assignCollector`, `collectorId`).
- Mağaza satışında "Fatura kesilecek" düğmesi yerine doğrudan "Fatura kes". İş emri listesinde "+ Fatura" yerine biten işte "Fatura kes".
- Alacaklar sayfasındaki seçim kutuları ve "Tahsilata gönder" / "Fatura kesilecek işaretle" kaldırıldı, Bekleyenler'e bağlantı var. `/fatura` ve `/fatura/kesilecek` Bekleyenler'e yönlenir; menüdeki "Kesilecek faturalar" kalktı. `bulkInvoicePending` kodda duruyor, ekranda kullanılmıyor.
- Proje sayfasında "Malzeme ve masraf" tablosunun alt satırı "Toplam maliyet" yerine "Malzeme ve masraf toplamı" (üstteki özet maliyetiyle karışmasın diye; hesap aynı).
- **Denendi (tarayıcı):** menü, sekmeler ve sayılar, eski adreslerin yönlenmesi, fotoğraf yükleyip işi bitirince listeye düşmesi, seçip faturalandırma, detaydan Fatura kes ve Tahsilat al, detaydan ve Bekleyenler'den teknisyen seçimi, teknisyen ana sayfasında Tahsilat bekleyenler, Alacaklar, iş listesi, kılavuz; konsolda hata yok. Test verisi sonra geri yüklendi.

### Proje sayfası sadeleşti (müşteri onayı, 2026-12-17)
- Proje sayfası: üstte tek satır özet (gelir, maliyet, kâr, tahsil edilen, kalan borç); altında **Malzeme ve masraf** (malzeme çıkışı, iade, masraf, projede bekleyen malzeme), **Satış** (satılan ürünler, hedef kâr oranı, projede üretim, "Fatura kes") ve **Tahsilat** (ödeme, avans; mahsup edilmemiş avans başlıkta). Proje hakedişleri, proje bilgileri ve bağlı belgeler (teklif, sipariş, irsaliye düğmeleriyle) altta kapalı.
- Satılan ürün eklerken ürün seçilince birim maliyet ve hedef kâr oranına göre önerilen fiyat (KDV dahil) görünür; "Önerilen fiyatı yaz" kutuya yazar (`components/project-sale-fields.tsx`). Maliyet: projede bekliyorsa oradaki ortalama, yoksa genel ağırlıklı ortalama alış maliyeti, yoksa kart alış fiyatı.
- Ekrandan kalkanlar: Aşamalar, gider türüne göre bütçe tablosu, projeye ayrılan stok kartı, ayrı "Maliyet ve fiyat" kartı. Veriler silinmedi (demoda 2 aşama ve aşamaya bağlı 2 kalem duruyor, yalnız görünmüyor); işlemler (`savePhase`, `addBudgetLine` vb.) kodda duruyor.
- Yeni proje formu: müşteri, proje adı, başlangıç tarihi, isteğe bağlı sözleşme bedeli; kod, sorumlu, bitiş, detaylar "Diğer bilgiler" altında kapalı.
- Proje raporu ve Excel'i: bütçe, bütçe kalan ve tamamlanma yüzdesi sütunları kalktı; gider türü kırılımı duruyor.
- **Denendi (tarayıcı):** bölümler, özet, kapalı hakediş, önerilen fiyat ve kutuya yazma, satış / malzeme çıkışı / masraf ekleme ve silme, yeni proje açma ve silme, rapor, Excel, kılavuz; konsolda hata yok.

### Projede işçilik geliri ve taşeron kalktı (müşteri isteği, 2026-12-17)

- Müşteri: "masrafta zaten işçilik var işçilik geliri ekstradan olmasın taşeron da olmasın".
- Projeye yalnız satılan ürün, kullanılan ürün ve masraf eklenir (`ADD_KINDS`, `lib/project.ts`). İşçilik ve dışarıya yaptırılan iş masraf olarak, gider türü seçilerek girilir.
- Gider ve bütçe türlerinden "Taşeron" çıktı. Eski taşeron kalemi silinmez, "Masraf" olarak görünür; türü boşsa "Diğer" sayılır. Eski "Taşeron" bütçe satırı da "Diğer" sayılır.
- Eski "İşçilik geliri" kalemi silinmez, "İşçilik geliri (eski kayıt)" diye görünür ve gelir / cari borç olarak sayılmaya devam eder; ama "Fatura kes" artık yalnız satılan ürünü getirir, eski işçilik kalemi faturaya gelmez. Gerekirse kalem silinip masraf ya da satılan ürün olarak yeniden girilir.
- Proje sayfasında "Satılan ürün olarak ekle" ile gelen ürün artık ürün kutusunda seçili görünür (form ürün değişince yeniden kurulur).

### Ekran açıkken internet giderse (müşteri sorusu, 2026-12-17)
- Normal sayfadaki kayıt formları (`data-offline` işaretli: İşi bitir, fotoğraf yükleme, iş emri ve alacak tahsilatı, müşteri notu, görev ekleme ve görüşme/tamamlama, yeni müşteri, yeni iş emri, satış, stok giriş/çıkış/transfer, cari tahsilat) artık her zaman telefondaki sıradan gönderilir (`components/offline-forms.tsx`). İnternet varsa hemen gider ve sonuç aynı sayfada görünür; yoksa ya da gönderim yarıda koparsa kayıt telefonda kalır, internet gelince aynı kimlikle gönderilir, sunucu ikinci kez kaydetmez. Yazılanlar ve seçilen fotoğraflar kaybolmaz.
- İşaretsiz formlar internet yokken gönderilmez: "İnternet yok; bu işlem internet ister" yazar, yazılanlar sayfada kalır.
- İnternet gidince sayfada yazılmış bir şey yoksa aynı adresin internetsiz görünümüne geçilir; internet yokken menüye ya da bir bağlantıya basınca sayfa telefondaki kopyadan açılır. Şerit hemen "İnternet yok" der.
- Gönderilen iş bitirme, görev tamamlama, tahsilat ve fotoğraf telefondaki verilere hemen işlenir (internet yine koparsa aynı iş ikinci kez görünmesin). Sunucu da tamamlanmış görevin yeniden tamamlanmasını reddeder.
- İnternetsiz ekranda internet gelince önce bekleyenler gönderilir ve veriler tazelenir, sonra sayfa yenilenir; tazeleme olmazsa (sahte "online" olayı) yenilenmez.
- İnternetsiz açılan sayfada yan menü, kılavuz bağlantısı ve bildirim yazısı ilk çizimde sunucudaki adresi kullanır (`lib/ssr-url.ts`), React #418 uyarısı için.
- **Denendi (API):** canlı formun türleri (fotoğraf, işi bitir, görev görüşmesi, yeni müşteri dönüş adresiyle), aynı kaydın ikinci gönderimi, tamamlanmış görevin reddi.
- **Denendi (tarayıcı, 2026-12-17):** Chromium ile demoda teknisyen ve satış hesabı: internetliyken fotoğraf, sayfa açıkken internet kesilince yazılan notun durması ve sayfanın yenilenmemesi, sahte "online" olayında yenilenmeme, notun / iş bitirmenin / görev "Kaydet ve bitir"in sıraya girmesi ve internetsiz ekranın açılması, internetsiz menü bağlantısı ve doğrudan adres açma (iş emri, müşteriler, ana sayfa, görevler; #418 yok), internet gelince sıranın gönderilmesi; her kayıt veritabanında bir kez. Bu denemede bulunup düzeltilen 2 hata: servis çalışanı "(app)" klasöründeki ekran dosyalarını önbelleğe almıyordu (internetsiz ekran "Application error" veriyordu); yan menü ilk çizimde gerçek adresi kullanıyordu (iş emri sayfalarında #418). **Doğrulanmadı:** gerçek telefonda (Android / iPhone) deneme.


## Canlı takip (05)

- **Yapıldı:** `/canli-takip` (yetki: canlı teknisyen takibi). Solda saha personeli listesi: ad, "Son konum n dk önce" / "Henüz konum gelmedi", "Bugün yapılan/toplam iş", tazelik noktası (yeşil son 10 dk, turuncu son 1 saat, gri daha eski). Sağda "x/y teknisyenin konumu var", gösterge ve harita (Leaflet + OpenStreetMap, anahtar gerekmez). Teknisyen seçilince bugünkü güzergâh mor çizgi, bugünkü işler mavi (bekleyen) ve yeşil (yapılan) noktalar, Ara, Konuma git (Google Haritalar), iş numarasından iş emrine geçiş; tekrar tıklayınca seçim kalkar. Sayfa 30 saniyede bir yenilenir.
- "Bugünkü işler": planlanan tarihi bugün veya önce olan açık işler + bugün bitirilenler.
- Konum kaynağı: saha personeli yetkili kullanıcı uygulamayı açık tuttuğunda telefon konumu dakikada bir, hareket hâlinde (≥ 2 m/sn) 20 saniyede bir `POST /api/konum` ile gelir; sekme gizliyse gönderilmez; başkası olarak girişte gönderilmez; 15 saniyeden sık gelen konum yazılmaz.
- **Taslak / eksik:** Harita tarayıcıda çiziliyor; bu ortamda tarayıcı açılamadığı için harita görüntüsü gözle denenmedi (sayfa, sayılar ve API sunucuda denendi). İşin konumu adresin koordinatından, yoksa bitirildiği yerden alınıyor; ikisi de yoksa iş haritada çıkmaz ("konumsuz" yazar). Eski konumlar silinmiyor (saklama süresi yok).
- **Tahmin:** Hareket eşiği (2 m/sn), 20 sn / 60 sn aralıklar ve 15 sn yazma sınırı bizim seçimimiz; belge yalnız "dakikada bir, hareketliyken daha sık" diyor.

## Teklifler (07)

- **Yapıldı:** Liste (teklif no, müşteri adı, konu, telefon araması; Taslak / Gönderildi / Kabul edildi / Reddedildi süzgeci; satırda PDF simgesi). Teklif oluştur: kayıtlı müşteri ara ya da elle (ad, telefon, adres, vergi dairesi / no); konu, geçerlilik tarihi (firma ayarındaki gün sayısıyla dolu gelir), KDV dahil / hariç anahtarı, durum; "Kayıtlı ürün ekle..." (ürünler ve hizmetler, fiyat seçilen moda çevrilir) ve "Özel satır"; satırda ad, açıklama, adet, birim, birim fiyat, KDV (%0/1/10/20), İnd. %, tutar, yukarı / aşağı / sil; notlar ve koşullar (firma ayarındaki varsayılanla dolu), genel indirim, toplam kutusu ve yapışkan alt çubuk. Teklif sayfası: PDF indir, Düzenle ("Kaydet ve PDF'e git"), dört durum düğmesi, Mail gönder formu, WhatsApp hazır mesajı, Teklifi sil (yetkiyle), PDF önizleme.
- Hesap belgedeki gibi: satır tutarı = adet × birim fiyat × (1 − ind%), KDV dahil modda KDV hariç = tutar / (1 + kdv); genel toplam = ara toplam + KDV − genel indirim. Sunucu da aynı hesabı yapar; indirim toplamdan büyükse kaydetmez. Satırdaki fiyat ürün kartını değiştirmez; teklif satışa / iş emrine dönüşmez.
- Teklif no: yıl + 4 hane sıra (20260001), iş emri numarası gibi.
- Şemaya eklenenler: Quote.customer ilişkisi, createdById, sentAt, updatedAt; QuoteLine.description.
- **Taslak / eksik:** "PDF indir" sunucuda gerçek PDF dosyası üretir (logolu, A4, çok sayfada başlık tekrarlanır; tutarlar "TL" ile yazılır). Önizleme sayfası yazdırmaya da açık. E-posta gönderilmiyor: SMTP kapalıysa "E-posta gönderimi henüz kurulmadı", açıksa "henüz bağlı değil" der; bu yüzden Taslak → Gönderildi otomatik geçişi ve adresi müşteri kartına kaydetme de çalışmıyor. Satır sıralaması sürükle-bırak değil, ok düğmeleriyle.
- **Tahmin:** WhatsApp mesajının metni ve gönderim için wa.me bağlantısı bizim; listedeki toplam her açılışta satırlardan yeniden hesaplanıyor.

- **Müşteri isteği (2026-12-15) satış, teklif ve sipariş:** Menü "Teklif ve Sipariş" oldu (Teklifler, Yeni teklif, Satış siparişleri, Yeni sipariş). Yeni yetkiler: `orders.manage`, `orders.delete`, `pricelists.manage`.
- Teklif: para birimi ve kur (TL, USD, EUR, GBP), ödeme / teslim / garanti şartları (varsayılanı Ayarlar > Genel), PDF'te ürün resmi seçeneği, şablon olarak kaydet ve şablondan başla, kopyala, revizyon (aynı numara, R1, R2; eski sürüm salt okunur), red nedeni zorunlu, onay tarihi. Liste görünümleri: Açık, Süresi geçmiş, Onaylı, Reddedilen, Onaylı ama siparişe dönmemiş; TL toplam.
- Gönderme: WhatsApp (wa.me açılır, belgenin oturumsuz indirme bağlantısı `/belge/<imzalı anahtar>` eklenir, gönderim kaydı tutulur). E-posta: e-posta altyapısı (SMTP paketi) eklenmedi; gönderilmez, denendiği kaydedilir ve kullanıcıya söylenir.
- Fiyat listeleri (`/urunler/fiyat-listeleri`): genel, gruba (partner), müşteriye atanan ya da müşteriye özel; tarih aralığı, KDV dahil / hariç, satır fiyatı ve iskontosu, kategoriye göre yüzdeyle toplu doldurma. Öncelik: müşteriye özel > atanan > grup > genel > ürün kartı (+ ürün kartındaki satış iskontosu). Teklif, sipariş ve yeni fatura ürün seçicisi buradan fiyat alır.
- Satış siparişi (`/siparisler`, SP numarası): kabul edilen tekliften ya da sıfırdan; teslim tarihi, depo, sevk adresi; kaydedince stok ayrılır. Avans (cariye sipariş bağlantılı tahsilat), satır bazında kalan miktar iptali, tüm siparişi nedenle iptal / yeniden aç, reçeteli satırdan üretim emri (üretim siparişe bağlanır), PDF ve WhatsApp. Sekmeler: Açık, Geciken, Kısmi teslim, Tamamlanan, İptal, Tümü.
- Siparişten fatura: "Fatura oluştur" kalan miktarları faturaya getirir (satır kaynağı `SO:`); parça parça faturalanabilir, fazlası reddedilir; kesilince faturalanan miktar ve durum güncellenir, ayırma düşer, stok faturadan düşer; fatura iptalinde geri döner. Teslimat (irsaliye) bir sonraki bölümde.
- Demoda denendi (2026-12-15): fiyat listesi → teklif fiyatı, teklif → red nedeni kontrolü → revizyon → kabul → sipariş (teslim tarihi kontrolü) → avans → kısmi iptal → fazla miktarlı fatura reddi → kısmi fatura (KISMI) → fatura iptali (ACIK, ayırma geri) → avanslı sipariş silme engeli; sipariş / teklif PDF'i ve oturumsuz belge bağlantısı.
- Toplu silme: müşteriler grubu sipariş ve müşteriye özel fiyat listelerini de siler; yeni "Satış siparişleri" grubu; müşteri silme siparişi olan müşteride engellenir.

## İrsaliye ve sevkiyat (müşteri isteği 9, 2026-12-15)

- **Yapıldı:** Menü "İrsaliye ve Sevkiyat" (`/irsaliye`). Yeni yetkiler `waybills.manage`, `waybills.cancel`. Türler: satış (SIR), alış (AIR), satış iadesi ve alış iadesi (IIR), depolar arası sevk (TIR); numaralar Ayarlar > Belge numaraları'ndan.
- Kesilince stok hemen hareket eder (refType `Waybill`): satış ve alış iadesi düşer, alış ve satış iadesi girer, depolar arası iki ayaklı transfer. Seri / lot takipli üründe numaralar zorunlu (lib/stockExtra moveSerials). Alış irsaliyesinde birim maliyet = indirimli KDV hariç fiyat × kur.
- Siparişten irsaliye: sevk edilmemiş kalanı gelir, kısmi sevk serbest, fazlası reddedilir; fiyat siparişten (satır ve genel indirim düşülmüş, KDV hariç) sunucuda okunur. Sipariş satırında `deliveredQty` irsaliyeyle, `invoiceShippedQty` doğrudan faturayla giden miktar; ikisinin toplamı sevk edilen, bir birim yalnız bir yoldan gider. Doğrudan fatura yalnız sevk edilmemiş kalanı alır.
- Projeden irsaliye: projede kullanılan ürün kalemleri belge olarak; stok projede düştüğü için stoğa dokunmaz ve faturalanmaz.
- İrsaliyeden fatura: satış → satış faturası, satış iadesi → iade faturası (orijinal fatura seçilir), alış → alış faturası, alış iadesi → alış iade faturası. Satır kaynağı `WB:<satır>`; faturalanan miktar irsaliye satırında tutulur, parça parça faturalanabilir, fazlası reddedilir; bu satırlar stoğu tekrar hareket ettirmez. Fatura iptalinde miktar geri döner. Faturalanmamış sekmesinde aynı carinin aynı türden irsaliyeleri seçilip tek faturaya aktarılır.
- Sevk bilgisi: teslimat türü, kayıtlı araç (`/irsaliye/araclar`; plaka, dorse, sürücü), plaka, sürücü, kargo firması ve takip no, sevk adresi; kesildikten sonra da düzeltilebilir. Teslim kaydı (tarih, teslim alan, imzalı belge fotoğrafı; geri alınabilir), belge / fotoğraf ekleme, WhatsApp bildirimi, PDF (imza kutulu).
- Sekmeler: Sevk bekleyen siparişler, Bekleyen ürünler (ürün bazında sevk bekleyen miktar ve stok yetmiyor uyarısı), Teslim bekleyen, Teslim edilen, Faturalanmamış, Tüm irsaliyeler (tür, tarih, plaka / takip no / ürün araması).
- İptal: neden zorunlu; faturalanmışsa engellenir; stok ve seri hareketleri ters kayıtla geri alınır (giren seri sonradan çıkmışsa engellenir), sipariş miktarları döner. Satırlar kesildikten sonra değişmez.
- **Taslak / eksik:** e-İrsaliye 2026-12-21'de bağlandı (aşağıdaki "e-İrsaliye" bölümü). Alış faturası irsaliyeden gelince maliyet irsaliye fiyatıyla kalır (fatura fiyatı farklıysa maliyet düzeltilmez).
- Silme: cariye bağlı irsaliyesi olan müşteri silinmez; toplu silmede müşteriler grubu irsaliyeleri de siler, ürünler grubu irsaliye satırlarının ürün bağlantısını kaldırır; irsaliyesi olan depo silinmez, pasif yapılır.

## Servis (müşteri isteği 10, 2026-12-15)

- **İş emri:** talep türü (TALEP, ARIZA, SIKAYET, BAKIM, KURULUM), öncelik (enum `WoPriority`), randevu başlangıç / bitiş (randevu varsa `scheduledAt` randevu günü), işe başlama saati ve süre, tespit (teşhis), bakım sözleşmesi bağlantısı. Liste ve Excel'de süzgeç; yeni sekme Geciken (`/is-emirleri/geciken`). Fotoğraf türü ÖNCE / SONRA, iş başına fotoğraf sınırı ayardan (`woMaxPhotos`, 1–20, Ayarlar > Genel).
- **Kalemler:** maliyet türü (`costType`: PARCA / ISCILIK / ULASIM / DIGER, eklendiği anda ürün ya da hizmet türünden), garanti işareti (müşteriye 0, `listPrice` saklanır). Hizmet kartında tür seçimi; kurulumda "İşçilik" (saat) ve "Ulaşım" hizmetleri eklenir.
- **İmza ve servis formu:** müşteri imzası (`signature-pad`, PNG, 1 MB sınırı, `lib/signature.ts`), servis formu ve PDF'te imza, cihaz, tespit, randevu, türe göre ara toplam. PDF indir (`/servis-pdf/<id>/indir`), WhatsApp ile 30 gün geçerli paylaşım bağlantısı (`/belge/<token>`, tür `servis`), gönderim kaydı. Satış faturası da aynı yolla paylaşılabilir (tür `fatura`, yalnız numarası olan giden fatura).
- **Cihaz kartı** (`/musteriler/cihaz/<id>`): tür (cihaz / su arıtma), marka, model, kapasite, özellik, kurulum ve devreye alma, garanti başlangıç / bitiş (ay ile de), adres, bakım periyodu, belgeler. Parçalar (`DeviceComponent`): periyot, son değişim, sonraki değişim; reçeteden ekleme; işte parçanın ürünü kullanılınca kendiliğinden ilerler. Rapor: `/musteriler/cihazlar` (garantisi biten / bitecek, değişimi yaklaşan filtre; Excel).
- **Bakım sözleşmesi** (`MaintenanceContract`, numara BS): cihazlar, periyot, bedel, hizmet, sorumlu, teknisyen. Bedel başlangıç gününde cariye borç (kind `BAKIM_SOZLESME`, iptalde düşer). Sonraki bakım için hatırlatma; "Bakım işi aç" (açık iş varken engellenir); iş bitince tarih periyot kadar ilerler, bitişi geçince durur. Müşteri kartında kutu; iş açılmamış sözleşme silinir.
- **Kâr / Zarar:** dış servis gideri ve garanti kalemlerinin maliyeti maliyete dahil; servis cirosu parça / işçilik / ulaşım / diğer kırılımı.
- **Silme:** bakım sözleşmesi olan müşteri silinmez; toplu silmede müşteriler grubu sözleşmeleri de siler.
- **Taslak / eksik:** iş yeniden açılırsa parça değişim tarihleri geri alınmaz. Sözleşmeli işte sonraki bakım işin bitiş anından hesaplanır.
- Test: yerel demoda cihaz ve parça ekleme, garantili cihazla acil arıza işi ve randevu, işe başlama, tespit, imza, işçilik / ulaşım / garantili parça, servis PDF'i ve paylaşım bağlantısı (yanlış bağlantı 404), sözleşme → cari borç ve hatırlatma → bakım işi → iş bitince sonraki tarih; fatura paylaşımı; cihaz raporu ve Excel.

## Proje (müşteri isteği 11, 2026-12-15)

- **Proje kartı:** kod (boşsa PRJ sayacı, benzersiz), sorumlu (aktif kullanıcı), sözleşme bedeli (KDV dahil). Liste kod ile de aranır; gider, masraf faturaları ve defter giderleri dahil.
- **Kalemler:** her kalem bir aşamaya bağlanır (`phaseId`); masraf ve taşeronda gider türü (`expenseType`). "İşçilik" artık "İşçilik geliri". Kalem yalnız devam eden projeye eklenir. Faturalanmış kalem (PRJ: satırı kesilmiş faturada) silinemez.
- **Bütçe** (`ProjectBudgetLine`): gider türü başına planlanan tutar; proje sayfasında bütçe / gerçekleşen / fark. Gider türleri: malzeme, işçilik, montaj, nakliye, taşeron, diğer (`lib/project.ts` COST_CAT, `costByCat`).
- **Aşamalar** (`ProjectPhase`): plan ve gerçek tarihler, durum (bekliyor / devam / tamam), yüzde; tamamlanınca yüzde 100 ve gerçek bitiş bugün. Ortalama yüzde proje sayfasında ve raporda.
- **Hakediş** (`ProjectProgressBill`, HK sayacı): dönem, yapılan iş (tutar ya da sözleşme yüzdesi), avans mahsubu (avans bakiyesini aşamaz), teminat, diğer kesinti, net. Taslak → onaylı → iptal; tahsilatı olan hakediş değişmez. Hakediş cariye yazmaz (borç kalemlerden doğar).
- **Tahsilat türü** (`ProjectCollection.type`): avans / hakediş / diğer; hakediş tahsilatı onaylı hakedişe bağlanır ve kalan neti aşamaz. Avans bakiyesi = avans tahsilatı − onaylı hakedişlerdeki mahsup.
- **Projeden fatura** (`lib/projectInvoice.ts`): `/fatura/yeni?proje=<id>` faturalanmamış satılan ürün ve işçilik gelirini PRJ: kaynağıyla, `&hakedis=<id>` onaylı hakedişin netini HK: kaynağıyla getirir (KDV hariç fiyat). Bu satırlar cariye ikinci kez yazılmaz, stoğu düşmez, TL olmak zorunda (`lib/linked-source.ts`). Kesimde hakedişin faturası bağlanır, iptalde çözülür. Aynı faturada aynı projenin kalemi ve hakedişi karışmaz.
- **Bağlı belgeler:** teklif, satış siparişi (proje seçimi formda), üretim fişi (`Production.projectId`), satın alma siparişi, satış faturası, irsaliye, masraf faturası ve defter gideri proje sayfasında tek listede. Masraf faturaları (MF) ve gelir-gider defterindeki proje giderleri maliyete "diğer" olarak eklenir (`lib/projectCosts.ts`); alış faturaları maliyet sayılmaz (malzeme maliyeti kalemden gelir).
- **Stok ayırma:** projeye ayrılan stok, projede ürün kullanılınca ondan düşer (kısmen kullanılan ayırma bölünür); proje tamamlandı ya da iptal yapılınca kalan ayırmalar serbest kalır.
- **Doküman:** proje sayfasında ek dosya (sözleşme, çizim, fotoğraf) `Attachments type="Project"`.
- **Proje raporu** (`/projeler/rapor`, Excel `/projeler/rapor/excel`): gider türü kırılımı, toplam gider, bütçe kalanı, gelir, kâr, onaylı hakediş, tahsil edilen, kalan borç, avans bakiyesi; durum, arama ve başlangıç tarihi süzgeci.
- **Satın alma siparişi** (`PurchaseOrder`, SAS sayacı, `/satin-alma`): tedarikçi, depo, teslim tarihi, proje, satırlar (KDV hariç). Stoğa ve cariye dokunmaz. "Gelen malın alış faturası" `/fatura/alis/yeni?siparis=<id>` kalanları PO: kaynağıyla getirir; işlenince teslim alınan miktar artar (açık / kısmi / tamamlandı), iptalde geri düşer; kalandan fazlası girilmez. Hiç mal gelmemişse düzenlenir, iptal edilir ya da silinir; kısmi sipariş kapatılır. Yetki: `purchase.manage`. Satın alma siparişi olan cari silinmez; toplu silmede müşteriler grubu siparişleri de siler.
- **Taslak / eksik:** silinen proje kalemi kullandığı ayırmayı geri getirmez. Projeye etiketlenmiş kart / banka hareketleri raporda yok. Satın alma siparişinden alış irsaliyesi açılmaz (yalnız alış faturası).
- Test: yerel demoda otomatik kodlu proje, bütçe, iki aşama, stok ayırma ve kullanımda düşme, aşamalı ve türlü kalemler, avans, mahsuplu ve teminatlı hakediş (aşan mahsup reddedildi), hakediş tahsilatı (aşan reddedildi), hakedişten ve kalemlerden fatura (cari ikinci kez yazılmadı, stok hareketi yok), fatura iptali hakediş bağını çözdü, satın alma siparişi → kısmi alış faturası (kısmi), fazla miktar reddedildi, fatura iptali geri aldı, proje kapanınca ayırma serbest kaldı, rapor ve Excel.

## Gelir ve gider (müşteri isteği 12, 2026-12-15)

- **Kategoriler** (`LedgerCategory`, `/finans/gelir-gider/kategoriler`): gelir ve gider türünde, ad + sıra + etkin. Tablo boşsa hazır 14 gider (personel, yemek, ulaşım, kira, elektrik-su-doğalgaz, araç ve yakıt, telefon-internet, pazarlama, sigorta, bakım-onarım, vergi-SGK, muhasebe-danışmanlık, kargo, diğer) ve 4 gelir kategorisi açılır (`lib/incomeExpense.ts` DEFAULT_CATEGORIES). Kullanılan kategori silinmez, pasife alınır; ad değişince bağlı masraf faturalarının "Gider kalemi" yazısı da değişir.
- **Kalem:** kategori (seçilmezse kalem adından anahtar kelimeyle tahmin, `guessCategory`), harcama tarihi (`date`), gider için araç (`Vehicle`). Eski serbest `category` alanı "Açıklama" olarak kaldı. Kredi kartı harcamasından açılan gider de tarih ve tahmini kategoriyle açılır.
- **Masraf merkezi:** zaten vardı (`CostCenter`, Ayarlar > Ödeme); kategoriler sayfasından bağlantı. Raporda masraf merkezi kırılımı.
- **Düzenli kalem:** "Bu aya aktar" artık kategori, etiket, araç, harcama tarihi ve proje dağıtımını da kopyalar (`copyRecurring`). Zamanlayıcı işi `gelirGiderTekrar` ayın ilk çalışmasında önceki ayın tekrarlanan kalemlerini açar (Setting `ledger.recurringMonth`; `ledger.autoRecurring` varsayılan açık, kategoriler sayfasından kapatılır). Demoda zamanlayıcı yalnız kur işini çalıştırır.
- **Fiş / belge görseli:** kalem sayfası `/finans/gelir-gider/<id>`, `Attachments type="LedgerItem"` (yetki `finance.incomeExpense`).
- **Projelere dağıtım** (`LedgerAllocation`): gider bir ya da birkaç projeye yüzdeyle dağıtılır (toplam ≤ %100, kalan genel gider); tutar değişince paylar yeniden hesaplanır. Proje maliyetinde (`lib/projectCosts.ts` → `ledgerProjectShares`) dağıtım varsa her proje kendi payını, yoksa tek proje etiketi tam tutarı görür. Gider dağıtılmış proje silinmez.
- **Gider bütçesi** (`LedgerBudget`, `/finans/gelir-gider/butce`): ay × gider kategorisi; gerçekleşen, kalan, kullanım yüzdesi; önceki aydan kopyala, yıl sonuna kadar uygula.
- **Rapor** (`/finans/gelir-gider/rapor`, Excel `/rapor/excel`): günlük (ayın günleri), aylık (yılın ayları), yıllık (son 5 yıl); kategori ya da masraf merkezi kırılımı, önceki dönemle (önceki ay / yıl) yan yana ve bütçe farkı. Kaynak: defter kalemleri + işlenmiş masraf faturaları (KDV dahil, dövizli olan kurla TL). Kalemin günü: harcama tarihi, yoksa son ödeme, yoksa ödendiği gün (o ay içindeyse), yoksa ayın 1'i.
- **Masraf faturası:** "Gider kalemi" önerileri tanımlı gider kategorileri; yazılan ad bir kategoriyle eşleşirse `Invoice.ledgerCategoryId` bağlanır.
- **Bilinçli fark:** aylık gelir / gider ekranındaki "ay sonu kalan" masraf faturalarını katmaz (cariye borç yazılırlar); ekranda bilgi satırı olarak gösterilir, raporda giderlere dahildir. Aynı gider hem defterde hem masraf faturası olarak girilirse raporda iki kez sayılır.
- **Taslak / eksik:** personel maaş / SGK gideri personel kartına bağlı değil (bölüm 13). Raporda iş / satış kârı yok (Kâr / Zarar ekranında).
- Test: yerel demoda adından kategori tahmini (Ofis kirası → Kira, Faiz geliri), iki projeye %50 + %30 dağıtım ve proje sayfasında pay, %120 reddedildi, bütçe kaydı ve negatif tutar reddi, önceki aydan bütçe kopyası, tekrarlanan kalemin kategori ve tarihle aktarımı, kategori ekleme / aynı ad reddi / silme, otomatik açılma ayarı, fiş görseli yükleme, günlük / aylık / yıllık rapor, masraf merkezi kırılımı ve Excel.

## Üst üste binme kontrolü (müşteri istekleri sonu, 2026-12-15)
- Gelir / gider raporu artık şunları da sayar: banka / kasa fişiyle girilen gider, banka masrafı, komisyon, faiz (gelir ve gider), POS komisyonu, kredi faizi ve dosya masrafı, kredi kartı faiz / masrafı (kaynak BANKA, kategori "Banka masrafı ve faiz"; GIDER fişi açıklamasından kategori tahmin edilir) ve personel kartı maliyetleri.
- Gelir-gider listesine gider girerken aynı ay aynı tutarda (±1 TL) masraf faturası, banka / kasa fişi ya da aynı adlı kalem varsa, Personel kategorisinde kalem girilirken personel kartlarından maaş yazılmışsa ya da seçilen projede aynı tutarda masraf / taşeron kalemi varsa kayıt durur; "Ayrı bir gider, yine de kaydet" işaretlenirse kaydedilir. Ay sayfası ve rapor "Olası çift kayıt" uyarısı gösterir.
- POS komisyonu: işlenmiş bir dönemle çakışan dönem (örn. 1–15 sonra 1–31) reddedilir. Peşin oran yalnız POS kartında; taksit oranı 2–36 (eski 1 taksit tanımı yok sayılır).
- Kredi kartı ekstre aktarımı elle girilmiş aynı gün (±1) aynı tutarlı hareketi atlar.
- Proje faturası: bir proje ya kalemleriyle ya hakedişleriyle faturalanır; biri kesildiyse öteki engellenir.
- Bakım sözleşmesine bağlı iş emrinde, sözleşme bedeli cariye ayrıca yazıldığı için ücret girilmemesi uyarısı.
- Araç deposunun plakası Araçlar listesinden önerilir. Kâr / Zarar ve Gelir / gider raporu neyi kapsadıklarını yazar. Personel kartı hak formunda prim / masraf / maaş tekrarına karşı not.
- Açık kalanlar (kullanıcı kararı ya da büyük iş): banka ekstre aktarımında POS'un brüt çekimi ile valör günü gelen net tutar eşleşmez; cari tahsilat Alacaklar listesindeki işi kapatmaz; proje masraf kalemi gelir-gider raporuna girmez (proje kârı ay sayfasında ayrı); dövizde USD ve diğer kurlar ayrı tablolarda; zimmet stoktan düşmez.

## Personel (müşteri isteği 13, 2026-12-15)
- Yeni menü **Personel** (yetkiler: hr.view görür, hr.manage kart/izin/zimmet/departman, hr.salary maaş ve ödemeler). Şema `0030_personel.sql`: Department, Employee, EmployeeSalary, EmployeeMovement, LeaveRecord, AssetAssignment.
- Personel kartı: sicil, departman, görev, şube, giriş hesabı (kullanıcıya bağlanırsa hakedişleri de görünür), iletişim, acil durum kişisi, giriş/çıkış tarihi, banka, IBAN (TR + 24 hane kontrolü), yıllık izin hakkı ve devreden izin, özlük belgeleri (dosya eki).
- Maaş geçmişi (net/brüt, geçerlilik tarihi, SGK işveren payı). Ayın toplu maaş tahakkuku (aynı ay ikinci kez yazılmaz). Prim, ek ödeme, personel masrafı, fazla mesai (saat × ücret).
- Ödeme ve avans kasadan/bankadan CashMovement ile çıkar (PERSONEL_ODEME / PERSONEL_AVANS); silinince DUZELTME ile geri alınır. Avans mahsubu açık avansı aşamaz; mahsubu yapılmış avans silinemez.
- İzin: yıllık / mazeret / raporlu / ücretsiz; çakışan izin ve kalan haktan fazla yıllık izin reddedilir; gün boşsa hafta içi günleri sayılır (İstanbul gününe göre). İzinler sayfası yıl bazında hak/kullanılan/kalan ve bugün izinde olanlar.
- Zimmet: seri no başka personelde açıkken (büyük/küçük harf fark etmez) verilemez; iade tarihiyle kapanır.
- Maaş ve ödemeler (ay, personel, tür süzgeci, Excel) ve Personel raporu (personel başına aylık maliyet, açık avans / ödenecek, Excel).
- Personel maliyeti gelir / gider raporuna Personel kategorisinde kendiliğinden girer; gelir-gider ay sayfasında bilgi satırı var.
- Maaş ayrıca gelir-gider kalemi olarak da girilirse Personel kategorisindeki kalem "Olası çift kayıt" uyarısıyla durur (üst üste binme kontrolü). Resmî tatiller izin gününden elle düşülür. Bordro (brütten nete vergi hesabı) ve SGK e-Bildirge yok; işveren payı elle girilir.

## Hata taraması ve güvenlik (müşteri istekleri sonu, 2026-12-15)
- Banka / kasa fişi: cari seçili fiş kasa sayfasından ya da cari sayfasından geri alınınca öteki taraf "Geri alındı" görür, ikinci kez geri alınamaz; fişin masraf satırı da birlikte geri alınır. Kart ödemesi, kredi ve POS komisyonu yalnız kendi sayfasından geri alınır.
- Ters kayıtlar (IADE) asıl hareketin para birimi, kuru, masraf merkezi, proje, şube ve personel etiketini taşır (`reversalData`, lib/bank.ts).
- Dövizli hesapta fişin ve masraf satırının kuru yazılır (gelir-gider TL karşılığı doğru çıkar). Personel ödemesi dövizli hesaptan ve kredi kartından yapılmaz.
- Cari tahsilat iadesi cari satırına bağlanır; o satır silinince iade ve kasadan çıkan para birlikte geri alınır.
- Kredi taksit planı 31'inde başlarsa kısa aylarda ayın son gününe düşer (İstanbul günü).
- Banka ve kredi kartı ekstre aktarımı: aynı gün, aynı tutar ve açıklamalı iki gerçek satır ikisi de eklenir; aynı dosya tekrar yüklenince eklenmez.
- Yalnız hakedişle yürüyen (gelir kalemi olmayan) projenin hakediş faturası cariyi borçlandırır; gelir kalemi olan projede borç kalemlerden gelir.
- İrsaliyede sipariş genel indirimi KDV dahil toplama göre dağıtılır (fatura ile aynı); projeden irsaliye fiyatı KDV hariç ve ürünün KDV oranıyla gelir.
- Sipariş ayırması teslim gününün sonuna kadar, fiyat listesi bitiş gününün sonuna kadar, elle ayırma seçilen günün sonuna kadar (İstanbul) geçerli. Proje aşaması, sözleşme bakım işi ve fire raporunda "bugün" İstanbul günü.
- Seri / lot izlenen üründe stok seviyesi numarasız düzeltilemez / silinemez. Sayım fişi, irsaliye iptali ve sipariş iptali iki kez basılınca ikinci kez işlenmez.
- Bakım sözleşmesi işi yeniden açılır ya da silinirse sözleşmenin gelecek bakım tarihi ve açık hatırlatması geri gelir. Garantili kalemde girilen fiyat liste fiyatı olarak saklanır.
- Güvenlik: tahsilat iadesini yalnız kasa (satış) yetkisi olan kullanıcı yalnız iptal edilmemiş mağaza satışının tahsilatında yapar. Yüklenen dosyalar kaydı görme yetkisine göre verilir (personel, cari, çek, gider, banka, proje, sevk, cihaz eki; iş emri fotoğrafı, imzası ve eki yalnız o işi görebilene); kişisel ve mali belgeler tarayıcıda saklanmaz. Dosya eki yalnız var olan ve görülebilen kayda eklenir.
- Müşteri imzası: silmek için işi görebilmek, yapılmış işte tamamlama yetkisi gerekir; eski imza dosyası kanıt olarak saklanır. Personel banka / IBAN'ı yalnız maaş yetkisiyle değişir, değişiklik denetim kaydına (son 4 hane) yazılır. Başka müşteriye / partnere özel fiyat listesi bağlanamaz. e-Fatura durum sorgusu ve gelen fatura çekme yalnız fatura kesme / satın alma yetkisiyle. Başarı yönlendirmesi yalnız site içine. Mutabakat bağlantısı 90 gün sonra kapanır.
- Test (yerel demo): teknisyen ve satış kullanıcısıyla personel sayfaları ve Excel'i yönlendirildi; başkasının dosyası 404, kendi işinin imzası açıldı; satış kullanıcısının iş emri tahsilatını iade etmesi reddedildi; görmediği işin imzasını silme reddedildi; dövizli fiş ve masrafına kur yazıldı; cariden geri alınan fiş kasadan ikinci kez geri alınamadı; ekstrede aynı iki satır eklendi, tekrar yüklemede eklenmedi; dövizli hesaptan personel avansı reddedildi; güvenlik birim testleri geçti.
- Açık kalanların düzeltilmesi (2026-12-16):
  - Sipariş satırları sevk / faturada işlem sonuna dek kilitlenir (`bumpOrderLines`, `SELECT … FOR UPDATE`); aynı satırı aynı anda sevk eden ya da faturalayan ikinci belge güncel miktarla yeniden denetlenir, kalan aşılırsa işlemi geri alınır.
  - Satış faturasında stoğu faturadan düşen satır (elle eklenen ya da siparişten gelen) seri / lot izlenen üründe numara ister (`serials`, fatura formunda alan). Kesimde numaralar depodan çıkar (iade faturasında girer), fatura iptalinde geri gelir; iade faturasıyla giren numara sonradan çıkmışsa iptal durur. Fatura iptali iki kez basılınca ikinci kez işlenmez.
  - Ekstre ve belge (teklif, sipariş, servis formu, fatura) bağlantıları "Gönderilen bağlantıları iptal et" ile süreleri dolmadan kapatılır. Şema değişmedi: kayıt başına sürüm Ayarlar tablosunda (`paylasim-surum:<kapsam>`, lib/share-revoke.ts), bağlantı sürümü taşır.
  - Dış adrese istek (SMS, santral, e-Fatura, sanal POS, ses kaydı) bağlantı anında çözülen adresi yeniden denetler ve o adrese bağlanır (`pinnedRequest`, lib/net.ts): adres denetimden sonra yerel ağa çevrilemez (DNS rebinding).
  - Test (yerel demo): bir belge satırı kilitliyken kesilen fatura bekledi, sonra "siparişte kalan 0" ile reddedildi ve hiçbir satırı yazılmadı; seri numarasız ve depoda olmayan seriyle fatura reddedildi, K6, K7 ile kesilen fatura stoktan 2 adet ve iki seriyi düştü, iptalde ikisi geri geldi; iptal edilen ekstre ve teklif bağlantısı açılmadı, yeni bağlantı açıldı; başkasının işini göremeyen teknisyen iş emri bağlantısını iptal edemedi; güvenlik birim testleri (10) geçti.
- Yarım kalan müşteri maddeleri (2026-12-16, şema adımı 0031):
  - Alış faturaları Excel'e aktarılır (liste süzgeciyle aynı). Teklifler listesinde "Onaylı, faturalanmamış" görünümü.
  - Satış siparişinden iade faturası ("İade faturası" düğmesi; satır kaynağı `SOR:`): faturalanmış ve iade edilmemiş miktar kadar, `returnedQty` iade faturası kesilince artar, iptalde düşer.
  - Servis takvimi (İş emirleri > Takvim): ay görünümü, randevu yoksa plan tarihi; listedeki süzgeçler ve görme yetkisi geçerli.
  - Kredi kartı harcaması alış / masraf faturasına bağlanır (kart ekstresinde "Fatura no" ile; belge no, tedarikçi fatura no ya da e-Fatura no). Alış faturası sayfasında "Kredi kartıyla ödendi" kutusu.
  - Satır iskontosu yazıyla: `10`, `10+5` (zincir), `50 TL`, `10+50TL` (lib/discount.ts); eşdeğer yüzde sunucuda yeniden hesaplanır, anlaşılmayan yazı reddedilir.
  - Taksitli vade: satış ve alış faturasında taksit sayısı (2–36) ve aralığı (1–12 ay). Cari hesaba her taksit kendi vadesiyle ayrı satır yazılır ("Taksit 1/3"), kuruş farkı son taksitte (lib/duePlan.ts).
  - Seri / lot: alış faturasında (işlenince depoya girer, iadede çıkar; iptalde sonradan çıkan numara varsa durur), mağaza satışında (satış deposundan çıkar, satış iptalinde geri gelir) ve iş emri ürün kaleminde (teknisyenin aracında olmalı; kalem silinince geri gelir).
  - İkinci birim: üründe ikinci birim tanımlıysa satış ve alış faturası satırında ikinci birimle miktar girilir (ör. 2 kutu = 24 adet); sunucu çarpanı üründen denetler.
  - Satın alma siparişi satırları alış faturasında kilitlenir; fazla teslim reddedilir.
  - Test (yerel demo): 2 kutu (24 adet) seri izlenen ürün, 10+5 iskonto (%14,5) ve 3 taksitle alış faturası işlendi, cariye 3 × 820,80 ayrı vadeyle yazıldı, 24 seri depoya girdi; depoda olmayan seriyle satış reddedildi, iki seriyle satış tamamlandı, iptalde seriler geri geldi; sipariş faturası 2 taksitle kesildi, sipariş iadesi tüm faturalanan miktarı geri aldı, ikinci iade "iade edilebilecek miktar yok" dedi, iade iptalinde miktar sıfırlandı; kart harcaması bağlandı, olmayan numara reddedildi, bağ kaldırıldı; araçta olmayan seri iş emrine eklenemedi, araçtaki eklendi, aynı seri ikinci kez eklenemedi, kalem silinince geri geldi; takvim ve Excel açıldı, teknisyen alış Excel'ine giremedi; güvenlik (10) ve e-Fatura (24) testleri geçti.
- Teklif e-postası (8b.11, kullanıcı onayıyla nodemailer 10.6.7 eklendi): Ayarlar > Entegrasyonlar > E-posta (SMTP) açıkken teklif sayfasındaki "Gönder" teklifi PDF ekiyle yollar, yanıt adresi gönderen kullanıcının e-postası; taslak teklif "Gönderildi" olur, gönderim geçmişine yazılır. Kapalıyken istek yalnız kaydedilir. SMTP bağlantısı denetlenen IP'ye kurulur, TLS sertifikası sunucu adına göre doğrulanır, yerel ağ adresi reddedilir (geliştirmede ALLOW_PRIVATE_INTEGRATION_HOSTS=1); konu satırına satır sonu girmez (lib/mailCore.ts, lib/mail.ts).
  - Test: yerel deneme SMTP sunucusuyla teklif PDF ekiyle gitti; yanlış şifre, sertifika uyuşmazlığı, geçersiz alıcı ve yerel ağ adresi reddedildi; kapalıyken yalnız kayıt düştü.
- Hesap gerektiren (açık): e-Fatura iptali ve e-İrsaliye entegratör hesabı / başvuru programı olmadan yazılmadı.

## Mağaza satış (08)

- **Yapıldı:** `/satis/yeni` mağaza satışı: "Stok şu depodan düşer: …" (kullanıcının şubesine bağlı merkez / şube deposu, yoksa ana merkez depo); müşteri ara, "Perakende müşteri", "Yeni müşteri" (kayıttan sonra satışa döner; sepet telefonda / tarayıcıda saklandığı için korunur); "Barkodu okutun ya da ürün / hizmet adını yazın" (barkod veya stok kodu tam eşleşirse Enter ile eklenir; hizmetler de eklenir); sepette miktar (+/−), birim fiyat, indirim (TL), tutar, sil; depodaki miktar yetmiyorsa kırmızı uyarı ama satış yapılır (depo eksiye düşer); cihaz ürünlerinde "Müşterinin cihazlarına ekle". Sağ panel: Toplam (KDV dahil), Tamamı nakit / Tamamı kart (POS yoksa pasif) / Havale, "+ Parçalı ödeme ekle", Alınan, Kalan (müşteri borcu), Satıcı primi, Not, "Satışı tamamla". Müşteri kartında "Satış yap".
- Kurallar: nakit merkez kasaya, kart POS'un bankasına, havale seçilen bankaya; ödenmeyen kısım müşteri borcu olarak Müşteri borçları listesine düşer; perakende müşteriye borç bırakılamaz; alınan toplamdan fazla olamaz. Satıcı primi (SATICI_PRIMI) ve ürün kartındaki satış primi (SATIS_PRIMI × adet) satıcıya bekleyen hakediş olarak yazılır.
- `/satis` listesi: "Bugünkü satış (adet)" ve "Müşterilerde kalan bakiye" kutuları; Tümü / Bugün / Kalan bakiyesi olan / İptal edilen sekmeleri.
- `/satis/<id>`: Fiş yazdır (80 mm fiş sayfası, yeni sekmede yazdır penceresi açılır), Montaj iş emri aç (hizmet, teknisyen, tarih; satıştan eklenen cihaz ve müşterinin ana adresiyle; sonra "Montaj işi #…" bağlantısı), Yeni satış. Ödemeler kutusu ve "Kalan bakiyeyi tahsil et". "Satışı iptal et" (yetkiyle, neden zorunlu): montaj işi varsa önce o iptal edilmeli; faturası varsa "faturayı ayrıca iptal / iade edeceğim" kutusu istenir; ürünler depoya döner, ödemeler iade hareketiyle kasadan / bankadan düşer, satıştan eklenen (iş emri bağlanmamış) cihazlar ve bekleyen primler silinir.
- Şemaya eklenenler: SaleLine.productId isteğe bağlı oldu, serviceId ve name eklendi (sepete hizmet eklenebilsin diye); Sale.warehouseId, Sale.sellerBonus.
- **Taslak / eksik:** Barkod okuyucu klavye gibi çalışan okuyucular için (yazıp Enter); kamerayla okuma yok. Fiş mali fiş değil. Ödenmiş prim iptalde geri alınmıyor (işlem geçmişine not düşülür).
- **Tahmin:** "Cihaz kategorisi": belgede kategorinin nasıl işaretlendiği yok; kopyada kategori adında "cihaz" geçen ürünler cihaz sayılıyor. Miktar 2 ise müşteri kartına 2 cihaz eklenir. Satıştaki fiyat KDV dahil gösterilir; ürün kartında KDV hariç fiyat varsa KDV eklenerek gelir. Satış numarası yıl + 4 hane.

## Cihaz kiralama (09)

- **Yapıldı:** `/kiralama` listesi: "Aktif sözleşme", "Bu ay beklenen kira", "Bu ay tahsil edilen", "Geciken ödemeler" kutuları; Aktif / Geciken ödeme / Bakımı gelen / Süresi bitecek / Kapalı / Tümü sekmeleri; müşteri adı, telefon, sözleşme no, cihaz adı ve seri no ile arama. `/kiralama/taksitler`: bu ay, geciken, önümüzdeki 30 gün, bu ay ödenen taksitler ve her satırda "Tahsil et".
- `/kiralama/yeni` "Yeni kiralama sözleşmesi": müşteri seç (müşteri kartındaki "Kiralama sözleşmesi ekle" müşteriyi seçili açar); kiralanan ürünler listeden ya da "Listede yok, elle yaz", seri no, adet, birden çok satır; başlangıç (bugün), süre (12 ay), ödeme günü (bugünün günü), aylık kira, depozito, bakım aralığı (6 ay), not; sağda canlı özet (taksit sayısı, ilk ve son ödeme, toplam kira). Taksitler sözleşmeyle birlikte oluşur.
- `/kiralama/<id>`: sözleşme bilgileri, ürünler, taksit tablosu (Ödenmedi / Kısmi / Ödendi / Gecikti), her taksitte "Tahsil et"; "Tahsilat al" (tutar, tarih, nakit / kart + POS / havale + banka); tahsilat listesi ve "Sil" (geri al); "Süreyi uzat" (aynı tutar ve günle yeni taksitler); "Sona erdir" / "İptal et" ("Vadesi gelmemiş ve hiç ödenmemiş taksitleri sil" kutusu, varsayılan işaretli); kapalı sözleşmede "Yeniden aktif yap"; tahsilatı ve bakım işi olmayan sözleşmede "Sözleşmeyi sil"; "Bakım iş emri aç" (hizmet, teknisyen, tarih; tarih sıradaki bakım tarihiyle dolu gelir); bağlı bakım iş emirleri; düzenleme (ürünler, depozito, bakım aralığı, not).
- Kurallar: tahsilat önce seçilen taksite, artanı en eski ödenmemiş taksitlerden başlayarak yazılır; ödenmemiş toplamdan fazlası alınamaz; nakit merkez kasaya, kart POS'un bankasına, havale seçilen bankaya. Tahsilat silinince taksitlerden geri düşülür ve kasaya / bankaya eksi (iade) hareket yazılır. Yetkiler: sözleşme açma, düzenleme, uzatma ve bakım işi "Kiralama sözleşmeleri"; tahsilat, kapatma ve silme "Kiralama: bitir / sil / tahsilat".
- Şemaya eklenenler: RentalPayment (tahsilat ve taksitlere dağılımı), RentalContract.endedAt / createdById, CANCELLED durumu, WorkOrder ile sözleşme bağı.
- **Taslak / eksik:** Sözleşme yazdırma / PDF yok. Depozitonun alınması ve iadesi kasaya işlenmiyor, yalnız kayıtlı. Aylık tutar, süre ve ödeme günü sözleşme açıldıktan sonra değiştirilemiyor (süre uzatılabiliyor). Kiralanan cihaz stoktan düşülmüyor.
- **Tahmin:** Sözleşme numarası 1001'den başlayan sıra. İlk vade: başlangıç ayındaki ödeme günü, o gün başlangıçtan önceyse sonraki ay; ay kısa ise ayın son günü. "Gecikti" vadesi geçmiş ve tam ödenmemiş taksit için hesaplanır, kaydedilmez. Sıradaki bakım = başlangıç + (açılan bakım işi sayısı + 1) × bakım aralığı. "Bakımı gelen" sekmesi 15 gün içinde bakımı gelenleri, "Süresi bitecek" 60 gün içinde bitenleri gösterir.

## Projeler (06)

- **Yapıldı:** `/projeler` listesi: "Toplam gelir", "Toplam gider", "Kâr", "Kalan borç" kutuları; proje ya da müşteri adıyla arama, durum süzgeci (Devam ediyor / Tamamlandı / İptal); sütunlar proje, müşteri, başlangıç, durum, gelir, gider, kâr, kalan borç. `/projeler/yeni`: canlıdaki gibi ana müşteri araması, "Ör. Antalya otel tesisat işi", başlangıç (bugün), bitiş, "Yapılacak işler, adres, yetkili kişi, notlar…", Vazgeç / "Projeyi oluştur"; müşteri kartındaki "Proje oluştur" müşteriyi seçili açar.
- `/projeler/<id>`: gelir / gider / kâr / kalan borç kutuları; kalem tablosu; tür seçici ile "Satılan ürünü ekle" (ürün, "Hangi depodan düşsün?", adet, birim satış fiyatı; boşsa ürünün satış fiyatı), "Kullanılan ürünü ekle" (ücretsiz, stoktan düşer), "İşçilik ekle", "Masraf ekle", "Taşeron ekle" (firma / kişi adı zorunlu); hepsinde tarih ve not; masraf ve taşeronda "Ödendi (kasadan / bankadan düşsün)" ve "Nereden ödendi?". Ödenmemişte "Ödenmedi · öde" → kaynak → "Ödendi"; ödenmişte "Geri al" (para kasaya / bankaya döner). Tahsilatlar: tutar, tarih, "Nereye girdi?" (kasa / banka), not ("1. hakediş"). "Proje bilgileri ve detaylar": ad, tarihler, durum, detay → Kaydet.
- Silme ("Proje ve proje kalemi sil" yetkisi): kalem silinince ürün depoya döner, ödendiyse para geri girer; tahsilat silinince tutar kasadan / bankadan düşülür; proje yalnız kalemsiz ve tahsilatsızsa silinir.
- Şemaya eklenenler: ProjectItem.paidFromBankId / createdById / createdAt; ProjectCollection.cashboxId isteğe bağlı oldu, bankAccountId / createdById / createdAt; Project.createdById. Kasa hareketi türü "Proje gideri".
- **Taslak / eksik:** Proje kodu (ör. SNK-01) otomatik verilmiyor. Proje kalemleri müşteri borç / alacak listesine (Alacaklar) eklenmiyor; kalan borç yalnız proje sayfasında. Proje çıktısı / PDF yok.
- **Tahmin:** Belgede "?" ile bırakılan nokta: satılan ürünün alış maliyeti de gider sayılıyor (kâr = satış − maliyet). Ürün maliyeti ürün kartındaki alış fiyatı (eklendiği an). Kalan borç = gelir − tahsilat. Masraf ve taşeronda tutar × miktar gider.

## Fatura (12)

- **Yapıldı:** `/fatura` → `/fatura/kesilecek` "Fatura kesilecekler": iş emrinde "Faturalanacak olarak işaretle" ve mağaza satışında "Fatura kesilecek" ile işaretlenenler; "İş no, müşteri, iş…" araması; "<n> iş · ₺<toplam>"; satırda "Fatura kes" (taslağı varsa "Taslağı aç") ve "Faturalanmayacak"; seçip "Seçilenleri faturalandır" (yalnız aynı müşteri birleşir). e-Fatura ayarı kapalıysa fatura kesilemez.
- `/fatura/yeni` "Yeni e-Fatura": kayıtlı müşteri ara ya da "Alıcıyı elle yaz" (fatura kesilince bu bilgilerle yeni müşteri oluşur); Alıcı (ad / unvan, vergi no / TC kimlik no, vergi dairesi, adres), Fatura bilgileri (Satış / İade / İstisna / Tevkifat / İhraç kayıtlı, "Stoktaki ürünler bu depodan düşer"), Mal / hizmet (ürün seç, "Satır ekle", miktar, KDV hariç birim fiyat, KDV %, indirim %, canlı toplamlar) → "Taslak olarak kaydet". İş emrinden ve satıştan açılınca kalemlerle dolu gelir.
- `/fatura/<id>`: "Önizleme" / "Görüntüle" / "PDF indir" (sunucuda üretilen PDF; taslakta TASLAK, iptalde İPTAL EDİLDİ yazar; resmi belge değildir), "Düzenle", "Taslağı sil"; "Alıcı bilgilerini ve tutarları kontrol ettim" → "Faturayı kes (e-Fatura)" ya da "(e-Arşiv)" (alıcının vergi no'su GİB listesindeyse e-Fatura). Kesilmiş e-Arşivde onay kutusu + "e-Arşiv iptal et"; e-Fatura'da "İptal olarak işaretle"; hatalıda "Kapat". İptalde bağlı iş emirleri / satışlar yeniden kesilecekler listesine döner.
- `/fatura/taslaklar`, `/fatura/giden` (e-Fatura), `/fatura/e-arsiv`: canlıdaki sütunlar, "Alıcı, fatura no, vergi / TC no" araması, Tümü / Gönderilen / Hatalı / İptal, TEST etiketi, "Ortam: TEST / CANLI". `/fatura/diger`: elle fatura no girilen iş emirleri ve satışlar, üstte Ödeal onayı bekleyenler. Mağaza satışı sayfasına "Fatura" kartı (Fatura kesilecek / Faturalanmayacak / elle fatura no / Fatura kes). Müşteri kartındaki faturalar listesi faturaya bağlandı.
- Şemaya eklenenler: Invoice'a alıcı bilgileri, ortam, depo, hata mesajı, iptal tarihi, hazırlayan, son değişiklik; Sale.invoiceStatus ve externalInvoiceNo.
- **e-Fatura bağlantısı (2026-12-12, `lib/einvoice/`):** Ayarlar > Entegrasyonlar > "e-Fatura / e-Arşiv". Kapalı: fatura kesilmez. **PASİF** (demonun varsayılanı): dışarıya istek gitmez, kesim taklit edilir (TST + yıl + 9 hane, sağlayıcı SİMÜLASYON). **AKTİF**: sağlayıcı BirFatura (REST/JSON) ya da EDM (SOAP); "Entegratörün test ortamı" işaretliyse sağlayıcının test sunucusu. Firma bilgileri Ayarlar > Genel'den gelir. Şifreler `DATA_KEY` ile şifreli; adresler https olmak zorunda. "Bağlantıyı test et" giriş + kontör sorgular.
- Kesim ve gönderim ayrı: "Faturayı kes" önce Sonka'da keser (cari, stok, iş emri / satış işaretleri), sonra gönderir. Gönderim ya da ağ hatası kaydı geri almaz; hata faturada yazar, liste "Hatalı" sekmesinde "Gönderilemedi" görünür. "Yeniden gönder" önce aynı ETTN ile durum sorar, sonra gönderir. "Durumu sorgula", "Resmi PDF" ve "UBL XML" sağlayıcıdan gelir. Alıcının e-Fatura mükellefi olup olmadığı sağlayıcıya sorulur ve `GibTaxpayer`'da saklanır; ağ hatasında saklanan bilgi kullanılır, yoksa kesim kayıt açmadan durur. GİB numarasını BirFatura verir; EDM canlıda `EFATURA_NO` / `EARSIV_NO` sayaçları (EFT / ARS, yıllık, 9 hane; seri önekleri EDM'deki tanımla aynı olmalı). Gönderilmiş canlı fatura, entegratör portalında iptal edildiği onaylanmadan Sonka'da iptal edilmez.
- Gelen faturalar (`/fatura/gelen`): AKTİF'te "…'dan yenile" son 3 ayı çeker (ETTN ile tekrar eklemez); Ticari senaryoda 8 gün içinde Kabul / Red (red nedeni zorunlu); PDF / XML. Gelen fatura cari ve stoğa işlenmez.
- Eksik / doğrulanmadı: Kullanıcının kendi ERP'siyle (kadir) karşılaştırıldı (2026-12-12): BirFatura uç, canlı adres ve alan adları ile EDM öğe sırası, kontör sorgusu, hata öğesi ve e-Arşiv işareti aynı. BirFatura satırları kadir'deki gibi barkod, birim indirim tutarları ve her satırda `discountIsPercentUnit: 1` taşır. BirFatura test adresi bilinmiyor: ayarda boşsa test ortamında gönderim yapılmaz. EDM gelen fatura yanıtı fatura no ve `CREATERETURNINVOICE=false` gönderir. Doğrulanmadı: EDM SOAPAction (kadir WSDL'den alıyor), `CREATERETURNINVOICE` öğesinin yeri, KDV %0 istisna kodu (kadir yazmıyor; Sonka 351 yazar, ayardan değişir). Testler yalnız sahte yanıtla yapıldı (`npx tsx scripts/efatura-test.ts`, 18 test). Ödeal cihazına gönderme ve GİB listesi toplu indirme yok. Yazdırılan Sonka sayfası resmi belge değil; resmi PDF sağlayıcıdan iner.
- **Müşteri isteği (2026-12-15) fatura tanımları ve e-belge:** Ayarlar > Fatura tanımları (`/ayarlar/fatura-tanimlari`): KDV oranları, istisna kodları, tevkifat kodları (oranıyla) tek yerde (`TaxCode`); ürün kartında varsayılan istisna / tevkifat kodu. Faturada para birimi ve kur (TCMB), genel iskonto (yüzde ya da tutar), satırda istisna / tevkifat kodu ve GTİP, proje, masraf merkezi, gider türü, sayaç; ihracat bilgileri (teslim şekli, taşıma, ülke; GTİP zorunlu, TL dışı para birimi zorunlu). Kesilen dövizli faturanın cari kaydı TL + döviz tutarıyla yazılır. Kesilmiş dövizli faturadan "Kur farkı faturası" (bir kez), "İtiraz" kaydı, liste süzgeçleri (itiraz, döviz). `/fatura/satislar` tüm satış faturaları, `/fatura/kdv-raporu` dönem KDV raporu (satış / alış oran kırılımı, tevkifat, istisnalar, ödenecek KDV, Excel). PDF ve yazdırma: iskonto, tevkifat, kur, TL karşılığı, seçilen banka hesapları, renk, logo, alt yazı (Ayarlar'daki fatura görünümü; banka seçimi artık dizi olarak saklanıyor). Alış ve masraf faturasında da döviz, kur ve tevkifat. Gelen e-Fatura: Tümü / Yanıt bekleyen / Alışa aktarılmayan sekmeleri; "Alışa aktar" entegratördeki UBL'den satırları okuyup alış taslağı açar (okunamazsa tek satır), tedarikçi yoksa vergi numarasıyla açar, aynı fatura iki kez aktarılmaz. Kesilen e-belgenin XML ve PDF'i GİB onayından sonra sunucuda arşivlenir. UBL: tevkifat (WithholdingTaxTotal), istisna kodları, döviz kuru (PricingExchangeRate), IBAN (PaymentMeans 42), İHRACAT profili (GTB alıcısı, teslim şartı, GTİP); BirFatura bunlarda UBL ile gönderir.
- **Fatura tasarımı (müşteri isteği 6a.5 / 6a.6, 2026-12-15):** Ayarlar > Fatura tasarımı (`/ayarlar/fatura-tasarimi`, `settings.general`): şablon (klasik, çizgili tablo, sade), yazı boyutu, renk, logo solda / sağda / yok ve boyutu, başlık, firma bilgisinin altına not, açılıp kapanan sütunlar (sıra, ürün kodu, indirim, KDV oranı, KDV tutarı) ve alanlar (belge no, tip, ETTN, kur ve TL karşılığı, son ödeme, "Yalnız …" tutar yazıyla, not, banka hesapları, teslim eden / teslim alan imza alanı), alt not, banka hesapları. Sağda kaydetmeden yenilenen PDF önizlemesi (örnek, dövizli örnek ya da son kesilen fatura). PDF ve yazdırma sayfası aynı modelden (`lib/invoiceView.ts`) çizilir. Renk / logo / alt not / bankalar eski anahtarlarda, gerisi `invoice.design` ayarında. Fatura tanımları sayfasındaki eski görünüm kartı bu sayfaya taşındı.
- e-Fatura / e-Arşiv görünümü: tasarımdan XSLT 1.0 üretilir (`lib/einvoice/xslt.ts`; logo png / jpg ve 300 KB altıysa gömülü). "XSLT dosyasını indir" entegratör portalına yüklemek için; "Örnek e-Faturayı bu şablonla aç" tarayıcıda örnek UBL'i bu şablonla gösterir. "Kesilen faturaya bu tasarımı göm" açıksa UBL'e `AdditionalDocumentReference` (DocumentType XSLT, base64) eklenir ve BirFatura da UBL ile gönderir. Doğrulanmadı: entegratör / GİB doğrulayıcısı gömülü şablonu kabul ediyor mu; ilk fatura test ortamında kesilmeli. "Yalnız …" satırı ve imza alanı yalnız Sonka çıktısında, XSLT'de yok.
- **Doğrulanmadı (2026-12-15):** UBL'deki tevkifat, kur, PaymentMeans ve ihracat bölümleri GİB şemasıyla ve gerçek entegratörle denenmedi (yalnız `scripts/efatura-test.ts`, 21 test). GTB vergi numarası bilinen değer, doğrulanmadı. Demoda test: tevkifatlı USD satış (kesim, cari TL + USD), kur farkı faturası, itiraz, PDF, KDV raporu, tevkifatlı EUR masraf faturası, ihracat taslağı ve kuralları, gelen faturayı alışa aktarma.
- **Tahmin:** İş emri ve satış fiyatları KDV dahil sayılıp faturaya KDV hariçe çevrilerek aktarılıyor (ürünün KDV oranıyla, hizmette %20). Satış satırındaki TL indirim yüzdeye çevriliyor. İptal edilen faturanın işleri yeniden "Faturalanacak" oluyor. GİB listesi boşken test kesimi e-Arşiv sayılıyor.

## Santral ve SMS (15)

- **Yapıldı:** Menüde Santral altında sekmeler. `/santral` "Bugünün aramaları": Bugün gelen / cevapsız / giden / konuşma, "Geri aranacak (son 7 gün)" kutusu, "Son aramalar" (son 15). `/santral/aramalar`: Başlangıç, Bitiş, Yön, Durum (cevaplanan, cevapsız, ses kaydı olan, kayıtlı müşteri, kayıtsız numara), Personel, Hat, Müşteri / numara; özet şeridi; arama sayfasında kime çaldı, kim açtı, süreler, "Müşteri olarak ekle" / "Yeni iş emri", Konu (Arıza, Randevu, Fiyat sordu, Şikayet, Ödeme, Bilgi / diğer) + not. `/santral/geri-ara`: son 7 günün cevapsız gelen aramaları, bekleme süresi (30 dk üstü kırmızı), "Üstlen" / "Bırak", "Geri arandı"; sonradan aynı numarayla görüşüldüyse kendiliğinden düşer. `/santral/ara` numara kontrolü ("Bu numara kayıtlı:").
- `/santral/bakim-aramalari`: kapsam bakım tarihine 7 gün kalan ve geçmiş kendi müşterilerimiz; Bugün aranacak / Sonra aranacak / Bugün sonuçlanan; "Sıradakini ara", "Atla, sıradaki"; sonuç Randevu verildi (iş emri açılır, merkeze düşer), Tekrar ara (o gün için görev açılır), Ulaşılamadı (ertesi gün döner), İstemiyor (neden zorunlu, hatırlatma kapanır). Sonuçlar periyodik bakımdaki görüşme notlarına yazılır.
- `/santral/memnuniyet`: Yapıldı / Tamamlanan işler ertesi gün listeye düşer (partner hariç); Memnun (puan 1–5), Sorun var (not zorunlu, müşteri kartına not), Ulaşılamadı (ertesi gün, 3. denemede kapanır), Görüşmek istemedi.
- `/santral/raporlar`: tarih aralığı, altı kutu, Görüşme konuları, Bakım ve Memnuniyet sonuçları, personele / hatta göre, en çok görüşülen numaralar. `/santral/programdan`: "Santralden ara" denemeleri. `/santral/ayarlar`: santral firması, API adresi, API anahtarı (kaydedildikten sonra gösterilmez), karşıda görünen hat, "Entegrasyon aktif".
- SMS: `/santral/sms` Tek kişiye / Toplu (seçerek: müşteri grubu, il, ilçe → "Alıcıları listele", yalnız geçerli cep, numara başına bir) / Tüm müşterilere, hazır metin seçimi, değişken düğmeleri, "n karakter · n SMS" sayacı, toplu gönderimde onay kutusu. `/santral/sms/sablonlar` ekle / kaydet / sil. `/santral/sms/gecmis` son 300. `/santral/sms/otomatik` altı iş emri olayı (müşteri grubu ve metin), periyodik bakım SMS'i (zamanlar, saat), kaçan çağrı (mesai saatleri, iki metin), memnuniyet SMS'i, WhatsApp alacak hatırlatma metni, portal deneme numaraları (en fazla 20, kayıtlı müşteriye ait); her bölüm kendi Kaydet'i. `/santral/sms/ayarlar` tek sağlayıcı seçimi (kurulmamış sağlayıcı seçilemez, seçilince diğerleri kapanır).
- **Taslak / eksik:** Santral bağlantısı yazıldı ama gerçek NCVAV hesabıyla denenmedi (bkz. SMS ve santral bağlantıları). Ses kaydı sayfada oynatılmıyor (kayıt adresi saklanıyor). Sağ alttaki arayan müşteri penceresi var; santral sayfasındaki "Şu an" listesi yok. Müşteri kartı, iş emri ve teknisyen kartındaki "Santralden ara" düğmeleri ile menüdeki kırmızı geri arama sayacı eklenmedi. Arama kaydında "kime çaldı / kim açtı" santralden okunmuyor. Otomatik SMS'ler çalışıyor (gerçek sağlayıcıyla denenmedi): iş emri olayları (oluşturma, teknisyen atandı, ertelendi, iş yapıldı, tahsilat, iptal) olay anında, seçilen müşteri grubuna (firma / partner) ve geçerli cebe; periyodik bakım hatırlatması seçilen günlerde ve saatten sonra (yalnız kendi müşterilerimiz); memnuniyet SMS'i işin bittiği günün ertesi, saatten sonra (partner hariç); kaçan çağrı SMS'i 3–60 dakika önceki cevapsız gelen aramaya, mesai saatine göre iki metinden biriyle (sonradan görüşüldüyse, son 12 saatte SMS gittiyse ya da numara personelinse gitmez). Her SMS bir kez gider. Raporlarda "Kaçan çağrılara geri dönüş" ve "Personel performansı" hesaplanmıyor. Sayaç Türkçe karakterli metinde 155 / 149 sınırına göre yaklaşık.
- **Tahmin:** Memnuniyet listesine kopyada yalnız son 14 günde biten işler alınıyor (eski işler listeyi doldurmasın diye). Bakım aramalarında "Tekrar ara" görevi arayan kişiye açılıyor. Memnuniyet "Bugün sonuçlanan" sekmesi için CallTask'a son değişiklik tarihi eklendi. Toplu SMS'te geçerli cep = 5 ile başlayan 10 hane.

## Potansiyel müşteriler ve Profil (18)

- **Yapıldı:** Menüde Müşteriler → Potansiyel müşteriler. `/musteriler/potansiyel`: sayaçlı sekmeler Aranacaklar (yeni, dünden kalan ulaşılamayanlar, zamanı gelen tekrar aramalar) / Ulaşılamadı / Tekrar aranacak / İlgilenmiyor / Yanlış numara / Randevu verildi / Müşteri oldu / Tümü; "Firma, telefon, ilçe, kategori" araması, liste ve arayan süzgeci; tabloda Firma, Telefon ("Kayıtlı müşteri" etiketi), İlçe, Durum, Son arama, Arayan, Deneme; "Sıradakini ara". Yetkisi olmayan yalnız kendine verilenleri görür.
- Firma ekranı: telefonlar (diğer telefonlar dahil) "Telefondan ara", WhatsApp, santral açıksa "Santralden ara"; Arama sonucu (Ulaşılamadı, Tekrar ara + tarih, Randevu oluştur + tarih, Müşteri olarak kaydet, İlgilenmiyor, Yanlış numara) + görüşme notu → "Kaydet ve sıradakine geç"; "Yalnızca not ekle"; Geçmiş; yöneticide "Arayan" değiştirme. Randevu oluştur → müşteri kaydı (telefonu kayıtlı müşteri varsa ona bağlanır) + arayanın Görevlerim listesine randevu görevi; Müşteri olarak kaydet → müşteri kartına gider.
- `/yukle`: dosya, liste adı (boşsa dosya adı), "Kimler arayacak?" (rolünde Satış temsilcisi işaretli personel, eşit bölünür) → sonuç mesajında yüklenen sayı, kişi başı dağılım, atlananlar (geçersiz telefon, dosyada tekrar, başka listede hâlâ bekleyen numara). `/listeler`: liste başına aranacak / randevu / müşteri oldu / ilgilenmiyor, kişi bazında dağılım, "Yeniden dağıt" (aranmamışları), "Sil" (dönüşen müşteriler ve görevler kalır).
- `/ayarlar/profil` "Profil ayarları": Ad, E-posta (değiştirilemez), Telefon (santral tıkla-ara için cep), Mevcut / Yeni / Yeni şifre (tekrar); şifre alanları boşsa şifre değişmez; "Mevcut şifre hatalı", "Şifreler eşleşmiyor".
- Telefon bildirimleri kartı: "Bildirimleri aç", "Deneme bildirimi gönder" (10 dakikada en çok 5), "Bu cihazda kapat".
- **Tahmin:** "Aranacaklar" sekmesine dünden önce ulaşılamayanlar ve tekrar arama saati gelenler de giriyor. Geçerli telefon = 10 haneli numara. Randevu görevi firmanın atanan kişisine, atanmamışsa kaydı girene açılıyor.

## Müşteri portalı (17)

- **Yapıldı:** `/hesabim` "Müşteri hesabım": personel menüsünden ayrı, mobil öncelikli, ayrı oturum çerezi (24 saat). "Müşteri girişi" → cep no → giriş kodu; kayıtlı olmayan numarada "Bu numaraya kayıtlı müşteri kalmadı". Aynı numarada birden çok müşteri varsa üstte müşteri sekmeleri. Üstte firmanın ilk telefonuna "Ara" (tel:) ve "Çıkış".
- Bölümler: Sıradaki bakım (açık periyodik bakım hatırlatmaları + aktif kiralamanın sonraki bakımı), Planlanan servis (Merkez/Atanan/Ertelenen ve plan tarihi olan işler), Açık bakiye (müşterinin borç toplamı ve kalemleri), Kiralamalarım (sözleşmeler ve taksitler), Yapılan işler (son 20, değişen parçalar), Mağaza alışverişlerim, Faturalarım (gönderilmiş giden faturalar), Cihazlarım.
- **Taslak / eksik:** Giriş kodu etkin SMS sağlayıcısıyla gider (6 hane, 5 dk geçerli, 5 yanlış denemede geçersiz, dakikada bir / saatte en çok 5 kod; kod SMS geçmişine yazılmaz). Deneme numaraları SMS'siz, `.env`'deki `PORTAL_TEST_CODE` ile girer. "Kartla öde" (online tahsilat açık ve borç varsa görünür) tüm açık alacak için ödeme sayfasını açar; bekleyen link varsa onu kullanır. Kesilmiş faturalar portalda PDF olarak indirilir.
- **Tahmin:** Kod adımı, oturum süresi, bölümlerin sırası ve "son 20" sınırı kopyaya özgü. Müşteri seçimi sekmeyle yapılıyor.

## SMS ve santral bağlantıları

- **SMS (yapıldı, gerçek hesapla denenmedi):** Ortak gönderim katmanı `lib/sms/`. "SMS gönder" (tek kişi, toplu, tüm müşteriler), periyodik bakım "Listeye SMS" ve portal giriş kodu etkin sağlayıcıyla gerçekten gönderir; her alıcı SMS geçmişine Gönderildi / Gönderilemedi (sağlayıcının hata açıklamasıyla) yazılır. Değişkenler: {musteri} {firma} {firmatel} {hesabim} (`APP_URL` tanımlıysa portal bağlantısı). Toplu gönderimde onaydan sonra alıcı sayısı değiştiyse gönderim durur. Ayarlar → Entegrasyonlar → sağlayıcı sayfasında "Deneme SMS'i gönder".
  - NetGSM: REST v2 (`api.netgsm.com.tr/sms/rest/v2/send`, Basic auth, `code: "00"` başarılı; 20/30/40/50/51/70/80/85 Türkçe açıklamalı). Türkçe karakterde `encoding: TR`.
  - Verimor: `sms.verimor.com.tr/v2/send.json` (hesap no + API şifresi; yanıt kampanya no; 401/429 ve hata kodları gösterilir).
  - İleti Merkezi: `api.iletimerkezi.com/v1/send-sms/json` (API anahtarı + panelin verdiği hash; İYS seçimi).
  - Posta Güvercini ve Öztekcell: API belgelerine bu ortamdan erişilemedi. Sağlayıcının verdiği HTTP API belgesindeki gönderim adresi şablon olarak girilir ({kullanici} {sifre} {baslik} {numaralar} {numaralar90} {mesaj}) ve başarılı yanıt kalıbı yazılır.
  - Güvenlik: istekler 10 sn'de kesilir, yönlendirme izlenmez, ayarlardan yerel ağ adresine istek gönderilmez, yanıt gövdesi ve şifreler hata mesajına/geçmişe yazılmaz.
- **Santral (NCVAV; yapıldı, gerçek santralle denenmedi):** `lib/pbxApi.ts`. NCVAV'nin herkese açık sayfası yalnız şunu söylüyor: istekler POST, anahtar istek başlığında, yanıt -1 hata / 0 değişiklik yok / n başarılı; olay adresine tarih-saat, arayan, aranan hat, tekil arama no, durum ve aktarma tipi gelir. Uç yolları, başlık adı ve alan adları herkese açık değil, bu yüzden Santral → Ayarlar → "API ayrıntıları"na NCVAV'nin API belgesinden girilir (tıkla-ara, arama kayıtları ve olay adresi için yol + JSON gövde şablonu).
  - Santralden ara: personelin Profil'deki cebi {arayan}, müşteri {aranan}, karşıda görünen hat {hat}; sonuç Programdan aramalar'a başarılı / başarısız (hata açıklamasıyla) yazılır.
  - Arama kayıtları: "Şimdi güncelle" dün ve bugünü hemen çeker; "Son 30 / 90 günü çek" arka planda gün gün, günler arasında ~1 dk bekleyerek (`PBX_SYNC_DELAY_MS`); durum sayfada. Aynı arama iki kez gelirse güncellenir (tekil arama no). Kayıt alanları yaygın santral adlarıyla esnek okunur (uniqueid/callid, calldate, src/dst, disposition, duration/billsec, recordingfile …) — **tahmin**; NCVAV farklı adlar kullanıyorsa `normalizeCall` güncellenmeli.
  - Anlık olaylar: `POST /api/santral/olay?k=<gizli anahtar>` (oturumsuz; anahtar yanlışsa 403). "Olay adresini santrale kaydet" adresi üretir, yol girilmişse santrale kaydeder, girilmemişse adres santral paneline elle yazılır; "Adresi yenile" eskisini geçersiz kılar. Çalıyor / açıldı / kapandı olayları aramayı oluşturur ve günceller; yetkili kullanıcıların ekranının sağ altında 5 saniyede bir yenilenen arayan müşteri penceresi çıkar (kayıtlıysa müşteri adı, değilse "Müşteri olarak ekle"). Olay alan ve durum adları da **tahmin**.
- **Nasıl denendi:** Sahte bir sağlayıcı sunucusuyla (`MOCK_INTEGRATION_URL`) her sürücünün gönderdiği istek ve başarılı / hatalı yanıt yolu denendi. Santral için de sahte bir NCVAV ucuyla bağlantı testi, yanlış anahtar, tıkla-ara (başarılı ve -1), arama kaydı çekme (tekrar çekmede çift kayıt yok), 30 günlük arka plan çekme ve olay adresine çalıyor / açıldı / kapandı / cevapsız olayları denendi. Gerçek sağlayıcı hesabıyla hiç SMS gönderilmedi, gerçek santralle hiç arama başlatılmadı; ilk gerçek denemede "Deneme SMS'i" ile kendi numaranıza gönderin, santralde önce "Bağlantıyı test et".

## Zamanlanmış görevler

- `lib/jobs.ts` her çalıştığında sırayla: santral arama kayıtlarını çeker (4,5 dakikada bir), kaçan çağrı SMS'leri, döviz kuru (10:00 ve 16:00), bekleyen iş emri olay SMS'leri, bakım hatırlatma ve memnuniyet SMS'leri, süresi geçen ödeme linkleri. Bir görev hata verirse diğerleri yine çalışır.
- Canlıda (cPanel) uygulama içinde dakikada bir kendiliğinden çalışır; Passenger uygulamayı uyuttuğu için ayrıca cron önerilir: `scripts/zamanlayici.sh` 5 dakikada bir `/api/zamanlayici` adresini çağırır (README). Adres `.env`'deki `ZAMANLAYICI_ANAHTARI` (en az 16 karakter) olmadan kapalıdır. `ZAMANLAYICI=kapali` uygulama içi çalışmayı kapatır; geliştirmede `ZAMANLAYICI=acik` ile açılır; `ZAMANLAYICI=kur` yalnız dolar kurunu çalıştırır (demo böyle açılır). Hiç kur kaydı yoksa kur 10:00 / 16:00 beklenmeden ilk fırsatta alınır.

## Sıfırdan kurulum denemesi (2026-12-11)

Depo boş bir klasöre yeniden indirildi; boş veritabanı → `db push` → `SEED_DEMO=1 db:seed` → `build` → `start` hatasız çalıştı. Ekranlardan sırayla müşteri, ürün, iş emri (hizmet + ürün kalemi, not, fotoğraf, açık hesapla bitirme), kiralama sözleşmesi, proje, teklif, peşin satış, banka, POS, partner, faturalanacak işaretleme → fatura taslağı ve potansiyel müşteri listesi (CSV) oluşturuldu. Ardından `scripts/routes.txt`'teki 185 sayfa yönetici (182 açıldı, 3'ü beklenen yönlendirme), teknisyen ve satışçı adına açıldı; hata veren sayfa yok. Müşteri portalı deneme numarasıyla girişten sonra tüm bölümleriyle açıldı. Ekran görüntüsü alınamadı (bu ortamda yerel adresi açan tarayıcı yok); görünüm kontrolü daha önce canlı siteyle yan yana yapılmıştı.

## Görünüm
- Yapıldı: üç görünüm (Klasik varsayılan, Modern, Renkli). Renkler, yazı boyları, boşluklar ve köşe yuvarlaklıkları canlı sitenin hesaplanmış stillerinden ölçüldü (yalnız okunarak, hiçbir şey kaydedilmeden). Yazı tipi Geist, kök yazı 15px.
- Yapıldı: koyu sol menü ve alt menüler, mavi üst çubuk (arama, kılavuz, şube, dolar kuru, görünüm seçici, kullanıcı), açık sayfa sekmeleri, üst kenarı renkli kartlar, renkli sayaç kutuları (ana sayfa, finans, müşteriler, periyodik bakım, partner stoğu), hap biçimli alt sekmeler, durum rozetleri.
- Çıkarım: Modern ve Renkli görünümlerin sayaç kutusu ve rozet ayrıntıları ekran görüntüsünden yaklaşık alındı; Klasik ölçüler birebir.
- Görülmedi: teknisyenin telefon görünümü, menüyü düzenleme ekranı (eksik), kılavuz sayfası.
- Bu kopyanın ekran görüntüsü sandbox'ta alınamadı; görünüm ölçülerle karşılaştırıldı.

## Orta grup A (2026-12-11)
- Müşteri silme: iş, satış, kiralama, proje, teklif, fatura ya da ödeme linki varsa okunur bir mesajla engellenir; yoksa görevler, bakım hatırlatmaları ve arama görevleri silinir, santral aramaları, SMS kayıtları ve potansiyel müşteri bağı boşaltılır.
- Müşteri kartı: "Arama kayıtları" (santral açık ve yetki varsa son 20 arama, "Tümü"); "Son bakım" yalnız bakım periyodu olan hizmetin yapılmış işinden gelir ("Bakım işi yapılmamış").
- Müşteri listesi 200'erli sayfalanır.
- Yeni müşteri / düzenle formunda hata (aynı telefon, eksik ad ya da grup) olunca yazılanlar korunur (2 dakikalık çerez).
- "Bugün", "Geciken" ve tarih süzgeçlerinin "bitiş" günü Türkiye saatine (+03:00) göre hesaplanır; sunucunun saat dilimi önemli değildir.

## Orta grup B (2026-12-11)
- Satıştan açılan montaj işine satılan ürünler "satıştan" kalemi olarak gelir (ücretsiz, değiştirilemez; stok ve ciro satışta).
- İş emri düzenlemede "Düzenleme sebebi" zorunlu; geçmişe ve işlem kaydına yazılır.
- Servis formu başlığında firma adresi ve telefonları (Ayarlar > Genel'deki alanlardan).
- İş emri listesinde yapılmış ve faturası kesilmemiş işler de seçilebilir; "Seçilenleri faturalandır" seçilen işlerle fatura taslağı açar (farklı müşteriler birleşmez).
- Teknisyen (yalnız kendi işleri yetkisi) yalnız kendi açık işlerini görür; bugün bitirdiği işin servis formunu yazdırabilir. İşi bitirince ana sayfasına döner.
- Toplu iş emri: dosya yüklenince her satır kontrol edilir (kayıtlı / yeni müşteri, tanımsız hizmet, okunamayan tarih); yeni "Firma" sütunu partnerle eşleşmezse sarı "Firma eşleştirme" ile seçilir; sorunlu satır varken oluşturma kapalı. Atanan teknisyene bildirim gider.
- Fotoğraf kutusu telefonda kamera ya da galeriden seçime izin verir.
- İşi Bitir'de bağlı satışın kalan borcu da alınabilir: nakit önce işe, artanı satışa yazılır.
- Konum izni kapalıysa ya da GPS kapalıysa teknisyene ekranın altında uyarı çıkar.
- Periyodik bakım hatırlatması iş bitince (Yapıldı) açılır; partner işinde ve partner müşterisinde açılmaz; aynı adresteki eski hatırlatma "iş emrine dönüştü" olur. İş yeniden açılır ya da silinirse bu hatırlatma kapanır; bakımdan açılan iş iptal edilirse hatırlatma yeniden açılır.
- Faturada iş emri ve satıştan gelen hizmet satırları hizmetin kendi KDV oranını kullanır.

## Orta grup C (2026-12-11)
- Teklif PDF önizlemesi: `/teklif-pdf/*` aynı siteden çerçeveye girebilir (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`); diğer sayfalar `DENY` kaldı. PayTR çerçevesi CSP `frame-src`'ye eklendi.
- Faturalı satış iptali: onay kutusu satışta elle "Faturalandı" işareti olduğunda da çıkar (yalnız e-Fatura bağlı satışta değil).
- Kiralama sözleşmesi düzenleme: başlangıç, süre (ay), ödeme günü, aylık tutar. Ödenmiş taksitler korunur, kalanlar yeniden kurulur; ödenmiş taksit varken başlangıç değişmez, süre ödenmiş taksit sayısının altına inemez.
- Fatura işaretleme yetkisi: "Faturalandı" (elle no) için `invoice.manual` ya da `invoice.issue` gerekir; "Faturalanacak" için `invoice.mark` yeter.
- Kesilmiş e-Faturası olan iş ve satışta fatura durumu düğmeleri gizlenir, sunucu da reddeder ("önce faturayı iptal edin").
- İade faturası: `Invoice.refInvoiceId/refInvoiceNo/refInvoiceDate` (SQL adımı `0004_iade-faturasi.sql`). Kesilmiş fatura sayfasında "İade faturası oluştur" aynı satırlarla taslak açar. İade no ve tarihi zorunlu; iadeler toplamı asıl faturayı aşamaz. İade, iş emri ve satışın fatura işaretine dokunmaz; elle eklenen stoklu satırlar depoya geri girer. Fatura görünümünde iade bağlantısı iki yönlü görünür.
- Bekleyen: kontör sayımı, kullanıcının göndereceği fatura entegrasyonu programıyla yapılacak.

## Orta grup stok (2026-12-11)
- Birim hassasiyeti (`lib/units.ts`): ürünün birimi tam sayıysa 1,5 reddedilir; 1-3 ondalıkta fazlası reddedilir. Stok giriş/çıkış/transfer, toplu giriş, Excel yükleme, sayım düzeltmesi, eksi stok girişi, iş emri kalemi, satış, proje, teklif ve fatura satırlarında denetlenir. Birimsiz ürün 3 ondalığa kadar kabul.
- Excel sayımı / girişi dosyadaki "Sahibi" sütununu okur ("<Firma> malı", "<Partner> malı"); boşsa formdaki sahip. Tanınmayan sahip varsa dosya hiç işlenmez.
- Ödünç: eksi stoktan elle açılan ödüncün iki stok bacağı ödünç kaydına bağlanır (elle değil), Hareketler'de tek tek silinmez; "Geri al" iki bacağı birlikte geri alıp kaydı siler. Ödünç kapatma bacakları da kayda bağlı. Ödünç eksiyi doğuran son iş emrine bağlanır. Eski (bağsız) ödünç bacakları aynı anda yazılan iki LOAN hareketinden bulunur.
- Partner stoğu: kırmızı borç tablosu (ürün, borç adedi, kullanıldığı işler), her depo / teknisyen aracı için Alınan, Verilen, İşte kullanılan, Elde duran, Borç tabloları; `/stok/partner/disa-aktar` Excel çıktısı.

## Orta grup finans
- Ödeme türüne "Diğer" eklendi (açıklama zorunlu; nakit gibi teknisyen ya da merkez kasasına yazılır). Sunucuda `prisma/sql/0005_diger-odeme.sql` çalıştırılmalı.
- Alacaklar: "Açık ödeme linkleri" bölümü gerçek linkleri listeler, bekleyen linkte "İptal" var.
- Alacaklar: müşteri ve iş satırlarında seçim; seçilenleri teknisyene "Tahsilata gönder" (bildirim gider, teknisyen ana sayfasında "Tahsilat bekleyenler" listesinde görür ve tahsilatı kendisi alır; tamamı ödenince atama kalkar) ve "Fatura kesilecek işaretle". Sunucuda `prisma/sql/0006_tahsilat-teknisyeni.sql` çalıştırılmalı.
- Hakedişler: `/finans/hakedisler/yukle` Excel/CSV yükleme. Sütunlar Excel'e aktar çıktısıyla aynı; satırlar Bekliyor olarak eklenir, "Ödendi" satırlar atlanır (ödeme kasa/banka hareketiyle yapılır), aynı kayıt tekrar eklenmez, bir satırda hata varsa dosyanın hiçbiri kaydedilmez. Örnek dosya: `/finans/hakedisler/yukle/ornek`.

## Orta grup partner ekranı
- Partner rolündeki kullanıcı (Ayarlar → Kullanıcılar'da Partner rolü + partner firma) giriş yapınca `/ortak` ekranına gider; ana uygulamanın sayfaları onu `/ortak`'a yönlendirir.
- Menü: Özet, Tahsilat, İşler, Yeni iş, Müşteriler, Cari hesap, Stok, Toplu ekle. Her sorgu ve işlem yalnız kullanıcının partner firmasının kayıtlarında çalışır (başka firmanın işi 404, başka müşteriye iş açılamaz).
- Tahsilat: yapılmış işlerde kalan tutar; "Ödeme alındı" kalanı partner kasasına "Partner tahsil etti" ödemesi olarak yazar (firmadaki "Partner tahsil etti" ile aynı kod, `lib/partnerCollect.ts`). Partner geri alamaz; geri alma firmada.
- Yeni iş ve Toplu ekle: işler Merkez durumunda, teknisyensiz açılır. Toplu eklemede telefon yalnız partnerin kendi müşterileri içinde eşleşir; diğer firmaların müşterileri görünmez.
- Firma hakedişi: iş detayında hakediş ve tamamlama olaylarının açıklaması gizlenir. Cari hesapta "Firma payı" satırı görünür, çünkü bakiye onunla hesaplanıyor ve partner özetinin e-postasında da yer alıyor.
- Yeni veritabanı adımı yok.

## Orta grup santral
- Menüde Santral'ın yanında kırmızı sayaç: 30 dakikayı geçmiş, geri aranmamış kaçan çağrılar (sonradan o numarayla görüşülenler düşer; geri aranacak listesi ile aynı kod, `openCallbacks`).
- Santral özetinde "Şu an" listesi: son 2 dakikada çalan ve konuşulan aramalar, iki yönde, "Kimde" sütunuyla.
- Santral kaydında "kime çaldı" ve "kim açtı" alanları okunuyor (answered_by, agent, ringing vb.); personel cep telefonu, adı ya da e-postasıyla eşleşir. Gerçek santral alan adları gelince `staffRefs` gözden geçirilmeli.
- Ses kaydı: arama detayında oynatıcı. Kayıt `/api/santral/kayit/<id>` üzerinden sunucudan gelir (santral anahtarı tarayıcıya gitmez, yerel ağ adresleri engellenir); dinleyen kişi ve zaman yazılır, detayda adıyla görünür.
- Görüşme notu "Müşteri kartına da ekle" ile müşteri notlarına eklenir (arama detayında ve arayan penceresinde).
- "Santralden ara" düğmesi: müşteri kartı, iş emri detayı ve saha ekranı (birden çok numarada seçim). Santral açık ve tıkla-ara yetkisi varsa çıkar; programdan aramalarda iş emri bilgisi dolar.
- Arayan müşteri penceresi: gelen ve giden, Arıyor / Aranıyor / Görüşülüyor; kayıtlı müşteride son iş, açık iş emri sayısı, borç, kart notu ve son not, "Yeni iş emri"; kayıtsız numarada "Bu numara kayıtlı" ya da il / ilçe ile "Yeni müşteri olarak kaydet" (numaranın eski aramaları da bağlanır); "Konu / not yaz". Biten arama 15 dakika "Görüşme bitti" kartı olarak kalır (pencere canlıyken görüldüyse).
- Raporlar: kaçan çağrılara geri dönüş (oran, ortalama, ortanca, 30 dk içinde), personel performansı (7 günde işe / satışa dönüşüm), personele göre iki yeni sütun, gün gün, hatlara göre gelen / cevaplanan / oran / giden, gelen aramalar saate göre.
- Yeni veritabanı adımı yok. Gerçek santral hesabıyla denenmedi.

## Orta grup SMS
- Tek kişiye SMS: müşteri kartında "SMS gönder" kutusu (kayıtlı cep numaralarından biri, hazır metin seçimi). Periyodik bakım listesindeki satırdan ya da karttaki bakım hatırlatmasından "Bakım SMS'i" ile gelince otomatik bakım metni hazır gelir, `{bakimtarihi}` o hatırlatmanın tarihiyle dolar ve hatırlatmaya SMS tarihi yazılır.
- Periyodik bakım "Listeye SMS": metin Santral → SMS → Otomatik SMS'teki bakım metninden gelir, hazır metin seçilebilir, `{bakimtarihi}` her müşteride kendi tarihiyle dolar.
- Müşteri borçları WhatsApp düğmesi Otomatik SMS sayfasındaki borç hatırlatma şablonunu kullanır: `{musteri}`, `{tutar}`, `{isno}` (iş numaraları), `{iban}`, `{firma}`, `{firmatel}`. IBAN varsayılan TL banka hesabından gelir; yoksa `{iban}` geçen satır çıkar.
- Teklif (sayfa ve PDF) "Belgelerde göster" işaretli banka hesaplarını IBAN'larıyla gösterir; fatura önizlemesi ve PDF'i varsayılan TL hesabın IBAN'ını gösterir.
- Müşteri listesi: WhatsApp metni "firma · firma telefonu" imzasıyla biter; Toplu SMS düğmesi SMS sayfasını toplu modda, listedeki grup ve ilçe süzgeciyle açar.
- Yeni veritabanı adımı yok. Gerçek SMS hesabıyla denenmedi.

## Orta grup işlem geçmişi ve yetkiler
- İşlem geçmişine eksik kalan kayıtlar eklendi: teknisyen atama ve merkeze alma (önce / sonra), plan tarihi, iş emri kalemi ekleme / değiştirme / silme, fotoğraf yükleme, "Buradayım" konumu, işi bitirme (alınan nakit dahil), ödeme sözü (iş olay geçmişine de yazılır), fatura işareti, birim silme, ürün resmi, müşteri notu, ana adres, SMS şablonları, otomatik mesaj ayarları, santral olay adresi yenileme. İş emri görünümü tercihi (kişisel ekran ayarı) bilerek yazılmıyor.
- İşlem geçmişinde tarih değerleri okunur gösterilir (gün ya da gün + saat, Türkiye saati); eksik kayıt türü adları eklendi.
- Yetki tablosu (/ayarlar/roller): kutular işaretlenir, "Yetkileri kaydet" tüm rolleri tek işlemde kaydeder (`saveAllRolePerms`). Süperadmin ve Partner sütunları kilitli. Kurallar tek rol sayfasıyla ortak (`planRolePerms`): kendi rolünüzden roller yetkisi kaldırılamaz.
- Kendi rolünüze yetki verince kayıt mesajında uyarı çıkar.
- Yeni rol formunda isteğe bağlı Kod alanı (harfle başlar, A-Z 0-9 _, en fazla 30); boşsa addan üretilir; aynı kod reddedilir.
- `staff.sales`: iş emrinde satıcı listesi, prim formu, toplu iş emri ve görev sorumlusu listeleri yalnız satış temsilcilerini (ve süperadmini) gösterir; kayıtta zaten seçili kişi listede kalır. Sunucu satıcıyı, teknisyeni ve görev sorumlusunu doğrular (`mustStaff` / `isStaff`); form değeri elle değiştirilse de prim veya iş uygun olmayan kişiye yazılmaz. Satıcı boş bırakılırsa kendisi ancak satış temsilcisiyse atanır.
- Yeni veritabanı adımı yok.

## Ayarlar: harita önerisi ve kılavuz
- Google Haritalar açık ve tarayıcı anahtarı girili ise müşteri adres formlarında "Adres ara (Google)" kutusu çıkar (Places Autocomplete, yalnız Türkiye). Seçilen adres il, ilçe, mahalle, cadde, sokak ve kapı no alanlarını doldurur; konum kapı ya da sokak düzeyinde kaydedilir, ayrıca konum aranmaz. Harita görünümü OpenStreetMap olarak kalır (Google'ın koşulları kendi haritasını başka harita kütüphanesinde göstermeye izin vermiyor).
- Google sayfasında "Sunucu anahtarını test et" (sabit bir deneme adresiyle, müşteri verisi göndermeden) ve "Müşteri konumlarının doğruluğu" tablosu.
- Kılavuz: `/ayarlar/kilavuz` yetkiye göre süzülen konu listesi ve arama; `/ayarlar/kilavuz/<konu>` sayfaları, sağda "Bu bölümde", altta önceki / sonraki. Metinler `lib/kilavuz.ts` içinde.
- Üst çubuktaki kitap simgesi açık sayfanın konusunu açar (`?sayfa=<yol>`), konu sayfasında "Sayfaya dön" çıkar.
- "Sisteme sor" yapay zeka yardımcısı kullanıcı isteğiyle kaldırıldı (2026-12-15); kılavuzda normal arama kaldı.

## Yedekten geri yükleme ve toplu veri silme
- **Kaldırıldı (müşteri isteği, 2026-12-23):** Toplu veri silme sayfası, sunucu işlemleri, veri silme şifresi (`lib/deletePassword.ts`, sıfırlama betiği) ve `data.bulkDelete` yetkisi programdan çıkarıldı; 1 Ocak'ta temiz kurulumla başlanacak. Aşağıdaki maddeler geçmiş kayıttır. Rollerde kalmış eski `data.bulkDelete` satırları hiçbir şey açmaz.
- Veri silme şifresi (`lib/deletePassword.ts`): giriş şifresinden ayrı, Setting `security.deletePassword` içinde yalnız scrypt özeti. Belirlemek giriş şifresi, değiştirmek ayrıca mevcut şifre ister; giriş şifresiyle aynı olamaz. Unutulursa `scripts/veri-silme-sifresi-sifirla.mjs`.
- Toplu silme (`/ayarlar/veri-silme`, `lib/bulkDelete.ts`, yetki `data.bulkDelete`): iş emirleri, müşteriler, satışlar, ürünler, teklifler, kasa ve banka hareketleri, SMS geçmişi. "Tamamen sil" → önizleme (silinen ve kalan) → veri silme şifresi + "Numaraları baştan başlat" + onay → "Evet, kalıcı olarak sil". Önce sunucuya şifreli yedek (`sonka-silme-oncesi-*.sonkayedek`, veri silme şifresiyle); yedek alınamazsa silinmez. Silme tek işlemde; yanlış şifre işlem geçmişine düşer, 15 dakikada en çok 5 deneme.
- Para ve stok kuralı: kasa, banka ve stok hareketleri kendi grupları dışında silinmez; belge silinince tahsilat ve hakediş kayıtlarının belge bağlantısı kaldırılır, bakiyeler değişmez. Ürünler grubu ürünün stok seviyesi, stok hareketi ve partner ödüncünü birlikte siler.
- Numaralar (`lib/numbering.ts`): "baştan başlat" seçilmezse son numara Setting `seq.<alan>` içinde taban olarak kalır; iş, satış, teklif, müşteri ve sözleşme numaraları bu tabanın altına inmez (yıl bazlı numaralarda yalnız aynı yıl).
- Geri yükleme: "Yedekleme yeniden (2026-12-21)" bölümüne bakın (pg_restore kaldırıldı).
- Denendi (yalnız yerel test verisi): şifre belirleme / yanlış şifreler, iş emri silme (kasa toplamı ve stok değişmedi, numara tabanı 20260007 kaldı, sonraki 20260008), müşteri + ürün + kasa silme, inceleme ve iki kez geri yükleme; veriler başlangıç hâline döndü.
- Yeni veritabanı adımı yok.

## Müşteri ekranı ek işler (2026-12-11)
- Yeni müşteri ve düzenlemede yazarken mükerrer uyarısı: aynı telefon kırmızı (kaydı "Aynı telefonla kaydet" ister), aynı ad sarı.
- Müşteri notunu sistem yöneticisi düzeltebilir (müşteri kartı ve iş ekranı), işlem geçmişine önce/sonra yazılır.
- Toplu eklemede "Adres" metni mahalle, cadde, sokak ve bina no alanlarına ayrılır; il ve ilçesi olan adreslerin konumu arka planda bulunur. Potansiyel listesinden açılan müşteride de aynı.
- Tablolarda başlığa tıklayınca sıralama (yalnız ekrandaki satırlar).

## İş emri ek işler (2026-12-11)
- Detayda "Eski görünüme dön / Yeni görünüme geç" (kullanıcı tercihi `uiPreference.woLayout`; eski görünüm tek sütun).
- Detaydaki "İş emirleri" düğmesi listeye süzgeçleriyle döner (sessionStorage `sonka_wo_list`).
- Düzenlemede "Müşteriyi değiştir" (`changeWorkOrderCustomer`): yalnız açık işte; tahsilat, satış, kiralama ya da bakım bağlantısı varsa engellenir. Adres yeni müşterinin ana adresi olur, cihaz ve nakil adresi boşalır, iş geçmişine ve denetim kaydına yazılır.
- Düzenlemede nakil / devir hedef adresi; hizmet nakil türüne çevrilirse hedef adres istenir.
- Kalem eklemede arama kutusu (`SelectSearch`); ürün listesi sınırı 5000.
- Hakediş formunda "+ Hizmet / özel alan ekle" (`AddRowButton`).
- Detayda mini harita (koordinatı olan adres ve nakil adresi).
- Listede faturası işaretlenmemiş işe "+ Fatura" (Faturalanacak işaretler; `invoice.mark` yetkisi).

## Saha, bakım, proje, teklif, satış, kiralama ek işler (2026-12-11)
- Saha ekranı ve API'si `workorders.own` ile birlikte `staff.technician` ister; belgedeki adlarla `/api/saha/isler` ve `/api/saha/kapat` uçları da var.
- Periyodik bakım: "Görüşme notu" süzgeci son nota, "Planlı arama" bu hatırlatmanın açık görevine bakar (`maintWhereExact`). Toplu SMS'te ekrandaki kişi sayısı sunucuda yeniden sayılıp karşılaştırılır (`maintSmsTargets`, en çok 5000 kayıt). Listelerde kayıt sayacı ve "300 kayıt daha göster".
- Proje: ödenmemiş masraf / taşeron eklerken kasa seçimi zorunlu değil.
- Teklif satırları sürükle-bırak ile sıralanır.
- Satış iptalinde "Faturalanacak" işareti ve bağlı taslak fatura kalkar; iptal edilmiş satış ya da iş emri faturaya giremez.
- Kiralama yeniden aktif yapılınca kapatırken silinen gelecek taksitler geri yazılır.

## Fatura, ürün, stok ve kur ek işler (2026-12-11)
- Kesilecekler: seçim özeti (adet ve toplam) ve satışı "Fatura kesilecek" işaretleyen kişi.
- Vergi dairesi alanlarında öneri listesi (kayıtlı müşteri, fatura ve firma vergi daireleri).
- Yalnız taslak yetkisi olan kullanıcı taslak faturayı açınca "Taslağı sil".
- Ürün kartının hareket tablosunda elle hareketi silme ve kaynak kayda bağlantı; stok hareketlerinde de kaynak bağlantısı ve sayfalama (500'er). Ürün listesinde sayfalama.
- Ürün formunda "ya da yeni grup" alanı (aynı adlı grup varsa onu kullanır).
- Dolar kuru: TCMB alış kuru ve bülten tarihi saklanır, "Son TCMB kontrolü" görünür; günlük geçmiş İstanbul gününe göre.
- Excel stok yüklemede önizleme her satır için Eşleşti / Yeni kart / Atlanacak gösterir. Yeni kart Adet birimiyle açılır; dosyada ayrı Stok kodu, Barkod ve Stok adı sütunları varsa her biri kendi alanına yazılır.
- Ödünç listesinde ödüncün düştüğü depo ve açılış tarihi; kapatırken o depo seçili gelir.
- Yeni veritabanı adımı: `prisma/sql/0007_kur-alis-bulten.sql` (ExchangeRate.buyRate, bulletinDate).

## Finans ve partner ek işler (2026-12-11)
- Alacaklar: birden çok online tahsilat sağlayıcısı varsa ödeme linkinde sağlayıcı seçimi; mağaza satışı satırında satış bağlantısı ve "Tahsil et" (satış sayfasındaki tahsilat formuna gider).
- Ödeme linki: WhatsApp ya da SMS ile gönderilince "Son paylaşım" işareti (`markPaymentLinkShared`, PaymentLink.sharedAt / sharedVia) ve işlem geçmişi kaydı.
- Hakedişler: satış primi satırında müşteri ve satış bağlantısı (Excel'de de).
- Excel çıktılarında tutarlar sayı olarak yazılır (hakediş, partner özeti, kâr, günlük kasa, iş emirleri).
- Partner özeti, yazdırılabilir ekstre, Excel ve ödeşme `partners.manage` yetkisiyle de açılır. Özette iş sayısı, toplam iş tutarı ve kalan borç kutuları; payı girilmemiş işte "girilmedi". Partner listesinde başlığa tıklayarak sıralama.
- Yeni veritabanı adımı: `prisma/sql/0008_odeme-linki-paylasim.sql`.

## Santral, SMS ve portal ek işler (2026-12-11)
- Otomatik SMS sayfası "Seçili zamanlara göre bugün N müşteriye gidecek" bilgisini gösterir; eski "kopya" notları kaldırıldı.
- Bakım hatırlatma ve memnuniyet SMS'lerinin varsayılan metinlerinde portal linki ({hesabim}) var.
- SMS sağlayıcı sayfası: "Bağlantıyı test et" (İleti Merkezi'nde bakiye ve başlıklar, SMS gitmez) ve son 20 gönderim.
- Portalda "Beni arayın" düğmesi: geri aranacak listesine "Beni arayın talebi" olarak düşer (saatte 3, açık talep varken tekrar açılmaz); santral sayıları bu kayıtları cevapsız arama saymaz.
- Portalda "Kartla öde" yalnız ödenebilecek borç varken ve partner müşterisi değilken görünür.
- Numara ile ara: kayıtsız numarada sayfa içinde hızlı kayıt (ad, il, ilçe, adres, not); kayıttan sonra "Müşteri kartı" ve "İş emri aç".

## PWA ve ayar ek işler (2026-12-11)
- Servis çalışanı kurulumda /offline.html ve simgeleri önbelleğe alır; png / svg / ico / woff önbellekten gelir. Bildirimler tag ile gruplanır (aynı iş yeniden bildirir); dokununca açık pencereye geçer.
- Giriş kayıtları cihaz ve sayfa bilgisini yazar; kodlu giriş yöntemiyle, hatalı doğrulama / SMS kodu "Hatalı giriş" olarak işlem geçmişine düşer.
- Genel ayarlar: "Numara ekle / kaldır", "E-posta ekle / kaldır"; giriş güvenliğinde kullanıcı başına doğrulama uygulaması "Sıfırla".
- Kullanıcı formunda "Partner firma" yalnız Partner rolü seçiliyken görünür.
- Entegrasyonlar: Santral kartı, açık bağlantılardan ilgili ekrana kısa yol, tüm sağlayıcılar için "Son online ödemeler".
- Otomatik işler (kur kontrolü, santral kayıt çekimi, bakım / memnuniyet / kaçan çağrı SMS'i) işlem geçmişine "Sistem" olarak yazılır.
- Menü düzeni: simge seçimi (19), "Altına taşı", alt menülerin sırası / adı / gizlenmesi, favorilerin ayrı sırası, sürükle-bırak. Varsayılan menüde ayrı "Hakedişler" ana menüsü ve Teklifler, Satışlar, Projeler, Kiralama, Fatura alt menüleri var.
- "Sisteme sor" yapay zeka yardımcısı kullanıcı isteğiyle kaldırıldı (2026-12-15).

## Cari hesap, Wolvox uyarlaması 1. adım (2026-12-11)

Plan: `planlar/wolvox-uyarlama-plani.md`. Wolvox'un CARIHR mantığı: bakiye saklanmaz, hareketlerin toplamıdır.

| Parça | Durum | Not |
|---|---|---|
| `AccountMovement` tablosu, müşteri / tedarikçi türü | Çalışıyor | Adım `0009_cari-hesap.sql`. Borç, alacak, vade, döviz alanları (döviz alanları henüz ekrandan girilmiyor). Müşteri formunda "Cari türü": müşteri, tedarikçi ya da ikisi. |
| Belgeden cari satırı | Çalışıyor | İş emri (Yapıldı / Tamamlandı tutarı borç, tahsilatlar alacak), müşterili satış, kiralama taksitleri (vade tarihli) ve tahsilatları, proje gelir kalemleri ve tahsilatları. Belge kaydedilince `lib/cari-core.ts` `syncCari` o belgenin satırlarını silip yeniden yazar (Wolvox ENTEGRASYON bağı). İş emrinde bu, her iş olayında (`woEvent`) olur. Açık hesap ödemesi ve geri alınan tahsilat sayılmaz. |
| Elle hareket | Çalışıyor | Cari ekstrede açılış bakiyesi, borç / alacak dekontu (kasasız), belgeye bağlı olmayan tahsilat ve tedarikçiye ödeme (kasa veya banka hareketiyle). "Geri al" kasaya ters kayıt yazar. |
| Ekranlar | Çalışıyor | Müşteri kartında cari bakiye ve "Cari ekstre"; `/musteriler/<id>/cari` (devreden, yürüyen bakiye, tarih süzgeci); Finans > Cari hesaplar (müşteri / tedarikçi süzgeci, belgelerle tutarlılık kontrolü, "Belgelerden yeniden yaz"). Yetkiler: `cari.view`, `cari.manage`. |
| Silme | Çalışıyor | Cari hareketi olan müşteri silinmez; toplu silmede belgeyle birlikte satırları da gider. |
| Henüz yok | Yok | Alış faturası ve masraf belgesinin cariye yazması (plan 4. adım), döviz kurlu hareket girişi, vade farkı / yaşlandırma raporu. |

- Mevcut kurulumda ilk açılışta Finans > Cari hesaplar > "Belgelerden yeniden yaz" bir kez basılmalı (eski belgelerin satırları yazılır). Demo bunu kendisi yapar.
- Çıkarım: kiralamada borç tarihi taksit vadesidir (Wolvox'ta vade tarihli cari satırı); iptal edilen sözleşme ve projede borç yazılmaz, alınmış tahsilat alacak olarak kalır.

## Belge numaraları, Wolvox uyarlaması 2. adım (2026-12-11)

- Wolvox `FATURAFISSAYAC` + `SAYAC_<ÖNEK>_<n>_GEN` karşılığı `DocCounter` tablosu (`prisma/sql/0010_belge-sayaci.sql`):
  kod, belge türü, açıklama, seri, başına / sonuna ekle, basamak, sıradaki numara, yıllık, varsayılan, kullanımda.
- `lib/doc-counter.ts`: `takeDocNo` numarayı tek `UPDATE ... RETURNING` ile alır (satır kilidi; 40 eşzamanlı alımda çakışma yok),
  kullanılmış numarayı atlar (Wolvox `D_FaturaU` denetimi), yıllık sayaç yılbaşında 1'e döner. Varsayılan sayaçlar ilk kullanımda açılır:
  SF, AF, CH Wolvox önekleri; SI, AI, MF, UF Sonka adlandırması (doğrulanmadı: Wolvox'ta bu belgelerin öneki firmaya göre değişebilir).
- Ayarlar > Belge numaraları (`/ayarlar/belge-numaralari`, `settings.general`): liste, sıradaki numara önizlemesi, yeni / düzenle.
- Elle cari harekette Belge no boşsa CH sayacından numara verilir. Fatura, alış ve üretim fişleri sonraki adımlarda bağlanacak;
  test ortamı e-Fatura numarası (`TST` + yıl + 9 hane) şimdilik eskisi gibi.
- Demo: sayaçlar açılır, numarasız elle cari hareketlere CH numarası verilir.

## Satış faturası, Wolvox uyarlaması 3. adım (2026-12-11)

- Wolvox `FATURAHR` karşılığı `InvoiceLine` tablosu ve `Invoice`'a `docNo` (iç belge no, `FATURA_NO`), `dueDate` (vade), `note` (`prisma/sql/0011_satis-faturasi.sql`).
  SQL adımı mevcut faturaların `lines` JSON'unu satır tablosuna taşır (iki kez çalışsa çoğaltmaz; uygulamadaki hesapla aynı sonucu verdiği denendi).
- Geçiş süresince ekranlar `lines` JSON'unu okumaya devam eder; her taslak kaydında ve kesimde satır tablosu JSON'dan yeniden yazılır (`lib/invoice-lines.ts`).
- Kesimde belge no satış faturası için SF, satış iade için SI sayacından verilir (taslakta numara yok, kesilince verilir). GİB / test numarası (`TST...`) ayrıdır, ona dokunulmadı.
- Cari: kesilmiş satış faturası cariye borç, satış iade alacak yazar; iptalde silinir (`lib/cari-core.ts`, refType `Invoice`).
  İş emri ve mağaza satışından gelen satırların borcu kendi belgesinden zaten yazıldığı için faturada tekrar yazılmaz; yalnız elle eklenen satırlar borçlandırır.
  Vade tarihi cari satırına geçer. Ekstrede belge no faturaya bağlanır.
- Fatura formunda vade ve açıklama; fatura sayfasında, listede ve PDF'te belge no.
- Demo: iş emrinden kesilmiş fatura, elle kesilmiş indirimli ve iki KDV oranlı fatura (30 gün vadeli), ona bağlı satış iade, bir taslak.
  Demoda müşterili mağaza satışı olmadığı için satıştan fatura örneği yok.

## Alış, alış iade ve masraf faturası, Wolvox uyarlaması 4. adım (2026-12-11)

- `Invoice`'a `docType` (`ALIS` | `ALIS_IADE` | `MASRAF`; Wolvox `FATURA_DURUMU`) ve `supplierInvoiceNo` (tedarikçinin fatura no) (`prisma/sql/0012_alis-faturasi.sql`).
  Alış belgeleri `direction = GELEN`, `docType` dolu; e-Fatura gelen kutusu (`docType` boş) ve satış ekranlarından ayrı tutulur.
- Yeni yetki `purchase.manage`. Ekranlar: Fatura > Alış / masraf (`/fatura/alis`, `/fatura/alis/yeni`, `/fatura/alis/[id]`). `/fatura/[id]` alış belgesini kendi sayfasına yönlendirir.
- Akış (`lib/purchase.ts`, demo da aynı kodu kullanır): taslak → "İşle" → iptal.
  İşleyince belge no AF / AI / MF sayacından; alış stoklu ürünü seçilen depoya sokar, alış iade çıkarır, masraf stoğa dokunmaz.
  Alış faturasında isteğe bağlı olarak ürün kartındaki alış fiyatı faturadaki indirimli KDV hariç birim fiyatla güncellenir (TL alışlı ürünlerde; dolar alışlı ürüne dokunulmaz). İptal alış fiyatını geri almaz.
  Cari: alış ve masraf alacak, alış iade borç yazar; vade ve tedarikçinin fatura no cari satırına geçer. İptal stoku ters kayıtla geri alır, cari satırı silinir.
- Aynı carinin aynı fatura numarası ikinci kez girilemez (Wolvox'taki mükerrer fatura uyarısı).
- Demo: Akuamax'tan iskontolu cihaz ve filtre alışı (vadeli), Saflık'tan parça alışı, Akuamax'a alış iade, "Demo Kargo ve Lojistik A.Ş." carisine masraf faturası, bir taslak.
- Yapılmadı: dövizli alış, e-Fatura gelen kutusundan alış belgesine çevirme.

## Stok maliyeti, Wolvox uyarlaması 5. adım (2026-12-11)

- `StockMovement`'a `unitCost` (KDV hariç birim maliyet), `amount` (|miktar| × birim maliyet), `date` (belge tarihi) ve `docLineId` (fatura satırı) eklendi;
  Wolvox `STOKHR`'deki fiyat / tutar / tarih alanlarının karşılığı (`prisma/sql/0013_stok-maliyet.sql`). SQL adımı, işlenmiş alış ve alış iade faturalarının eski hareketlerini fatura satırından doldurur.
- Alış faturası her satırın hareketine satırın indirimli KDV hariç birim fiyatını yazar; iptal, her hareketi aynı maliyetle tek tek ters kayda çevirir.
  Elle stok girişine isteğe bağlı "Birim maliyet" alanı eklendi. Satış, iş emri ve transfer hareketleri maliyetsizdir.
- Ağırlıklı ortalama maliyet (`lib/stock-cost.ts`): firma malı, maliyetli, transfer olmayan hareketlerden Σ(miktar × birim maliyet) / Σ miktar.
  Wolvox'un yöntemi (ortalama / FIFO) sorgularda görünmüyor; ağırlıklı ortalama seçildi (**doğrulanmadı**).
- Yeni sayfa Stok > Maliyet (`/stok/maliyet`, `stock.manage` ya da `finance.reports`): firma stoğu, son alış fiyatı, ortalama maliyet, stok değeri; "Tarihe kadar" ile geçmiş gün.
  Ortalaması olmayan üründe değer son alış fiyatıyla hesaplanır ve işaretlenir. Hareketler sayfası ve Excel'ine birim maliyet / tutar sütunları eklendi.
- Demo: açılış stoğu ürünün alış fiyatıyla maliyetli girilir; demo `db push` kullandığı için eski demo veritabanındaki alış hareketleri ve açılış stoğu `maliyet()` bölümünde doldurulur.
- Yapılmadı: satışta maliyet / kâr hesabı, dövizli maliyet, FIFO.

## Basit üretim, Wolvox uyarlaması 7. adım (2026-12-11)

- Wolvox `BASIT_URETIM` reçeteyi ve fiili üretimi aynı tabloda `DURUMU` ile ayırıyor; burada iki tablo (`prisma/sql/0015_uretim.sql`):
  `Recipe` + `RecipeLine` (reçete: mamul başına tek, `URETIM_KODU`, `MIKTARI`, `DIGER_MALIYETLER`, `DEPO_ADI`; satır: stok ya da hizmet `BLHZMKODU`,
  `MIKTARI`, `FIRE_MIKTARI`, `SABIT_MIKTARMI`, `DEPO_ADI`, `FIYATI`) ve `Production` + `ProductionLine` (üretim fişi: `S_URETIM_MIKTARI`, `S_FIRE_MIKTARI`,
  `S_NET_URETILEN`, `S_TPL_*` / `S_BRM_TOPLAM_MALIYET` karşılıkları; satırda gerekli miktar ve maliyet tutarı).
- Hesap `lib/production.ts`: gerekli miktar = (miktar + fire) × üretim / reçete miktarı (sabit satırda çarpılmaz); malzeme maliyeti üretim tarihindeki
  ağırlıklı ortalama maliyet, yoksa ürün kartındaki TL alış fiyatı; hizmet satırında reçetedeki birim bedel; diğer maliyetler reçete miktarı başına yazılıp
  üretime göre çarpılır; birim maliyet = toplam / net üretilen. Wolvox'un `MALIYET_TIPI` seçenekleri ve diğer maliyetlerin neye bağlı olduğu şemadan
  anlaşılmıyor (**doğrulanmadı**).
- Stok: malzemeler `OUT` (birim maliyetle, ortalamayı değiştirmez), net mamul `IN` (birim üretim maliyetiyle, mamulün ortalamasına katılır), `refType='Production'`.
  İptal fişi silmez, hareketleri aynı maliyetle ters yazar. Malzeme yetmiyorsa üretim durur; "stok eksiye düşebilir" kutusuyla yine de üretilir.
- Belge no: Ayarlar > Belge numaraları "Üretim fişi" (UF00001...). Depo yalnız merkez / şube.
- Ekranlar: Stok > Üretim (`/stok/uretim` fişler, `/stok/uretim/receteler`, `/stok/uretim/recete/[id]`, `/stok/uretim/yeni` önce hesap sonra kayıt, `/stok/uretim/[id]` fiş ve iptal);
  stok hareketlerinde fişe bağlantı. Yetki `stock.manage`.
- Silme: üretim yapılmış reçete silinemez (kullanımdan kaldırılır); reçetede ya da üretimde geçen ürün / hizmet silinince pasife alınır; toplu silmede "Ürünler" reçeteleri ve üretim fişlerini de siler.
- Demo: "3'lü yedek filtre seti" (URT-SET3, diğer maliyetli) ve "5 aşamalı arıtma montaj kiti" (URT-KIT5, montaj hizmeti ve fireli musluk satırlı) reçeteleri;
  fireli bir üretim, bir üretim ve bir iptal edilmiş üretim.
- Yapılmadı: parçalama (`BASIT_URETIM_PRC*`, bir üründen çok ürün), seri / lot (`URETIM_SERILOT`), siparişten üretim (`SIPARISHR_URETIM_DETAY`),
  sarf malzeme fişi (`SARFMLZM_FISI`), MRP (iş emri, operasyon, makine, fason).

## Atölye servisi ve dış servis, Wolvox uyarlaması 6. adım (2026-12-11)

- İş emrine Wolvox `SERVIS` alanlarının karşılığı eklendi (`prisma/sql/0014_servis.sql`): geliş anı / teslim alan personel / getiren (`GELIS_*`),
  teslim anı / teslim eden / teslim alan (`TESLIM_*`), müşterinin bildirdiği arıza (`MUSTERI_ARIZA`), ek parçalar (`EK_PARCALAR`), garanti (`GARANTI_DURUMU`).
  Wolvox'ta garanti sayısal bir alan; değerlerin anlamı bulunamadı, burada evet / hayır (**doğrulanmadı**).
- Yeni tablo `WorkOrderExternal` (Wolvox `SERVIS_DISSRV`): tedarikçi cari, gidiş / dönüş tarihi ve evrak no, "Ücreti" (`ISLEM_UCRETI_1`) ve "Yansıtılacak Ücret" (`ISLEM_UCRETI_2`).
  Ücret tedarikçinin carisine alacak yazar (`DIS_SERVIS`, iş emrinin cari satırlarıyla birlikte yeniden yazılır); yansıtılacak ücret işe "Dış servis · firma" kalemi olarak eklenir
  (Wolvox'taki "Dış servis ücret toplamı servis fişine aktarılacaktır" davranışı). Bir işte birden fazla dış servis olabilir.
- Ekranlar: iş emri sayfasında Atölye servisi bölümü (kayıt yoksa kapalı gelir; düzenleme `workorders.edit`), İş emirleri > Atölye / dış servis (`/is-emirleri/atolye`), servis formunda geliş / arıza / ek parça / teslim.
- Kurallar: dış servisten dönmeyen cihaz teslim edilemez; teslim edilmiş iş dış servise gönderilemez; dış servis kaydı olan iş ve dış servis firması olan cari silinemez;
  tamamlanmış işe ücret yansıtmak yalnız süper yöneticide (kalem kuralıyla aynı).
- Demo: "Demo Motor Sargı Atölyesi" carisi; serviste bekleyen, dış serviste, garantili (dış servisten dönmüş) ve teslim edilmiş birer cihaz.
- Yapılmadı: tanımlanabilir servis durumları (`SERVIS_FISDURUMU`), parça / işçilik / KDV ayrımı, dış servis için ayrı belge no sayacı.

## Demo modu (2026-12-11)

- `npm run demo` / `demo-baslat.bat`: PostgreSQL kurmadan, gömülü veritabanıyla (`embedded-postgres`, devDependency) örnek verili demo.
  Ayarlar ve veritabanı `.demo/` altında (git-ignore). İlk açılışta tablo + seed + `prisma/demo-veri.ts`, kod değiştiyse derleme.
- Örnek veri: 12 uydurma müşteri (adres, cihaz), 2 teknisyen, 8 ürün ve açılış stoğu, araç aktarımı, 13 iş emri (tüm durumlar),
  tahsilatlar (nakit/havale) kasa ve banka hareketiyle, hakedişler, merkeze teslim, giderler, 3 teklif, bakım hatırlatmaları.
- `prisma/demo-veri.ts` her açılışta çalışır; bölümler kendi kaydı varsa atlanır, böylece yeni modüllerin örnekleri eski demo veritabanına da gelir.
  Cari bölümü: 2 tedarikçi (biri hem müşteri), açılış bakiyeleri, borç dekontu, cari tahsilat, tedarikçiye nakit ödeme; belgelerin cari satırları.
- Linux'ta (root dahil) denendi: ilk kurulum, giriş, sayfalar, Ctrl+C ile kapatma, yeniden açılış, açık kalan veritabanını yeniden kullanma, `--sifirla`.
  **Windows'ta henüz denenmedi.**

## Çek / senet, Wolvox uyarlaması (2026-12-12)

- Yeni tablolar (`prisma/sql/`): `Cheque` (Wolvox `CEK_SENET`), `ChequeMovement` (`CEK_SENET_DT`), `ChequeBordro` (`CEK_SENET_BORDRO`), `ChequeBook` (`BANKA_CEKSENET`).
  Evrak türleri Wolvox'taki dört tür: müşteri çeki, müşteri senedi, kendi çekimiz, kendi senedimiz (`EVRAK_TURU` 1-4).
- Akışlar Wolvox'un hareket formundaki geçişlerle aynı: müşteriden portföye; portföyden kasaya tahsil, takasa, banka kredisine, satıcıya ciro, müşteriye iade;
  takastan / krediden tahsil ya da portföye iade; cirodan iade; kendi evrakımız "ödenmedi"den kasadan / bankadan ödendi ya da satıcıdan iade alındı;
  kısmi ödeme (kalan sıfırlanınca evrak kapanır); karşılıksız / protesto işareti ve masrafı. Son işlemi geri al (Wolvox Shift+F3) ve evrak silme
  (yalnız işlem görmemişse). Yalnız işlem görmemiş portföydeki / ödenmemiş evrak düzeltilir. Aynı türde, aynı bankada aynı numara ikinci kez kaydedilmez.
- Bakiye saklanmaz: müşteri evrakı girişi müşteriye alacak, kendi evrakımız satıcıya borç; ciro satıcıya borç, cirodan iade alacak; müşteriye iade borç,
  satıcıdan iade alacak (`lib/cari-core.ts`, refType `Cheque`, "Belgelerden yeniden yaz" ve tutarlılık kontrolüne dahil). Tahsil ve ödeme yalnız kasa / banka hareketi yazar
  (`CEK_TAHSIL`, `CEK_ODEME`); geri almada ters kayıt (`IADE`), kasa izi kalır.
- Ekranlar: Finans > Çek / senet (`/finans/cek-senet`): özet, süzgeçli liste, seçilenlere toplu işlem (durum bordrosu), Excel; yeni giriş bordrosu
  (tek cari, satır ekleme, toplu giriş: adet / ilk vade / vade artışı / tutar / ilk numara); evrak kartı (hareketler, cari etkisi, kasa hareketleri, işlemler);
  bordrolar; çek defterleri (sıradaki yaprak kendi çekimize verilir). Cari ekstresinde satırlar evrağa bağlanır. Yetkiler `ceksenet.view`, `ceksenet.manage`.
  Belge numaraları: `CS` (portföy no, Wolvox `SAYAC_CS`), `CSB` (bordro, Wolvox `SAYAC_CSB`).
- **Doğrulanmadı:** Wolvox kodlarının bir kısmı (aşağıdaki doğrulama bölümüne bakın); banka kredisinin kredi hesabı muhasebesi (burada yok);
  protesto masrafının cariye yazılışı; kısmi ödemesi olan evrakın ciro / bankaya verilmesinin yasaklanması (Sonka kuralı).
- Demo: 5 müşteriden ve 2 tedarikçiyle 13 evrak; takastan tahsil, portföyde, ciro edilmiş, kısmi ödenmiş senet, karşılıksız çıkıp protesto edilip iade edilmiş,
  kredide, kasaya tahsil, toplu takas bordrosu, defterden kesilmiş iki kendi çekimiz (biri ödendi), ödenmemiş kendi senedimiz.
- Yapılmadı: döviz çek / senet ve havuz, şube transferi, kara liste (cari kartında alan yok).
- **Müşteri isteği (2026-12-15):** Teminat evrakı (Wolvox `TEMINAT_MI`, `Cheque.isCollateral`): bordroda ya da evrak düzeltmede işaretlenir; girişte cariye yazılmaz, tahsil / kısmi ödeme / ödeme edildikçe borçtan düşer (`TEMINAT_TAHSIL`, `TEMINAT_ODEME`), iadesi cariye yazılmaz, ciro edilemez. "Banka kredisine verildi" adı "Bankaya teminata verildi (kredi)", durumu "Bankada (teminatta)" oldu. Evrak kartında ön / arka yüz görseli (Attachment `Cheque`). Listede teminat süzgeci, "önümüzdeki 7 / 30 gün" kısayolu (`?gun=7|30`), PDF liste. Vade takvimi (`/finans/cek-senet/takvim`): ay görünümü, gün ve hafta başına alınacak / ödenecek toplamı. Bordro yazdırma (`/finans/cek-senet/bordro/<id>/pdf`). Operasyon Merkezi'nde "Çek / senet vadeleri" kartı (vadesi geçmiş, 7 gün, 30 gün).

### Çek / senet testi (2026-12-12, temiz demo)
- `npm ci`, veritabanı adımı `prisma/sql/0016_cek-senet.sql` (yalnız CREATE, DROP yok), `npm run typecheck` temiz.
- Temiz demo (`--sifirla`): 13 evrak, 9 bordro, 1 çek defteri yüklendi; cari kontrolü "hepsi belgeyle tutuyor".
- Duman testi: çek / senet sayfaları (liste ve filtreler, yeni bordro, toplu giriş, evrak kartları, bordrolar, defterler, Excel) 200. `scripts/routes.txt` ve `scripts/smoke.mjs` çek / senet yollarıyla genişletildi.
- Form testleri (act.mjs): müşteri çeki bordrosu, aynı numara reddi, kısmi tahsil (kasa + banka, kalan bitince kapanma), kalanı aşan kısmi reddi, kısmi ödenmiş evrakta takas / ciro reddi, geçmiş tarihli işlem reddi, son işlemi geri alma (ters kasa kaydı), evrak düzeltme ve silme, toplu ciro (biri uymazsa hiçbiri), ciro iadesi, kısmi ödenmiş evrakta müşteriye iade (cariye kalan tutar), defterden kendi çeki (numara sırası), kendi çekini kasadan ödeme (eksi kasa hareketi), defter kaydı ve bitiş < başlangıç reddi, giriş bordrosunu evraklarıyla silme. Her adımdan sonra cari kontrolü temiz, artık cari / kasa satırı yok.

### Çek / senet Wolvox kodlarının doğrulanması (2026-12-12)
- Gerçek WOLVOX.FDB ve werp.exe içindeki SQL ile yalnız okuyarak karşılaştırıldı. Evrak türleri 1-4 ve hareket adları doğru çıktı.
- Doğrulanan: açık evrak kümesi müşteri çekinde EVRAK_DURUMU IN (11,12,14,16), müşteri senedinde IN (21,22,24); ikinci hanede 3 ve 5 kullanılmıyor; 1 = portföy; 2 = bankada, alt durumu BANKA_DURUMU; Tahsil Edildi `EVRAK_DURUMU + 2` ile yazılıyor; protesto durum değil, `PROTESTO_OLDU` işareti (+ `PROTESTO_MASRAFI_KPB`); teminat ayrı `TEMINAT_MI` işareti.
- Düzeltilen: `lib/cheque.ts` içindeki eski eşleşme (tahsil x3, iade x5) kaldırıldı. Yeni `WOLVOX_CODE` her durum için ikinci haneyi ve doğrulanıp doğrulanmadığını tutuyor; `wolvoxMapping()` EVRAK_TURU, EVRAK_DURUMU, PROTESTO_OLDU ve TEMINAT_MI karşılığını veriyor. Evrak kartı bunu "Wolvox karşılığı" satırında gösteriyor.
- Hâlâ doğrulanmadı: 4 = ciro (büyük olasılık), çekte 6'nın anlamı (banka kredisi ya da teminat olabilir), takas / kredi için BANKA_DURUMU değerleri, +2 sonrası kodun anlamı, iadenin kodu, kendi çek / senedimizin (EVRAK_TURU 3, 4) kodları. Sonka'nın kendi durumları ve ekranları değişmedi.
- Test: tip denetimi ve `next build` temiz; demo üzerinde çek / senet sayfaları 200, evrak kartlarında Wolvox karşılığı doğru görünüyor.

### Güvenlik denetimi (2026-12-12)
- Kapsam: 241 sunucu işlemi (203'ü yetki kontrolü, 22'si oturum kontrolü yapıyor; korumasızlar giriş, portal, ödeme başlatma ve potansiyel müşteri formu), dosya ve dışa aktarma yolları, dış bağlantılar (SSRF), oturum ve gizli anahtarlar. Kritik açık bulunmadı.
- Düzeltilen (yüksek): yalnız "kullanıcı yönetimi" yetkisi olan biri süperadmin ya da daha yetkili kullanıcının şifresini, rolünü, 2FA'sını değiştirebiliyordu. Artık yalnız kendi yetkilerinin hepsini kapsayan rollerdeki kullanıcıları yönetebilir; rol yöneticisi de yalnız kendinde olan yetkileri verebilir.
- Düzeltilen (orta): sahte `X-Forwarded-For` ile giriş sınırı aşılabiliyordu (yeni `TRUSTED_PROXY_HOPS`); portal kayıtlı numarayı ele veriyordu ve SMS sınırsızdı; giriş sonrası `?next=` ile dış siteye yönlendirme (sekme karakteriyle); `.env.example` içindeki örnek anahtar kabul ediliyordu; canlıda demo kullanıcıları yüklenebiliyordu; IPv6 adresleriyle iç ağa istek (SSRF); "düzenle" yetkisiyle iş bitirme; teknisyenin başka müşteriye not ve konum yazması; santralden kayıtsız numarayı arama.
- Düzeltilen (düşük): iş emrinde müşteriye ait olmayan cihaz / satış / kiralama numarası, kiralama ve satıştan teknisyen atamada yetki, dışa aktarmalarda sayfa yetkisiyle uyum, e-Fatura portal linkinde `javascript:`, ödeme sayfasında ham hata, adres değişince eski şifrenin yeni adrese gitmesi, Excel "zip bombası", boş portal anahtarı, girişte zamanlamayla kullanıcı tahmini.
- Bağımlılıklar: `npm audit` 10 açık (5 yüksek) → 0 (`package.json` içinde `overrides`).
- Test: `npx tsx --conditions=react-server scripts/guvenlik-test.ts` (8 test), `scripts/efatura-test.ts` (18 test), tip denetimi ve `next build` temiz; yerel demoda teknisyen / satış / kullanıcı yöneticisi olarak 13 saldırı denemesi reddedildi, yönetici akışları çalışıyor.
- Açık (karar gerekiyor): teknisyen kendi işinde birim fiyatı değiştirebiliyor; `backup.restore` yetkisi fiilen süperadmin demek (yalnız süperadmine verilmeli); şubeler arası veri ayrımı yok; teknisyen tahsilatta herhangi bir POS / bankayı seçebiliyor; `/api/dosya` dosya bazında sahiplik kontrolü yapmıyor (adlar tahmin edilemez); CSP `unsafe-inline`; santral webhook anahtarı adreste; PayTR imzasız `payment_amount` ile karşılaştırıyor.
- Canlıya çıkışta: rastgele `AUTH_SECRET` ve ayrı `DATA_KEY` (yalnız yeni kurulumda), `TRUSTED_PROXY_HOPS` vekil sayısına göre, HTTPS `APP_URL`, `MOCK_INTEGRATION_URL` / `ALLOW_PRIVATE_INTEGRATION_HOSTS` / `SEED_DEMO` / `PORTAL_TEST_CODE` boş, veritabanı kullanıcısı Postgres süper kullanıcısı olmasın, `BACKUP_PASSWORD` dolu, demo ve örnek hesaplar silinsin.

## Proje deposu ve proje maliyeti (2026-12-17)
Müşteri isteği: proje kodlu iş, depodan projeye stok ayırma, kalem, alış / satış faturası, her aşamada maliyet ve buna göre fiyat.
Wolvox'ta proje tablosu yok; karşılığı ayrı DEPO + Depo Transferi (STOKHR.BLDEPOTRS_KODU) ve masraf merkezi (doğrulanmadı, şemadan çıkarım). Kopyada aynı mantık:
- **Her projenin deposu:** proje açılınca `Proje: <kod>` adlı PROJE türü depo açılır (eski projelerde sayfa ilk açılışta). Şema: `WarehouseType.PROJE`, `Warehouse.projectId`, `Project.targetMargin`; SQL adımı `0033_proje-deposu.sql` (yalnız ekleme).
- **Projeye stok aktar:** proje sayfasında Proje deposu bölümü. Seçilen depodan proje deposuna iki TRANSFER hareketi (refType ProjectTransfer). Eldekinden fazlası aktarılmaz; proje deposundan başka projeye doğrudan aktarılmaz. Seri / lot izlenen üründe numara yazılır. "Depoya geri gönder" ters transfer.
- **Kullanılan malzeme:** kalem eklerken depo varsayılanı proje deposu (içinde mal varsa); proje deposundakinden fazlası kullanılamaz, başka projenin deposu seçilemez. Gider = o tarihe kadarki ağırlıklı ortalama alış maliyeti (KDV hariç), yoksa kartındaki alış fiyatı.
- **Alış faturası:** projede "Alış faturası" düğmesi proje ve deposu seçili açar; formda proje seçilince depo kendiliğinden proje deposuna geçer. Proje deposu seçilip proje boş bırakılırsa belge o projeye bağlanır; başka projenin deposu seçilemez; kapanmış projenin deposuna işlenemez. Bağlı alış faturaları projenin belge listesinde görünür.
- **Çift sayım yok:** proje deposundaki mal gider sayılmaz, kullanılınca sayılır. Maliyet ve fiyat bölümü: aşama aşama malzeme ve işçilik / masraf / taşeron, harcanan, depoda bekleyen (ortalama maliyetle), toplam; hedef kâr oranı girilince önerilen fiyat (KDV hariç; bütçe varsa bütçeye göre de).
- **Kapanış:** proje Tamamlandı / İptal yapılınca depoda mal kalmışsa uyarı verir; "Kalanın hepsini projede kullanıldı say" (iptal projede yok) ya da "Depoya geri gönder". Depo boşalınca seçim listelerinden kalkar; proje yeniden açılınca geri gelir.
- Satış faturası, satış siparişi ve internetsiz saha ekranı depo listelerinde proje depoları görünmez. Ayrılan stok sayfası artık yalnız müşteri için; projeye ayırma proje deposuna aktarımla yapılır (eski proje ayırmaları listede kalır).
- Demo testi: proje aç, depo açıldı; 5 aktar, 500 aktar (hata), proje deposundan aktar (hata), 2 kullan (ortalama maliyet 4.189,55), 10 kullan (hata), masraf, 1 geri gönder, kâr %25, alış faturası proje deposuna (proje kendiliğinden bağlandı), kapat (uyarı), kapalıya kalem (hata), kapalı proje deposuna alış işle (hata), kalanı kullanıldı say (depo listeden kalktı), yeniden aç (depo geri geldi). typecheck temiz.

## Kişiye ait depo kaldırıldı (2026-12-17)
Müşteri isteği: teknisyenlerin ya da çalışanların ayrı deposu olmasın; yalnız depolar ve proje depoları olsun.
- Yeni kullanıcıda araç deposu açılmaz (yalnız kasa). Depolar sayfasında plaka alanı yok; yeni depo şube deposu olarak açılır.
- İş emrine ürün eklemek için teknisyen gerekmez. Ürün teknisyenin şubesindeki merkez / şube deposundan, yoksa ana depodan düşer (`lib/ledger.ts` `workWarehouseId`). Seri / lot kontrolü de bu depoya bakar.
- Stok sayfası herkese tüm depoları gösterir; işlem yetkisi olmayan salt okunur görür ("stock.ownVan" yetkisinin adı "Stok durumunu görür (işlem yapmaz)"). İnternetsiz ekranda araç deposu bölümü yok.
- Eski veri: sunucu ilk açılışta (`lib/veriDuzelt.ts` `kisiselDepolariKaldir`, bir kez, Setting `veri.kisiselDepoKaldir`) her etkin araç deposundaki stoku ve seri numaralarını sahibinin şube deposuna, yoksa ana depoya TRANSFER hareketiyle taşır, ayrılmış stokları oraya bağlar ve depoyu pasif yapar. Hareket geçmişi silinmez.
- Eski iş kalemi araçtan düşülmüşse, kalem değişince ya da silinince stok araca değil yeni depoya döner (`syncItemStock` eski araç anahtarını depoya çevirir). Seri izlenen ve araçtan düşülmüş eski bir kalemin düzenlenmesi denenmedi (doğrulanmadı; demoda böyle kalem yok).
- Demo testi (masaüstü 1366 ve telefon 390): 2 araç deposundaki 36 adet Merkez depoya geçti, ürün toplamları değişmedi; stok girişi, Merkez → Proje transferi; teknisyensiz işe ürün ekle (Merkez −2), kaldır (geri), teknisyen ata (stok yerinde), işi bitir ve tamamla; araçtan düşülmüş eski kalemi kaldır (Merkez +1) ve miktarını artır (Merkez −1), araç depoları 0 kaldı; teknisyen telefonda stok sayfasını salt okunur, tüm depolarla gördü; kullanıcılar, depolar, eksi stok, hareketler, internetsiz sayfa açılıyor. typecheck temiz.

## Takvim (2026-12-18)

Müşteri isteği: sol menüye Takvim; borç, alacak, çek, bakım günü gibi kayıtlar takvim üzerinde. Kullanıcının kadir ERP'sindeki takvim örnek alındı (ay / hafta / gün, ay-yıl seçimi, Bugün, güne tıklayınca o günün kayıtları, hatırlatma ekle / tamamlandı, hatırlatmayı sürükleyerek taşıma, alınacak çek yeşil / ödenecek kırmızı).

- Sol menüde "Ana sayfa"nın altında **Takvim** (`/takvim`). Görünme yetkisi: kaynaklardan herhangi birinin yetkisi.
- Kayıtlar ayrı tabloda tutulmaz, `lib/takvim.ts` her açılışta mevcut verilerden toplar (şema değişikliği yok). Kişi yalnız yetkisi olan katmanları görür:
  - **Servis** (workorders.viewAll / own): randevusu ya da planlanan günü olan işler, iptaller hariç; servis takvimiyle aynı kural. Teknisyen yalnız kendi açık işlerini görür. Acil işler kırmızı, yapılanlar üstü çizili.
  - **Bakım** (maintenance.manage): açık bakım hatırlatmaları ve etkin sözleşmelerin gelecek bakım günü.
  - **Borç (B) / Alacak (A)** (cari.view): cari açık kalemlerin vadesi (FIFO ile kapanmamış tutar); Borç = cari bize borçlu, Alacak = cari bizden alacaklı.
  - **Çek / senet** (ceksenet.view / manage): açık evrakların vadesi; alınacak yeşil, ödenecek kırmızı.
  - **Kredi kartı** (finance.allCash): ödenmemiş ekstrenin son ödeme günü.
  - **Görev / Hatırlatma** (tasks.own / all): kişinin kendi görevleri ve hatırlatmaları (kapananlar üstü çizili).
- Görünümler: Ay (7 sütun; telefonda hücrede renkli noktalar), Hafta, Gün. Önceki / sonraki, Bugün, ay ve yıl seçimi. Renkli düğmelerle katman gizlenir; seçim tarayıcıda (localStorage `takvim.gizli`) saklanır.
- Güne tıklayınca sağda (dar ekranda altta) o günün kayıtları; kayda tıklayınca ilgili sayfa. Seçili gün adres satırına yazılır (`?g=ay&t=yyyy-mm-dd`), işlemden dönünce aynı gün açık kalır.
- Hatırlatmalar "Görevler ve hatırlatmalar"daki kayıtların kendisi: takvimden o güne hatırlatma eklenir (`createReminder`), "Tamamlandı" ile kapanır (`finishReminder`), açık hatırlatma başka güne sürüklenir ya da telefonda "Taşı" ile taşınır (yeni `moveReminder`: saat aynı kalır, telefon bildirimi yeniden gönderilsin diye `notifiedAt` sıfırlanır, işlem geçmişine yazılır).
- Kılavuz: Görevler ve hatırlatmalar > Takvim.

Deneme (bulut demosu, yönetici masaüstü 1366 ve telefon 390 / 360, teknisyen ve satış telefonda; 24 deneme geçti):
- Menüde Takvim; ay ızgarası; güne tıklayınca panel; katman gizleme; hatırlatma ekleme (22 Aralık 14:30), sürükleyip 24 Aralığa taşıma (saat 14:30 kaldı), Tamamlandı; olaya tıklayınca iş emri açıldı; hafta ve gün görünümü; ay ve yıl seçimi, Bugün, sonraki ay.
- Telefonda yatay taşma yok (390 ve 360), hücrede noktalar, dokununca gün paneli, hatırlatma ekleme ve "Taşı" ile başka güne geçirme.
- Teknisyen yalnız "Servis" katmanını ve kendi işlerini görür, hatırlatma formu yok (rolünde görev yetkisi yok). Satış: Servis, Bakım, Görev, Hatırlatma.
- Fatura / stok denemeleri (fs.mjs) ve bildirim zili denemeleri yeniden geçti; `npm run typecheck` temiz. Deneme kayıtları silindi (veritabanı deneme öncesine döndürüldü).

## Bildirim zili (2026-12-18)
Müşteri isteği: sağ üstte bir zil; bakım zamanı yaklaşanlar, o günün borç ve alacakları gibi bildirimler.
- Sağ üstte, kullanıcı adının solunda zil (`components/notif-bell.tsx`). Liste `lib/bildirim.ts` içinde her istekte mevcut kayıtlardan hesaplanır (yeni tablo yok, şema değişmedi); `/api/bildirimler` verir. Sayfa açılınca ve 5 dakikada bir yenilenir.
- Kişi yalnız yetkisi olanı görür: bakım zamanı 7 gün içinde ya da geçmiş müşteriler ve aktif bakım sözleşmeleri (teknik servis ve bakım yetkisi; gün sayısı Setting `bildirim.bakimGun`), bugün vadesi gelen alacak / borç tek tek ve vadesi geçmişlerin sayısı ile toplamı (cari), bugün vadeli çek / senet ve vadesi geçmiş açık evraklar (çek / senet), son ödemesi 3 gün içinde ya da geçmiş kredi kartları (tüm kasalar), kendi bugünkü / geciken görevleri ve zamanı gelen hatırlatmaları (görevler), açık acil işler (tüm işleri gören) ya da kendisine atanmış acil işler (teknisyen).
- Sayı yeni bildirimleri gösterir; zil açılınca o an listede olanlar okundu sayılır (kişi başına Setting `bildirim.okundu:<kullanıcı>`, cihazlar arası). Tarih ya da tutar değişince bildirim yeniden yeni sayılır. Kayıt kapanınca listeden düşer.
- Telefonda zil kullanıcı simgesinin solunda; liste ekran genişliğinde açılır. Üst satır taşmasın diye telefonda görünüm seçicisinin simgesi gizlendi, 400 px altında düğmeler biraz daraldı.
- Demo testi (masaüstü 1366, telefon 390 ve 360; yönetici ve teknisyen): zil ve sayı, açınca sayının sıfırlanması ve yenileyince geri gelmemesi, Esc ile kapanma, bildirime tıklayınca sayfanın açılması, listenin ekrandan taşmaması; bugün vadeli çek, bugün vadesi gelen alacak, bugünkü bakım, görev ve acil iş için deneme kayıtlarıyla doğru satırlar çıktı; teknisyen yalnız kendisine atanmış acil işi gördü. Fatura ve stok testleri (fs.mjs) yeniden geçti. typecheck temiz.
- Kılavuz: Görevler ve hatırlatmalar > Bildirim zili.

## Fiyat listesi örnek verisi (2026-12-18)
Müşteri isteği: fiyat listelerine örnek veri.
- `prisma/demo-veri.ts` içinde yeni `fiyatListeleri()` bölümü. Demo her açılışta çalıştığı için kurulu demolara da bir sonraki açılışta gelir. Her liste adına göre bir kez eklenir; aynı adda liste varsa dokunulmaz, tekrar açılışta çift kayıt olmaz. Satırlar ürün koduyla bulunur, olmayan ürün atlanır. Şema değişmedi, var olan veri değişmez.
- Tedarikçi (alış) listeleri, KDV hariç:
  - Akuamax güncel alış listesi (TL, 8 ürün, geçerlilik bugünden 60 gün önce başlar, yaklaşık 10 ay sonra biter).
  - Akuamax önceki dönem alış listesi (TL, 6 ürün, süresi geçmiş; fiyatlara karışmaz, geçmiş için örnek).
  - Saflık yedek parça EUR listesi (EUR, 6 ürün, iki üründe %5 iskonto; güncel kurla TL'ye çevrilir).
- Satış listeleri: Örnek Kafe kurumsal fiyatları (yalnız Örnek Kafe; KDV dahil, cihazlarda %5 iskonto) ve Bayi fiyat listesi (EUR, KDV hariç, müşteri kartından bağlanabilir; hiçbir müşteriye bağlı gelmez). Genel liste eklenmedi, diğer müşterilerin satış fiyatı değişmez.
- Döviz örneği EUR seçildi: bulut demosunda USD kuru yok (TCMB çekilemiyor), EUR kuru demo verisinde var. Kuru olmayan dövizli liste alışta uygulanmaz.
- Demo testi (masaüstü 1366, telefon 390; 17 deneme geçti): iki sekmede doğru listeler, EUR liste detayı, PDF ve Excel dışa aktarma; Akuamax'tan alış faturasında membran 385 TL ve cihaz 3.950 TL (süresi geçmiş liste değil), Saflık'tan basınç tankı 11,20 EUR → 580,72 TL ve %5 iskonto; satın alma siparişinde aynı fiyatlar ve liste notu; Örnek Kafe'ye satışta kurumsal fiyat, diğer müşteride ürün kartı fiyatı; telefonda taşma yok. Fatura ve stok testleri (fs.mjs) yeniden geçti. typecheck temiz.

## Fiyat listesi: iskonto kutusu ve süresi dolan listeler (2026-12-18)
Müşteri geri bildirimi: fiyatın yanındaki ikinci kutunun iskonto olduğu anlaşılmıyordu (başlığı uzakta kalıyordu); bitiş tarihi geçmiş liste "Geçerli" görünüyordu.
- Liste detayında (listedeki ürünler ve ürün ekleme arama sonuçları) fiyat ve iskonto kutuları artık kendi başlıklarının altında; iskonto kutusunun içinde "İsk. %" yazar. Kaydet / Ekle düğmesi satır sonunda; kutular `form=` ile o forma bağlı.
- Telefonda bu satırlar diğer satır formları gibi kart olarak alt alta gelir, her kutunun yanında sütun adı yazar (`globals.css`: kutusu `form=` ile bağlı tablolar da kart düzenine alındı).
- Liste tablolarında Durum tarihe de bakar: kapalıysa "Kapalı" / "Eski", bitiş tarihi geçmişse "Süresi doldu", başlangıcı gelecekteyse "Henüz başlamadı", yoksa "Kullanımda" / "Geçerli". Fiyat hesabı zaten yalnız açık ve tarihi içindeki listeyi kullanıyordu; değişmedi.
- Demo testi (masaüstü 1366, telefon 390; 17 deneme): durumlar, kutuların başlık altında olması, Kaydet, aramadan ürün ekleme, Çıkar, telefonda kart düzeni ve taşma yok. Önceki fiyat listesi denemeleri (17) ve fatura / stok testleri (fs.mjs) yeniden geçti. typecheck temiz. Deneme kayıtları silindi.

## Telefonda dosya yükleme satırı (2026-12-18)
- Müşteri isteği: telefonda fiyat listesinin altındaki dosya yükleme satırı kartın dışına taşıyor, "Yükle" düğmesi yarım görünüyordu.
- Neden: dosya seçme kutusu kendi doğal genişliğiyle (yaklaşık 400 px) `.inline` satırını kartın dışına itiyordu.
- Düzeltme (`app/globals.css`, telefon bölümü): `.inline > input[type=file]` tam satır alır ve karta sığar; telefonda `.inline` en fazla kart genişliğinde. Personel kartındaki fotoğraf bloğuna `minWidth: 0` eklendi.
- Denendi (390 ve 360 px): fiyat listesi detayı, müşteri, proje, personel (belge ve fotoğraf), iş emri, banka hesabı, ürün, genel ayarlar (logo), toplu yükleme sayfaları (potansiyel müşteri, hakediş, stok, iş emri, müşteri), yedekleme. Hiçbirinde taşma yok. Kredi kartı sayfası örnek kayıt olmadığı için denenmedi (doğrulanmadı).

## Giriş hesaplarına otomatik personel kartı (2026-12-18)
- Müşteri sorusu: programda iki teknisyen girişi varken personel listesi boştu. Giriş hesabı (Ayarlar > Kullanıcılar) ile personel kartı (Personel) ayrı kayıt; kart elle açılıp "Giriş hesabı" kutusuyla bağlanıyordu.
- Müşteri seçimi "Otomatik kart": `lib/personelKarti.ts` yeni giriş hesabına bağlı personel kartı açar (ad soyad, rol adı unvan olarak, şube, cep, e-posta). Süperadmin ve Partner hesaplarına açılmaz. Hesabın kartı varsa dokunmaz; girişi olmayan aynı adlı tek bir kart varsa yeni kart açmaz, onu bağlar.
- Kullanıcı eklenince ve rolü değişince çalışır (`app/actions/settings.ts`).
- Var olan kurulumlar: `lib/veriDuzelt.ts` sunucu açılışında bir kez (Setting `veri.girisPersonelKarti`) mevcut hesaplara kart açar. Demo böylece iki teknisyen ve satış kartıyla gelir.
- Denendi: açılışta 3 kart açıldı, yönetici kartsız; yeni teknisyen hesabına kart açıldı; aynı adlı girişsiz karta yeni kart açılmadan bağlandı; genel denemeler temiz.

## Yetkiler Personel'de, yalnız yönetici (2026-12-18)
- Müşteri isteği: "yetki personel içinde olsun ve sadece yöneticiye görünür olsun". Hangi yetkilerin olacağını müşteri sonra planlayacak; yetki anahtarları ve rol/kişi mantığı değişmedi.
- Roller sayfası `ayarlar/roller` → `personel/yetkiler` taşındı (Personel menüsünde "Yetkiler", yalnız Süperadmin görür; menüde `SUPER_ONLY` sözde yetkisi). Eski adres yeni sayfaya yönlenir; Ayarlar'dan Roller kaldırıldı.
- [2026-12-29] Teknik Servis > Değerlendirmeler (`/is-emirleri/degerlendirmeler`): müşterinin değerlendirdiği servisler tarih, müşteri, teknisyen, yıldız, yorumla; teknisyene göre süzülür; `workorders.viewAll` ister (teknisyen göremez), para yok. Veritabanı adımı yok.
- [2026-12-28] İzinler sayfasında yıllık izin hakkı yerinde değişir (satırda Düzenle → kutu + Kaydet, hr.manage; yetkisiz Düzenle görmez). Kutu yalnız yıllık hakkı yazar, devreden izin altında ayrıca görünür ve değişmez. Yıllık hakta sınır yok (müşteri: "sınır koyma ne yazılırsa o"); yalnız sayı olmayan ya da alana (Decimal 5,1) sığmayan değer reddedilir. Telefonda tablo sütun adları görünür. Veritabanı adımı yok.
- [2026-12-28] Yetkiler onay kutusu: personel kartının Yetkiler bölümünde üstte rol (hazır yetkiler), altında tüm yetkiler kutu olarak. Rol seçilince kutular o rolle dolar, sonra istenen kutu işaretlenir / kaldırılır; rolden farklı olanın yanında "kişiye özel" yazar ve yalnız fark kaydedilir (iki teknisyen farklı yetkilere sahip olabilir). Yeni hazır roller Muhasebeci ve Patron (`lib/perms.ts` MUH_DEFAULT / PATRON_DEFAULT; `lib/presetRoles.ts` kurulumda ve demo açılışında yoksa açar, varsa dokunmaz). Muhasebecide maaş ve hakediş ödeme kapalı; Patron'da yedekten geri yükleme, entegrasyonlar, XSLT kodu, roller ve saha / satış personeli türü kapalı. Personel > Yetkiler'de Kişiler listesi her kişinin kartına götürür. Veritabanı adımı yok.
- Kişiye özel yetkiler (eski Ver/Al, yerini onay kutusu aldı) personel kartının altında "Yetkiler" bölümünde, yalnız Süperadmin görür. Kullanıcı sayfasında yetki tablosu yok; personel kartına "Yetkileri aç" bağlantısı var. Personel kartındaki giriş hesabı adı kullanıcı sayfasına bağlantı.
- Rol ve kişi yetkisi kaydeden işlemler (`saveRole`, `saveRolePerms`, `saveAllRolePerms`, `copyRole`, `resetRole`, `deleteRole`, `saveUserPerms`) artık yalnız Süperadmin'e açık (`requireSuper`). Kullanıcının rolünü seçmek Ayarlar > Kullanıcılar'da kaldı (users.manage).
- Denendi: yönetici menü, sekme, sayfa, eski adres, kartta yetki verme; yetkileri verilmiş satış hesabı Yetkiler sayfasını ve kart bölümünü göremiyor; telefonda taşma yok; genel denemeler temiz.

## Satış faturası örnek verisi (2026-12-18)
- Demoya 6 kesilmiş satış faturası eklendi (`prisma/demo-veri.ts` > `satisFaturalari`): Örnek Kafe (kurumsal fiyat listesinden, havaleyle tamamı tahsil), Burak Çelik (peşinat nakit, kalanın vadesi gelmedi), Emre Aydın (tahsil yok, vadesi geçti), Deniz Öztürk (yeni, vadesi gelmedi), Saflık Yedek Parça (bayi EUR listesinden euro fatura), Kaan Polat (3 taksit, ilk taksit tahsil).
- Hepsi deneme kesimi gibi: TST numarası, e-Arşiv, test ortamı, sağlayıcı SİMÜLASYON; entegratöre gitmez, resmi değil. Belge no satış sayacından (SF...).
- Uygulamanın "Faturayı kes" izini bırakır: ürün satırları merkez depodan stok çıkışı (Invoice hareketi), cariye borç (taksitli faturada taksit başına vade), tahsilatlar Cari > Tahsilat gibi kasa / banka hareketi ve faturaya not.
- Bir kez eklenir (`demo.satisFaturaOrnekleri` ayarı); var olan kayıtlara dokunmaz, sonraki açılışlarda çift kayıt yapmaz. Bulut demosunda iki açılışla denendi: 9 giden fatura kaldı.
- Denendi: Satış faturaları listesi, 6 fatura sayfası (euro ve taksitli dahil), Cari > Vade takibi (vadesi geçenlerde yalnız Emre Aydın; yaklaşanlarda Burak, Deniz, Kaan), 4 carinin ekstresi, telefonda taşma yok; fatura kesme testi (fs) 15/15, sonraki gerçek kesim TST...010 numarasını aldı (çakışma yok).

## Taksit kapama sırası ve Kesilen faturalar listesi (2026-12-18)
- Cari kapama (`lib/cari-aging.ts` > `fifo`): aynı tarihli satırlar artık vadeye göre sıralanır (vadesiz satırın vadesi tarihidir). Taksitli faturanın taksitleri aynı gün aynı anda yazıldığı için ödeme rastgele bir taksidi kapatıyordu; şimdi önce vadesi en yakın taksit kapanır. Vade takibi, yaşlandırma, cari ekstre (açık / kapalı), takvim, bildirimler ve ana sayfa aynı hesabı kullanır.
- Menüdeki "Kesilen faturalar" (ve Yeni fatura / Gelen faturalar sayfalarındaki düğme) yalnız e-Faturaları gösteren sayfa yerine Satış faturaları listesini açar: e-Fatura ve e-Arşiv birlikte, "Yalnız e-Fatura / Yalnız e-Arşiv" süzgeciyle; süzgeç sekmelerde korunur. Giden e-Faturalar ve Giden e-Arşivler sayfaları yerinde.
- Denendi: Kaan Polat'ın ödenen 1. taksidi kapandı, 2. ve 3. taksit açık (vadesi geçenlerde Kaan yok); tür süzgeci ve sekmeler; telefonda taşma yok; fatura kesme testi (fs) 15/15.

## Fatura tasarımı önizlemesi (2026-12-18)
- Sorun: Ayarlar > Fatura tasarımı'ndaki sağdaki önizleme boş kalıyordu. Yerelde de bulutta da aynıydı. Sebep, tüm sayfalara konan güvenlik başlıklarının (X-Frame-Options: DENY, frame-ancestors 'none') önizleme PDF'inin sayfa içindeki çerçevede gösterilmesini yasaklaması.
- Düzeltme (next.config.ts): `/ayarlar/fatura-tasarimi/onizleme` yanıtı yalnız aynı siteden çerçevelenebilir (SAMEORIGIN, `frame-ancestors 'self'`). Yanıt yalnız PDF olduğundan, tarayıcının PDF görüntüleyicisi takılmasın diye bu yanıtın CSP'sinde yalnız çerçeve kuralı kalır. Diğer sayfalar DENY olarak kalır.
- Test: başlıklar doğru, PDF geçerli (sayfaya çevrilip bakıldı). Bu ortamdaki test tarayıcısında PDF görüntüleyici olmadığından PDF'in çerçevede çizildiği burada görülemedi; gerçek Chrome'da bakılmalı (doğrulanmadı).

## Fatura uygunluk kontrolü (2026-12-18)
- Ayrıntı ve kaynaklar: planlar/fatura-uygunluk.md. Kesin onay entegratör test ortamı ve mali müşavirden gelir.
- Eklenen: Ayarlar > Genel'de MERSİS no (16 hane) ve ticaret sicil no; UBL'de satıcı PartyIdentification (MERSISNO, TICARETSICILNO; şema kodları doğrulanmadı), fatura/teklif PDF'lerinde firma bilgisinde.
- Eklenen: irsaliyeden kesilen faturada irsaliye no (e-İrsaliye no varsa o) ve sevk tarihi; UBL DespatchDocumentReference, PDF ve XSLT.
- Eklenen: Sonka XSLT şablonunda GİB karekodu (Karekod Standardı Kılavuzu v1.0 anahtarları); qrcode paketinin tarayıcı sürümü şablona gömülür (scripts/karekod-paket.mjs).
- Yapılamayan: UBL-TR şema/şematron doğrulaması (GİB sitesi bu ortamdan açılmadı).
- Test: birim (irsaliye listesi, UBL sırası, MERSİS), şablon lxml ile uygulanıp tarayıcıda karekod matrisi sunucudaki qrcode ile birebir; demoda ayar kaydı, hatalı MERSİS reddi, fatura PDF'i ve yazdırma sayfası; fatura kesme 15/15; typecheck.

## İnternet satışı ve e-Arşiv ibareleri (2026-12-18)
- Müşteri internetten satış yapıp yapmadığını bilmiyor; "iki şekilde de" istendi. Satış faturasında **İnternet satışı** kutusu (iade faturasında yok, ihracatta yok). İşaretlenmezse fatura eskisi gibi.
- İşaretlenince zorunlu: satışın yapıldığı web adresi, ödeme şekli (kart, EFT/havale, kapıda, ödeme aracısı, diğer), kart / havale / aracıda ödeme tarihi, gönderim / ifa tarihi; malda taşıyanın adı ve VKN/TCKN. Faturaya "Bu satış internet üzerinden yapılmıştır." ibaresi, bu bilgiler ve **İade bölümü** yazılır (PDF, yazdırma, XSLT şablonu, UBL notu). Kaynak: 509 VUK Tebliği IV.2.4.5, GİB Elektronik Arşiv Kılavuzu 3.3.2.13, e-Arşiv Başvuru Kılavuzu §5.1.
- **e-Arşiv gönderim şekli** (Belirtilmedi / Kâğıt / Elektronik): e-Arşiv faturada Elektronik seçilince "e-Arşiv izni kapsamında elektronik ortamda iletilmiştir." yazısı eklenir. e-Arşivde tarih yanında saat:dakika yazılır.
- Şema: `Invoice.saleInfo` (JSONB, ekleme; `prisma/sql/0039_internet-satisi.sql`).
- **Doğrulanmadı:** UBL'deki alan eşlemesi (Delivery/CarrierParty, PaymentMeans kodları) ve EDM / BirFatura'nın internet satışı alanlarını nasıl beklediği; entegratör testinde bakılmalı.
- **Denendi (demo, tarayıcı):** alanların açılıp kapanması, sunucu denetimleri (web adresi, ödeme tarihi, taşıyan vergi no), taslak kaydı ve yeniden açma, deneme kesimi, PDF'te ibare / iade bölümü / e-Arşiv yazısı / saat, normal faturanın değişmemesi; birim testinde UBL öğe sırası ve normal faturanın birebir aynı kalması.

## Fatura tasarımı: XSLT kod ekranı ve önizleme (2026-12-18)
- Ayarlar > Fatura tasarımı > **XSLT kod ekranı** (Genel ayar + XSLT yetkisi; aşağıdaki bölüme bakın): solda şablon kodu, sağda yazdıkça örnek faturaya uygulanan önizleme (e-Arşiv, internet satışı, e-Fatura örneği). Kaydet, İndir, Varsayılanı yükle (düzenleyiciye), Varsayılana dön (kaydı siler). XML hatası satır numarasıyla gösterilir ("Satıra git"); hata varken kaydedilmez. Eksik zorunlu alan (karekod, ETTN, no, tarih, taraflar, satırlar, KDV, ödenecek, notlar) uyarı verir.
- Kaydedilen kod tasarım ayarlarından üretilen şablonun yerine geçer: indirilen dosya ve "faturaya göm" bunu kullanır; görünüm ayarları o zaman yalnız PDF'i değiştirir.
- Önizleme motoru: Chrome ve Chromium tabanlı tarayıcılar (Edge, Opera) yerleşik XSLT'yi kaldırdığı için her tarayıcıda **xslt-polyfill** (npm 1.0.38, sabit sürüm; BSD-3-Clause; libxslt'in WebAssembly derlemesi) kullanılır. Eski "Örnek e-Faturayı bu şablonla aç" bağlantısı kaldırıldı (Chrome'da "desteklemiyor" diyordu).
- Güvenlik: kod güvenilmeyen girdi sayılır. DOCTYPE/ENTITY, xsl:import/include, document(), unparsed-text, result-document ve uzantı betikleri hem tarayıcıda hem sunucuda reddedilir (`lib/einvoice/xsltCheck.ts`). Motor ayrı çerçevede kendi CSP'siyle (ağ yok, yalnız WebAssembly izni) çalışır; çıktı sandbox'lı iç çerçevede (ayrı köken) ve ağsız CSP ile çizilir. Demoda denendi: çıktıdaki betik çereze, üst sayfaya ve ağa ulaşamadı; karekod betiği çalıştı.
- Örnek görünümdeki satıcı artık Ayarlar > Genel'den (önceden eksik bilgi varsa "Firma adı / 1111111111" yazıyordu); eksik alanlar "-" olur ve örnekte not olarak listelenir.
- **Denendi:** Chromium (Chrome, Edge ve Opera aynı motor). **Doğrulanmadı:** Firefox ve Safari (bu ortamda yok); aynı WebAssembly motoru ve standart tarayıcı işlevleri kullanıldığı için çalışması beklenir, Firefox 102 / Safari 16 ve sonrası gerekir.

## Fatura tasarımı: iki ekran, kayıtlı XSLT tasarımları, XSLT yetkisi ve telefon kısıtı (2026-12-18)
- Ekranın üstünde iki seçenek: **Hazır şablon kullan** (yalnız renk, logo, sütunlar gibi seçenekler ve PDF önizlemesi) ve **XSLT tasarım** (yalnız kod ekranı, canlı önizleme ve kayıtlı tasarımlar). Sayfa, faturada kullanılanın türüyle açılır; üstte "Faturada kullanılan" yazar.
- **Tasarımlar** düğmesi: hazır şablon + kayıtlı XSLT tasarımları listelenir; Aç, Faturada kullan, Adını değiştir, Sil. Hazır şablon silinemez. Kod ekranında Kaydet (açık tasarımın üzerine), Farklı kaydet (yeni ad sorar), Yeni tasarım (hazır şablonun kodundan başlar), "Kaydedince faturada bu tasarımı kullan" kutusu. En fazla 20 tasarım.
- Faturada (indirme ve "faturaya göm") etkin tasarım kullanılır; etkin tasarım silinirse hazır şablona dönülür. Hazır şablonun seçenekleri XSLT tasarımına uygulanmaz; Sonka'nın PDF'i ve yazdırma görünümü her zaman hazır şablon seçenekleriyle çıkar.
- Saklama: Setting tablosunda `invoice.xsltDesigns` (liste), `invoice.xsltDesign.<id>` (kod), `invoice.xsltActive` (etkin id). Eski tek kayıt (`invoice.xsltCustom`) ilk açılışta "Kayıtlı tasarım" adıyla taşınır ve etkin kalır. Şema değişmedi.
- Yeni yetki **"Fatura XSLT kodu ve tasarımları"** (`invoice.xslt`, Ayarlar grubunda). Genel ayarlar yetkisiyle birlikte gerekir; süperadmin dışında kimsede açık gelmez, yönetici Personel > Yetkiler'den kişiye ya da role verir. Sunucuda denetlenir: kod ekranı sayfaya hiç gönderilmez, kaydet / tasarım işlemleri / XSLT indirme reddedilir (indirme 403).
- Telefondan XSLT kodu açılmaz: sunucu, tarayıcının telefon olduğunu bildirdiği istekte (Sec-CH-UA-Mobile ya da iPhone / Android Mobile vb.) kodu göndermez, kaydetmeyi ve indirmeyi reddeder; ekranda "bilgisayardan açın" notu çıkar. Tablet telefon sayılmaz. Tarayıcı tarafında da dar dokunmatik ekranda kod gizlenir. **Bilinen sınır:** telefondaki tarayıcı "masaüstü sitesi" moduna alınırsa kendini bilgisayar gibi tanıtır, bu durum ayırt edilemez.
- Eski "Örnek e-Faturayı bu şablonla aç" adresi (`/ayarlar/fatura-tasarimi/ubl`) tarayıcıda doğrudan açılırsa artık ham XML yerine XSLT tasarım ekranına gider.
- Denendi (demo, Chromium): 48 deneme (tasarım işlemleri, yetki var / yok, iPhone, Android, iPad, teknisyen, sunucu denetimi, eski kaydın taşınması) ve fatura/stok regresyonu.


## Hata ve güvenlik denetimi: 2026-12-18'de eklenenler (2026-12-18)
Kapsam: bildirim zili, Takvim, fiyat listesi örnekleri ve düzeltmeleri, otomatik personel kartı, Personel > Yetkiler, satış faturası örnekleri, taksit kapama, fatura önizleme çerçevesi, MERSİS / irsaliye / karekod, internet satışı ve e-Arşiv ibareleri, XSLT kod ekranı, Tasarımlar, XSLT yetkisi ve telefon kısıtı. Yalnız demoda denendi.
Kritik ya da yüksek bulgu yok. Düzeltilenler:
- **Orta, XSLT denetimi atlatılabiliyordu** (`lib/einvoice/xsltCheck.ts`): düz metinde arama yapıyordu; `document&#40;` gibi karakter başvurusu, Türkçe harfli önek (`xmlns:ş`) ya da varsayılan ad alanıyla yazılmış uzantı öğesi (`<script xmlns="urn:schemas-microsoft-com:xslt">`) geçiyordu. Artık XML etiket etiket okunuyor, önekler gerçek ad alanına çözülüyor, öznitelik değerleri açılıyor. Reddedilenler: DOCTYPE / ENTITY; xsl:import / include / result-document / evaluate; dış belge ve ortam okuyan işlevler (document, doc, collection, unparsed-text, json-doc, system-property, fn: önekliler dahil); tanınmayan önekli işlev çağrıları (Xalan Java, PHP, Saxon, msxsl gibi); uzantı ad alanındaki öğeler; en üst düzeyde XSL dışı öğe; extension-element-prefixes, expand-text; meta refresh, base, http-equiv üretme. 28 saldırı örneği yakalanıyor; internetteki 3 gerçek GİB e-Fatura XSLT'si hatasız geçiyor. Eski sürümde kaydedilmiş ama artık geçmeyen tasarım faturaya gömülmez ve indirilmez, yerine hazır şablon kullanılır.
- **Düşük, boyut sınırı**: kırpılmış metin denetlenip kırpılmamış metin saklanıyordu (boşlukla şişirilebiliyordu). Artık denetlenen metin saklanıyor; sınır bayt üzerinden.
- **Düşük, olmayan tarih**: internet satışında 2026-02-31 kabul ediliyordu (UBL'de geçersiz tarih). Artık reddediliyor; takvimde de geçersiz tarih bugüne döner.
- **Düşük, web adresi**: `javascript:alert(1).com` geçiyordu. Artık yalnız http(s) ya da şemasız alan adı.
- **Düşük, ticaret sicil no**: sınırsız serbest metindi; en çok 30 karakter, rakam / harf / . / - .
- **Orta (hız), zil ve takvim**: her açılışta bütün carilerin açık kalemleri yeniden hesaplanıyordu (zil her 5 dakikada, her kullanıcıda). Sonuç 60 saniye saklanıyor; bütün cariler için uzun IN listesi yerine ilişki süzgeci.
- **Düşük-orta, personel kartı**: giriş hesabı aynı adlı personel kartına yalnız ada bakılarak bağlanıyordu. Artık ad ile birlikte e-posta ya da cep telefonu da tutmalı; tutmazsa yeni kart açılır.
- **Düşük, XSLT gömme**: faturada XSLT tasarımı kullanılırken "faturaya göm" kutusu XSLT yetkisi olmadan değiştirilebiliyordu. Artık XSLT yetkisi ister (yetkisizde kutu kapalı, sunucu eski değeri korur).
Sorunsuz bulunanlar: zil ve takvim her katmanı kendi yetkisiyle süzüyor (teknisyen alacak, borç, çek görmüyor); okundu bilgisi kişi başına; Yetkiler yalnız süper yönetici; satış hesabı rol ya da kişi yetkisi değiştiremiyor; XSLT kaydet / sil / etkin seç / indir sunucuda yetki istiyor; önizleme korumalı çerçevede, ağ kapalı; çerçeve başlığı yalnız önizleme ve motor için gevşek, gerisi DENY; UBL'deki yeni alanların hepsi kaçışlı.
Bilinen sınırlar (doğrulanmadı / bilerek bırakıldı): telefon algılama tarayıcı bilgisine dayanır, kandırılabilir (güvenlik değil, kullanım kısıtı). XSLT'nin ürettiği HTML'deki `<script>` engellenmez (hazır şablonun karekodu da betikle çizilir); faturaya gömülen tasarım alıcının görüntüleyicisinde açılır, gömme varsayılan kapalıdır. İki kişi aynı anda tasarım kaydederse liste güncellemesi çakışabilir (düşük; 2026-12-21'de düzeltildi, aşağıya bakın).
Denemeler: `/tmp/chr/sec.mjs` (teknisyen ve satış hesabıyla 40 yetki / güvenlik denemesi) ve önceki tarayıcı takımları; XSLT denetimi için birim denemesi.


## Aynı anda tasarım kaydı; Firefox ve Safari denemesi (2026-12-21)
- **Aynı anda kayıt** (`lib/einvoice/xsltData.ts` withDesignList, `app/actions/invoices.ts`): tasarım listesi değiştiren her işlem (kaydet, farklı kaydet, faturada kullan, ad değiştir, sil) liste satırını kilitleyip listeyi kilidin içinde yeniden okuyor. Önceden iki kişi aynı anda kaydedince biri listeden düşebiliyor, silinen tasarım geri gelebiliyordu.
- Düzenleyici açtığı tasarımın sürümünü gönderir. Siz açtıktan sonra başkası aynı tasarımı kaydettiyse üzerine yazılmaz: onunki korunur, sizinki "<ad> (sizin değişikliğiniz)" adıyla ayrı tasarım olarak kaydedilir ve ekranda kim kaydettiği yazılır. Açtığınız tasarım siz düzenlerken silindiyse kodunuz aynı adla yeni tasarım olur. 20 tasarım doluysa kayıt reddedilir ve kod düzenleyicide kalır (gönderilmeden önce tarayıcının oturum belleğine yedeklenir, ?hata ile dönülünce geri konur). Listede son kaydedenin adı görünür (`updatedBy`, eski kayıtlarda yok). Şema değişmedi.
- **Safari ile localhost girişi** (`lib/cookieSecure.ts`): derlenmiş demoda oturum çerezi "yalnız https" işaretliydi; Safari bunu http://localhost'ta kabul etmediği için giriş yapılsa da oturum düşüyordu (Chrome, Edge, Firefox localhost'u güvenli sayar). Artık yalnız http://localhost / 127.0.0.1'den açılınca işaret konmuyor; https ve gerçek alan adında her zaman konuyor. Portal ve iki adımlı doğrulama çerezleri de aynı.
- **XSLT önizlemesi bazen hiç başlamıyordu**: önizleme çerçevesi (motor) önbellekten hızlı açılınca "hazırım" mesajını sayfa dinlemeye başlamadan gönderiyordu ve önizleme beklemede kalıyordu (Safari motorunda yakalandı; Chrome'da da olabilirdi). Artık sayfa hazır olunca çerçeveye soruyor.
- **Denendi (demo):** Chromium: bütün takımlar ve yeni eşzamanlılık denemesi (`/tmp/chr/race.mjs`, 19 deneme: 6 kişi aynı anda kaydediyor, iki kişi aynı tasarımı açmış, biri silerken öteki kaydediyor, sil / ad / yeni aynı anda, ekranda çakışma mesajı, reddedilen kayıtta kodun kalması). WebKit (Safari'nin motoru; Ubuntu'nun WebKitGTK 2.52 paketi, `/tmp/wk/wk.py`): 47 ana sayfa 1366 ve 390 piksel genişlikte (hata yok, yatay taşma yok), bildirim zili, takvim, tarih kutusu, hazır şablon önizleme çerçevesi, XSLT kodu, önizleme motoru (karekod dahil), bozuk XML hatası, Tasarımlar listesi, yeni tasarım kaydı; üç tur üst üste geçti.
- **Doğrulanmadı:** gerçek Safari (Mac / iPhone) ve **Firefox**. Firefox bu ortama indirilemedi (Mozilla'nın sitesi kapalı). Kod, Firefox'ta eksik olabilecek CSS ve JavaScript özellikleri için tarandı, bulgu yok; XSLT önizlemesi her tarayıcıda aynı WebAssembly motoruyla çalışır. Bilgisayardaki demoda Firefox ile bir kez açıp bakmak gerekir.

## e-İrsaliye (kullanıcı isteği, 2026-12-21)

- **Yapıldı:** İrsaliye sayfasında "e-İrsaliye" kartı (yetki `waybills.edespatch`, "e-İrsaliye gönder"). Satış ve alış iade irsaliyesi gönderilir; gelen mal için gönderen düzenler, depolar arası sevk gönderilmez. Ayar: Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv > "e-İrsaliye" (Kullan / Kullanma; Wolvox SIRKET.EIRSALIYE_KULLAN).
- Kesim "Deneme" ise Sonka içi deneme kaydı (TST numarası, resmi değil). "Entegratöre gönder" ise: alıcının e-İrsaliye posta kutusu sorulur (fatura kutusundan ayrı; elle de yazılabilir), kayıtlı kullanıcı değilse belge GİB'in `urn:mail:irsaliyepk@gib.gov.tr` kutusuna gider ve malla kâğıt çıktısı verilir; ETTN ve numara verilir (EDM canlıda Belge numaraları > e-İrsaliye numarası `IRS`+yıl+9 hane, EDM testte `IRT`, BirFatura kendisi verir); UBL gönderilir.
- UBL-TR DespatchAdvice (`lib/einvoice/despatch.ts`): TEMELIRSALIYE / SEVK, sipariş referansı, satıcı ve alıcı, sevk adresi, fiili sevk tarihi ve saati, sürücü (ad, TC kimlik no) + plaka + dorse ya da taşıyıcı firma (vergi no, unvan) + kargo takip no, satırlar (miktar, UBL birim kodu, ürün kodu, seri / lot notu). Fiyat yazılmaz. Göndermeden önce eksikler kartta listelenir (alıcının vergi no'su, il, taşıma bilgisi, TC kimlik no denetimi).
- Sevk bilgisine sürücü TC kimlik no, taşıyıcı firma unvanı ve vergi no eklendi (Wolvox SOFOR_TC_KIMLIK_NO, KARGO_TICARI_UNVANI, KARGO_VERGI_NO); kayıtlı araçta sürücü TC kimlik no.
- Durumlar: Deneme, Gönderiliyor, Entegratöre gönderildi, Gönderilemedi (aynı ETTN ile "Yeniden gönder", önce entegratöre sorulur), Reddedildi (Durum sor başarısız derse; yeni ETTN ile yeniden düzenlenir). Gönderilmiş e-İrsaliyede sevk bilgisi değişmez, irsaliye iptal edilmez; gönderilemeyen irsaliye iptalinde önce entegratöre sorulur, ulaşmışsa iptal edilmez.
- Belgeler: "Önizleme" (Sonka PDF'i, fatura tasarımının şablonu, rengi, logosu ve yazı boyutuyla; e-İrsaliye no ve ETTN yazılır, deneme / gönderilmemiş belgede uyarı bandı), "UBL (kontrol)" (göndermeden önce üretilen XML), "Resmi PDF / XML" (entegratörden; gönderimden sonra `UPLOAD_DIR/.einv-arsiv/irs-<id>` kopyası). İrsaliyeden kesilen faturada e-İrsaliye no yazılır (eskiden olduğu gibi).
- Test: `npx tsx scripts/eirsaliye-test.ts` (14, sahte yanıt). Demoda sahte entegratör sunucusuyla (MOCK_INTEGRATION_URL) BirFatura test, EDM test, EDM canlı numara, deneme, gönderim hatası + yeniden gönder, ret + yeni ETTN, çift gönderim, iptal engeli, yetkisiz kullanıcı denendi. Gerçek entegratöre istek gitmedi.
- **Doğrulanmadı (canlıya çıkmadan entegratör test hesabıyla bir irsaliyeyle denenmeli):** EDM e-İrsaliye servisinin test adresi, SOAPAction değerleri ve istek öğeleri (SendDespatch, GetDespatchStatus, GetDespatch, CheckUser; Wolvox'taki tip adlarından); BirFatura'nın e-İrsaliyeyi aynı OutEBelgeV2 uçlarında `EIRSALIYE` ile kabul ettiği ve GetUserPK'nın belge türünü yazdığı (yazmazsa etiket elle istenir); CustomizationID TR1.2.1, plaka şema kodları (PLAKA, DORSEPLAKA), GİB varsayılan posta kutusu. Gelen e-İrsaliye (alıcı yanıtı) yok.


## e-İrsaliye tasarımı (kullanıcı isteği, 2026-12-21)

- Ayarlar > Fatura tasarımı'nın üstünde belge türü: **Fatura** / **e-İrsaliye**. e-İrsaliye faturadan ayrı bir UBL (DespatchAdvice: fiyat, KDV, karekod yok; sevk tarihi, araç, sürücü, taşıyıcı, sevk edilen miktar var), bu yüzden kendi tasarımları var: Hazır şablon, XSLT tasarım (kod ekranı, canlı önizleme, kayıtlı tasarımlar, "e-İrsaliyede kullan"). Kayıtlar `despatch.*` anahtarlarında (`lib/einvoice/xsltKeys.ts`), fatura tasarımlarına dokunmaz.
- Hazır e-İrsaliye şablonu (`lib/einvoice/despatchXslt.ts`, XSLT 1.0) faturanın görünüm seçeneklerini izler (şablon, renk, logo ve boyutu, yazı boyutu, firma altı not, alt not); seçenekler Fatura sekmesinden değişir.
- "Gönderilen e-İrsaliyeye tasarımı göm" kutusu (`despatch.embedXslt`): açıksa e-İrsaliyede kullanılan tasarım UBL'e AdditionalDocumentReference (XSLT) olarak eklenir. Kapalıysa XSLT dosyası indirilip entegratör portalına irsaliye şablonu olarak yüklenebilir. İrsaliye sayfasındaki "UBL (kontrol)" indirmesi şablonu hiç içermez (yalnız irsaliye yetkisi ister).
- Yetki ve telefon: fatura ile aynı (Genel ayar + `invoice.xslt`, etiketi "Fatura ve e-İrsaliye XSLT kodu ve tasarımları"; telefondan kod açılmaz). e-İrsaliyede XSLT tasarımı kullanılırken gömme kutusu da XSLT yetkisiyle değişir. XSLT güvenlik denetimi aynı; yalnız eksik alan uyarıları belgeye göre (irsaliyede satır, miktar, sevk tarihi, taşıma; karekod uyarısı yok). Kayıtlı tasarım denetimden geçmiyorsa indirilmez, gömülmez (hazır şablon kullanılır).
- **Gerçek GİB şablonuyla denendi:** GİB UBL-TR 1.2.1 paketindeki `irsaliye.xslt` (XSLT 2.0, 95 KB) denetimden hatasız ve uyarısız geçti; libxslt (önizleme motorunun kullandığı motor) ile Sonka'nın örnek irsaliyelerini (kendi aracımızla / kargo ile) eksiksiz çizdi: taraflar, tarihler, satırlar, plaka, dorse, sürücü, taşıyıcı, karekod verisi. Hazır şablonumuz GİB'in 3 örnek irsaliyesini de çizdi. Tasarım olarak kaydedilip etkinleştirildi, gömme açıkken sahte entegratöre gönderilen UBL'de aynı şablon vardı.
- Test: `npx tsx scripts/eirsaliye-test.ts` (20; 6'sı tasarım). Demoda: kaydet, kullan, hazıra dön, sil, gömme aç / kapa, XSLT yetkisiz kullanıcı (kod 403, gömme değiştiremez), telefon (kod 403), bozulmuş kayıtlı tasarım (indirme 422, gömmede hazır şablon). Gönderimler yalnız sahte entegratöre.
- **Doğrulanmadı:** gömülü XSLT'li e-İrsaliyenin entegratör / GİB doğrulayıcısında kabulü; önizleme gerçek tarayıcıda bu ortamda açılmadı (aynı motorla, libxslt ile denendi).

## Servis fişi ve e-Arşiv tasarımı (kullanıcı isteği, 2026-12-21)

- Ayarlar > Fatura tasarımı'nda belge türü artık dört sekme: **Fatura**, **e-Arşiv**, **e-İrsaliye**, **Servis fişi**. Her birinin kendi XSLT tasarımları, "... kullan" seçimi, kod ekranı, canlı önizlemesi, güvenlik denetimi ve aynı anda kayıtta ezilme önlemi var (kayıt `earsiv.*` ve `service.*` anahtarlarında; `lib/einvoice/xsltKeys.ts`). `invoice.xslt` yetkisinin etiketi "Belge tasarımı XSLT kodu ve tasarımları".
- **e-Arşiv:** faturayla aynı UBL, ayrı tasarım listesi. e-Arşivde tasarım seçilmezse faturada kullanılan (fatura XSLT tasarımı ya da hazır şablon) geçerli; "Yeni tasarım" onun kodundan başlar. e-Arşiv kesilirken (gömme kutusu açıksa, kutu Fatura sekmesinde ve ortak) e-Arşivde kullanılan tasarım `sonka-earsiv.xslt` adıyla gömülür; e-Fatura faturanınkiyle kalır (`lib/einvoice/manager.ts`). Karekod ve not uyarıları faturadaki gibi.
- **Servis fişi:** e-belge değil; iş emrinden `ServisFisi` XML'i üretilir (`lib/serviceDoc.ts`, veri `lib/serviceDocData.ts`). Alanlar Wolvox'un servis fişi rapor veri kümelerinden (arp_fields.json: SERVISFIS 57 tasarımda, HRKSERVISHRK, SERVISFISISLEMLER, SERVISOZEL); alan listesi kod ekranında açılır. KDV alanı yok (iş emrinde KDV tutulmuyor). Logo ve müşteri imzası XML'e data: adresiyle girer.
- Hazır servis fişi şablonu (`buildServiceXslt`) sabit servis formunun görünümünün aynısı; servis fişinde tasarım seçilmedikçe sabit form (React sayfası ve sunucu PDF'i) değişmeden kullanılır.
- Servis fişinde XSLT tasarımı kullanılıyorsa form **sunucuda** o tasarımla çizilir (`lib/xsltServer.ts`): motor, önizlemedeki xslt-polyfill paketinin içindeki libxslt WebAssembly derlemesi (`dist/xslt-wasm.js`; yeni paket yok), her çizim ayrı iş parçacığında, 10 sn süre sınırıyla; tasarım önce `checkXslt`'ten geçer. Tasarımın kodu tarayıcıya gitmez, yalnız çizilmiş HTML gider.
- Çizilen belge korumalı alanda açılır (`lib/renderedCsp.ts`: CSP sandbox, ağ yok, yalnız satır içi stil / betik ve data: görsel; next.config.ts'te bu yollara özel). Yollar: `/servis-formu/<id>/belge` (servis formu sayfasındaki çerçeve), `/belge/<token>/tasarim` (WhatsApp bağlantısı; `/belge/<token>` servis fişinde tasarım varsa buraya yönlendirir, `?hazir=1` hazır PDF). `/servis-pdf/<id>/indir` tasarım varsa `/servis-formu/<id>?yazdir=1`'e gider (yazdırma penceresi açılır), `?hazir=1` hazır şablonun PDF'i. Belgede "Yazdır / PDF kaydet" düğmesi; PDF tarayıcının "PDF olarak kaydet"iyle. "Hazır görünümle aç" (`?hazir=1`) sabit formu açar. Çizim hatasında belge yerine hatası, bağlantıda hazır PDF.
- **Sınır:** tasarımla doğrudan .pdf dosyası üretilmiyor (HTML'den PDF için sunucuda tarayıcı motoru gerekir, yeni paket); PDF müşterinin ya da personelin tarayıcısından kaydedilir.
- Test: `npx tsx scripts/belge-tasarim-test.ts` (5, saf); `NODE_OPTIONS="--require ./scripts/server-only-bos.cjs" npx tsx scripts/xslt-sunucu-test.ts` (3: sunucuda çizim, dış belge reddi, 10 sn sınırı); `node scripts/tasarim-cakisma-test.mjs <adres> <yönetici>` (çalışan uygulama: dört belgede aynı anda iki kayıt, eski sürümle kayıt, listelerin karışmaması, sunucu tarafı güvenlik reddi; açtığı tasarımları siler). Demoda: tasarımlı form, bağlantı (CSP sandbox başlığı tek), teknisyenin kendi işi 200 / başka iş 404 / oturumsuz giriş sayfası, bitmeyen tasarım 10 sn'de 422 (bu arada ana sayfa 0,15 sn), bozuk tasarım 422, tasarımsız bağlantı PDF.
- **Doğrulanmadı:** yazdırma düğmesi gerçek tarayıcıda bu ortamda açılmadı (tarayıcı indirmesi kapalı); e-Arşiv tasarımının entegratörde kabulü.

## Servis fişi PDF'i (puppeteer), Türkçe İ, logo ekleme (kullanıcı isteği, 2026-12-21)

- **Tasarımla PDF dosyası:** `puppeteer` 26.3.0 isteğe bağlı paket (`optionalDependencies`, `.puppeteerrc.cjs` yalnız chrome-headless-shell indirir). `lib/pdfBrowser.ts`: sunucuda çizilmiş HTML A4 PDF'e çevrilir; JavaScript kapalı, data: dışı her istek engelli, aynı anda en çok 2 (`PDF_MAX_PARALEL`), sırada en çok 20 sn, sayfa başına 20 sn, tarayıcı 5 dk boşta kapanır, açılamazsa 10 dk yeniden denenmez. "PDF indir" (`/servis-pdf/<id>/indir`) ve WhatsApp bağlantısı (`/belge/<token>`) tasarım varsa önce PDF dener; üretilemezse tasarımlı "Yazdır / PDF kaydet" sayfasına düşer. Ayarlar: `PDF_CHROME_PATH`, `PDF_CHROME_NO_SANDBOX`, `PDF_TARAYICI=kapali` (.env.example). Demo ve cPanel etkisi README "Servis fişi PDF'i".
- Denendi (Linux bulut ortamı, kök kullanıcı için `PDF_CHROME_NO_SANDBOX=1`): `npm ci` chrome-headless-shell'i indirdi (açılmış hâli 291 MB); "PDF indir" ve WhatsApp bağlantısı tasarımlı, tek sayfa A4 PDF verdi (ilk PDF ~0,5-0,7 sn, sonrakiler daha hızlı; 6 eşzamanlı istek sırayla tamamlandı). PDF'te "MÜŞTERİ", "BİRİM FİYAT", "BİTİŞ", "Işık", "Çağlayan" doğru. Sayfada JavaScript çalışmadı, dış resim isteği engellendi. Tarayıcı yokken geri düşme: yazdırma sayfası; tasarım yokken hazır PDF.
- Windows'ta denendi (bilgisayardaki demo, dal a0f7fc8): "PDF indir" tasarımlı tek sayfa A4 verdi (~1,5 sn), İ doğru, "Firma logosunu ekle" çalıştı. Bulunan sorunlar düzeltildi: package-lock'ta puppeteer iki yerde duruyordu; npm'in betik politikası puppeteer'ın tarayıcı indirmesini atlıyordu (artık `scripts/tarayici-kur.mjs`, postinstall ve demo açılışında); kod ekranındaki tarayıcı `prompt` / `confirm` pencereleri uygulamanın kendi penceresiyle değişti (`components/app-dialog.tsx`).
- Gerçek tarayıcıda (Chromium) kod ekranı denendi: önizleme çizildi ("MÜŞTERİ" doğru), "Firma logosunu ekle" ve "Logo ekle" (dosya seçimi) kodu yazdı, önizlemede iki resim göründü, "Yeni tasarım olarak kaydet" ve "Sil" uygulama penceresiyle çalıştı, tarayıcı penceresi hiç açılmadı.
- **Doğrulanmadı:** cPanel'de tarayıcının açılması.
- **Türkçe İ:** hazır fatura, e-İrsaliye ve servis fişi şablonları `<html lang="tr">`; sunucuda çizilen ve önizlemede çizilen belgede dil yoksa `lang="tr"` eklenir (büyük harfte "İ").
- **Logo:** kod ekranında "Logo ekle" (PNG / JPG 600 px'e küçültülür, SVG en çok 200 KB; data: adresiyle imlecin yerine yazılır) ve "Firma logosunu ekle" (`sonka:firma-logo` yer tutucusu; önizlemede, sunucuda çizimde, gönderimde ve indirilen dosyada Ayarlar > Genel'deki güncel logoyla doldurulur, kod ekranında yer tutucu kalır; logo yoksa saydam görsel). Dört belge türünde.
- **Güvenlik denetimi:** dış adresten resim / stil / betik yükleme (src, srcset, link / script href, style ve <style> içinde url() / @import, xsl:attribute ile üretilen src) artık hata; tıklanan bağlantı (<a href>) serbest.
- Test: `belge-tasarim-test` 7, `xslt-sunucu-test` 3, eşzamanlı kayıt 4 belge, e-İrsaliye 20, e-Fatura 24, duman testinde 500 yok; demoda firma logosu çizimde ve indirilen dosyada dolu, kod ekranında yer tutucu, teknisyene kod 403.

## Yedekleme yeniden (2026-12-21)
Kullanıcı: "yedek alma ve yedekten yükleme nasıl olacak, db yapısını bilmiyorum" → "Yedeklemeyi incelet".
- Bulunan eksikler: demo'nun gömülü PostgreSQL'inde (Windows dahil) `pg_dump` / `pg_restore` yok, yani bilgisayardaki demoda yedek hiç alınamıyordu; gece yedeği (`yedek.sh`, openssl) uygulamadan yüklenemiyordu; sürüm denetimi `_prisma_migrations`'a bakıyordu ama bu tablo hiçbir kurulumda yok (denetim hiç çalışmıyordu); elle yedekte fotoğraf / belge yoktu; sunucu dışı kopya yoktu; sunucudaki yedek indirilemiyordu.
- Yeni biçim `SONKAYEDEK2` (`lib/backup.ts`): uygulama kendi bağlantısıyla tek anlık görüntüden (REPEATABLE READ) tabloları 1000'er satırlık gzip'li JSON parçalar olarak, yüklenen dosyaları olduğu gibi, en sonda içerik listesini (şema, satır sayıları, her parçanın SHA-256'sı, sıra sayaçları) yazar; AES-256-GCM, scrypt, başlıkta erken şifre denetimi. `_prisma_migrations` ve `_sonka_kurulum` yedeğe girmez.
- Geri yükleme: dosya geçici klasöre açılıp etiket + özetlerle doğrulanır; şema karşılaştırılır (yedekte olup şimdi olmayan tablo / sütun → reddedilir; şimdi olup yedekte olmayan sütun varsayılanla dolar, varsayılansız zorunluysa reddedilir). Tek işlem: yabancı anahtarlar kaldırılır, tüm tablolar boşaltılır, `json_populate_recordset` ile yüklenir, satır sayısı denetlenir, anahtarlar yeniden eklenir (bütün veri yeniden denetlenir), sayaçlar ayarlanır. `backup.*` ve `db.panel` ayarları şimdiki hâliyle kalır. Sonra dosyalar kopyalanır (üstüne yazar, fazlayı silmez).
- Gece yedeği (`lib/backupJob.ts`, zamanlayıcı işi `geceYedegi`, demoda da açık): saat, saklama günü, dosyalar dahil mi, şifre (DATA_KEY ile şifreli; `.env` BACKUP_PASSWORD önce gelir). Sonuç Setting `backup.lastRun`, işlem geçmişi, hata olursa süper yöneticilere bildirim. `scripts/yedek.sh` artık `/api/zamanlayici?is=yedek` çağırır.
- Sunucu dışı kopya (`lib/offsite.ts`, yalnız süper yönetici): S3 uyumlu (AWS imza v4 elle) ve WebDAV; yükleme, saklama süresine göre silme (yalnız `sonka-gece-*`), bağlantı denemesi. Ek paket yok.
- Denendi (demo, yalnız deneme verisi): yedek al (fotoğraflı) → müşteri ekle / değiştir, stok hareketi sil, fotoğraf sil → geri yükle → 133 tablonun satır özetleri ve fotoğrafın SHA-256'sı birebir aynı; geri yükleme öncesi yedekten tekrar yükleme değişmiş hâle döndürdü. Bozuk bayt, yarım dosya, rastgele dosya, yanlış şifre, yanlış veri silme şifresi, yanlış onay, yol dışına çıkma reddedildi. Eski sürüm yedeği (yeni varsayılanlı sütun) yüklendi; varsayılansız zorunlu sütun ve yeni sürüm yedeği reddedildi. Yükleme sırasında tekillik hatası çıkarılınca veritabanı ve 175 yabancı anahtar olduğu gibi kaldı. `scripts/yedek-test.ts` 9 test (AWS imza örnekleri, sahte S3 / WebDAV).
- Açık karar (kullanıcıda): geri yükleme yetkisi yalnız süper yöneticide mi kalsın (şimdi `backup.restore` yetkisi).

## Veri görüntüleyici ve sorgu ekranı (2026-12-21)
Kullanıcı: "web paneline yönlendirecek bir şey koyalım ayarlara mümkünse. veri görüntüleyici de ekleyelim", "Sorgu ekranını ekle".
- `/ayarlar/veri-goruntuleyici` (yalnız süper yönetici, başkasının yerine girilmişken kapalı): tablo listesi (yaklaşık satır sayısı, Türkçe açıklama `lib/tableLabels.ts`), tablo sayfası (görünen sütunlarda arama, sıralama, 50'şer sayfa, salt okunur işlem). Gizli: `LoginOtp`, `CustomerPortalOtp`, `PushSubscription` tabloları; adı şifre / hash / secret / token / anahtar / totp / webhook gibi metin sütunları; `IntegrationSetting.config`, `PbxSetting.config`, `SmsProviderSetting.username`; `enc:` ile başlayan her değer; JSON içinde gizli anahtarlar; gizli ayar anahtarlarının değeri (`lib/dbViewer.ts`).
- Ayarlar'da "Veritabanı paneli" bağlantısı (Setting `db.panel`, yalnız https, yalnız süper yöneticiye görünür, yeni sekmede).
- [MySQL dalında farklı: aşağıdaki MySQL bölümüne bakın] Sorgu ekranı (`/ayarlar/veri-goruntuleyici/sorgu`, `app/api/veri-sorgu`): `READONLY_DATABASE_URL` kullanıcısıyla, her sorgu yeni bağlantı + salt okunur işlem + 10 sn + 500 satır, alt sorguya sarılır (`row_to_json`), bağlantı hemen kapanır. Kullanıcı yoksa ve ana kullanıcı açabiliyorsa açılır; süper kullanıcı / rol açabilen / başka role üye ise reddedilir; izinler yalnız gizli olmayan sütunlara sütun düzeyinde SELECT, şema değişince yeniden kurulur (Setting `dbviewer.grants`); `Setting.value` sorgu kullanıcısına kapalı. CSV indirme. Saatte 120 sorgu.
- Denendi (32 saldırı denemesi): gizli sütun (doğrudan, UNION, WHERE içinde), gizli tablo, DELETE / UPDATE / CREATE / COPY, veri değiştiren WITH, çoklu komut ve ayraçla kaçma, pg_sleep ve büyük generate_series (10 sn'de kesildi), pg_read_file, lo_import, pg_shadow, pg_authid, rol değiştirme, nextval: hepsi reddedildi, veri değişmedi. Oturum ayarı / kilit bırakan sorgu (set_config, pg_advisory_lock) için her sorgu kendi bağlantısıyla çalışacak şekilde düzeltildi.
- Yeni işlem türü `VIEW` (İşlem geçmişinde "Görüntüledi"); veritabanı adımı 0041_islem-goruntuleme.

## MySQL / MariaDB sürümü (claude/mysql dalı, 2026-12-23)

PostgreSQL olmayan paylaşımlı hosting (gcPanel) için. Ana dal PostgreSQL olarak kalır; bu dal ayrıca birleştirilir.

| Konu | Durum | Not |
|---|---|---|
| Şema ve kurulum | Çalışıyor | `prisma/sql/0001_baslangic.sql` (137 tablo, `utf8mb4_turkish_ci`). Liste alanları (iş emri no'ları, çalan kullanıcılar, gruplar, günler) JSON. |
| Türkçe arama | Çalışıyor | Harf düzeniyle büyük / küçük harf ve İ/ı, I/i Türkçe kuralla eşleşir; listeler Türkçe abece sırasında. |
| Ham sorgular | Çalışıyor | Belge numarası (satır kilidiyle), stok maliyeti, pano, bakım, veri düzeltme, e-İrsaliye deneme numarası. |
| Yedek, gece yedeği, içe aktar, SQL indir | Çalışıyor | `.sonkayedek` MySQL ↔ MariaDB arasında taşınır; PostgreSQL sürümünün yedeği de içe aktarılır (137 tablo birebir). SQL dökümü phpMyAdmin'le yüklenir. Paylaşımlı hostingte gece yedeği cron satırıyla. |
| Doğrudan bağlantı | Farklı | Ayrı `sonka_ozel` kullanıcısı ve `ozel` şeması yok; Veritabanı ve yedek sayfasında phpMyAdmin düğmesi. |
| Sorgu ekranı | Çalışıyor | Ayrı kullanıcı yok: yalnız okuma oturumu; gizli tablo / sütunlar adıyla yazılamaz, `SELECT *`'ta maskelenir. |
| Demo | Çalışıyor | Gömülü MariaDB 10.11 (ilk açılışta bir kez iner); eski PostgreSQL demosunun verisi Dışa aktar / İçe aktar ile taşınır. Windows'ta henüz denenmedi. |
| Kendi sunucu (`sunucu/kur.sh`) | Çalışıyor | MySQL 8 (Ubuntu paketi), `sonka_ozel` kullanıcısı ve `ozel` veritabanı, gece `mysqldump` kopyası; PostgreSQL'li sunucuda çalıştırılınca MySQL'e geçer. |
| Test | Geçti | MySQL 8.0.46 ve MariaDB 10.11.14: 263 sayfa; fatura, iade, iptal, tahsilat, stok girişi, Excel cari ve stok açılışı, çek giriş / tahsil, yedek al / geri yükle, SQL indir / yükle. Sonuçlar PostgreSQL sürümüyle aynı (tutar, stok, ortalama maliyet, belge numaraları). |

## 2026-12-25 · Servis sayfası sadeleşti (müşteri isteği)
- Üstte tek kutu "Müşteri ve servis": müşteri adı müşteri kartına bağlantı (müşteri görme yetkisi olana), telefon numarası arar, cihaz satırı yalnız cihaz varsa görünür; tutar üstte yok (açıkken İŞİ BİTİR'deki kalemlerde, bitince Müşteriden alınacak'ta). Personel ataması aynı kutuda ("Personel" satırı); merkeze almak için "Atanmamış (merkez)" seçilip Ata'ya basılır. Ayrı Atama kutusu kalktı.
- Düğmeler: "Haritada aç" (konum olsa da olmasa da aynı ad), WhatsApp, "Ertele" (yeni tarih, saat, neden), "İptal et" (yalnız sebep; atama yetkisi olana), ertelenmiş serviste "Ertelemeyi kaldır".
- İŞİ BİTİR herkes için aynı: kullanılan ürün / hizmet (ürün ve miktar), Tespit, Not, Fotoğraf (isteğe bağlı). Fiyat stok kartından / hizmet tanımından gelir. Alınan nakit, kalan ödeme, "Bitirince tamamla" ve hakediş alanları kalktı: ödeme (Müşteriden alınacak) ve hakediş (Tamamla) servis bittikten sonra ofiste girilir; o zamana kadar tutar açık alacaktır. Teknisyen bitirdiği servise tahsilat formu görmez; yalnız ofis "Parayı kim alacak" ile birini seçerse o kişi görür.
- Fiyatı yalnız "Servis kalemleri ve fiyatları" yetkisi olan girer / değiştirir; sunucuda da (kalem ekleme, kalem düzeltme, garanti). Yetkisiz gönderilen fiyat yok sayılır.
- Her bilgi bir kez: tespit ve fotoğraf açıkken yalnız İŞİ BİTİR'de, bitince Diğer'de; planlanan tarih ve personel yalnız üstte. Üstteki Servis formu düğmesi "Servis formunu paylaş" kutusuna, İşlem geçmişi bağlantısı Servis geçmişi kutusuna taşındı; Planlandı / Bitti / Kapandı şeridi ve Diğer'deki tekrar eden satırlar kalktı.
- Kalktı: İşe başladım (ve geri alma), Konumumu al, Buradayım konumu kaydet, Ara, Müşteri detayı, Merkeze geri al, İŞİ BİTİR'deki konum, ayrı "Tespit (arıza teşhisi)" kutusu (tespit bitirmeden önce ayrıca kaydedilemez), açık serviste ayrı fotoğraf yükleme (fotoğraf bitirirken eklenir; bitmiş serviste düzenleme yetkisi olan ekler).
- Atölye servisi kapatıldı (lib/features.ts atolye: false): servis sayfasındaki kabul / dış servis / teslim bölümü, Teknik Servis > Atölye / dış servis listesi, servis formundaki geliş / ek parçalar / teslim satırları, kılavuz bölümü. Kayıtlar silinmedi; dış servis gideri tedarikçi carisinde kalır (lib/cari-core.ts), dış servis kaydı olan servis yine silinemez.
- İnternetsiz ekranda da İşe başladım ve konum kalktı, "Yol tarifi" adı "Haritada aç" oldu, İşi bitir formu aynı sade form (kullanılan kalemler telefondaki ürün / hizmet listesinden). Telefonda önceden tutulan başlama anı varsa bitirince gönderilir; eski sürümde sıraya girmiş bitirmedeki nakit sunucuda yine işlenir.
- Veritabanında eski başlama saatleri ve konumlar duruyor; sunucu işlemleri (startWork, saveWorkOrderLocation, returnWorkOrderToCenter, saveDiagnosis) silinmedi, yalnız ekrandan kalktı.

## 2026-12-25 · Periyodik servis "Listeye SMS" alıcıları açık (müşteri isteği)
- Göndermeden önce alıcı listesi: ad, telefon, bakım tarihi; hepsi işaretli gelir, işareti kaldırılan gitmez. Düğme ve onay işaretli kişi sayısını gösterir.
- Listeye alınmayanlar nedeniyle ayrı listelenir: cep telefonu yok, aynı numara listede var, bakım kapatılmış, servise dönüşmüş. Kapatılan ve servise dönüşen hatırlatmaya bu SMS hiç gitmez ("Tümü", "Kapatılan", "Servise dönüşen" süzgeçlerinde de).
- Süzgeçte bir alan değiştirilip Ara'ya basılmadıysa SMS bölümü kapanır ("Süzgeç değişti. SMS listesi için önce Ara'ya basın").
- Süzgeçsizken tek satır: liste bakım zamanı geçmiş ve 1 ay içinde gelen açık hatırlatmaları kapsar.
- Sunucu (sendMaintenanceSms) yalnız işaretli kayıtlara gönderir; her biri o anki listede açık hatırlatma değilse "Liste değişti" der ve hiç göndermez.

## 2026-12-25 · Servis fotoğrafları yüklenirken küçülür (müşteri isteği)
- components/photo-shrink.tsx: data-shrink işaretli kutularda (İŞİ BİTİR, bitmiş servise fotoğraf ekleme, internetsiz İşi bitir) seçilen JPEG / PNG / WebP fotoğraf tarayıcıda uzun kenarı en çok 1920 piksel, JPEG kalite 0,82 olur. Dik çekilen fotoğraf dik kalır (EXIF yönü uygulanır), konum gibi EXIF bilgileri dosyadan çıkar. Sunucuda ek kurulum yok.
- Örnek: 4032x3024, 6,6 MB telefon fotoğrafı 1440x1920, 465 KB oldu; etiket ve seri no okunuyor. 17 MB fotoğraf 1,3 MB'a indi ve reddedilmedi.
- 300 KB altı fotoğrafa, küçülmeyen ya da tarayıcının açamadığı dosyaya (ör. HEIC) dokunulmaz, bugünkü gibi yüklenir. Sunucudaki tek dosya sınırı 8 MB (küçültmeden sonra); bir istekte toplam sınır 40 MB oldu (next.config).
- PDF, Excel, Word, imza, logo, personel ve ürün resimleri, irsaliye fotoğrafı ve daha önce kaydedilmiş fotoğraflar değişmez.
- "SMS gönder" toplu ve tüm müşteriler sekmeleri de aynı işaretli alıcı listesini kullanır (components/sms-recipients.tsx, lib/smsTargets.ts): herkes görünür, işaret kaldırılabilir, cep telefonu olmayan ve aynı numara nedeniyle ayrı yazılır, süzgeç değişince gönderim kapanır; sunucu (sendSms) yalnız o anki listedeki işaretli müşterilere gönderir.

## 2026-12-25 · Projeye bağlı servis (müşteri isteği)
- WorkOrder'a projectId ve projectMode (DAHIL / UCRETLI) eklendi (prisma/sql/0006). Servis aç'ta müşterinin devam eden projesi varsa "Proje" ve "Projede ücret" (Proje bedeline dahil / Ayrıca ücretli) seçilir; proje yoksa bu alanlar görünmez. Düzenle'de proje değiştirilmez.
- Malzeme: servise eklenen ürün önce projenin deposunda bekleyen maldan düşer, yetmeyen kısım her zamanki depodan (seri / lot izlenen ürün her zamanki depodan). Kalem kaldırılınca aynı depolara döner.
- Gider: bağlı servisin kullanılan malzemesi (alış maliyetiyle) ve personel hakedişi projenin gideri (lib/projectCosts.ts projectServices). Gelir: yalnız "Ayrıca ücretli" serviste servis bedeli projenin geliri, serviste alınan para projenin tahsilatı. "Proje bedeline dahil" serviste kalemler 0 TL yazılır (lib/ledger.ts recalcWorkOrder): müşterinin carisine borç ve "faturası kesilmeyenler"e kayıt düşmez.
- Proje sayfası, proje listesi, proje raporu ve müşteri kartındaki proje toplamları bağlı servisleri içerir; proje sayfasının Bağlı belgeler listesinde her servis bir satır (bağlantılı). İptal edilen servis sayılmaz; yeniden açılan serviste gelir ve hakediş düşer.
- Kâr / Zarar sayfası projeye bağlı servisleri saymaz (projesinin kârında sayılır, çift sayılmasın); kaç servisin dışarıda kaldığı bir satırla yazılır.

## 2026-12-25 · Servis sayfası sadeleşti, kaydedince yer korunur (müşteri isteği)

- Gelir / gider: projeye bağlı servislerin kârı "Projelerden kâr"a eklenir (bittiği tarihe göre; iptal projeler hariç). Kâr / Zarar listesinde yine yoklar; "Bir şey sor" hasılat ve kâr cevabı onları da sayar.
- Servis Düzenle'de "Proje" ve "Projede ücret" değişir (Servis aç ile aynı kurallar). Dahil → ücretli ya da projesiz: fiyatlar stok kartından / hizmetten geri gelir (garantili ve satıştan gelen kalem 0 kalır); ücretli → dahil: 0 TL. Malzeme eski projenin deposuna döner, yeni kurala göre düşer. Tamamlanmış, iptal, faturası kesilmiş ya da tahsilatı olan serviste kilitli, sebebi yazar.
- Servis sayfasından kalktı: müşteri imzası (eski imzalar servis formunda basılır, internetsiz sırada bekleyen imza yine gider), Servis geçmişi kartı (olaylar kaydedilmeye devam eder; işlem geçmişi bağlantısı Servis detaylarında), "Düzeltme — servisi yeniden aç" bloğu (yalnız Düzenle'de; tamamlama yetkisi olan düzenleme yetkisi olmasa da oraya girer), kalem seçimindeki arama kutusu (liste hizmetler / ürünler gruplu, sınırsız), servis tahsilatında taksit (yeni kart tahsilatı tek çekim; eski kayıtlar aynı).
- Servis kalemleri her durumda ana bölümde ("Diğer"de değil).
- Hakediş ve satıcı primi serviste yalnız tamamlama ya da tüm hakediş yetkisi olana görünür. "Tamamla" kartı: personelin adı ve tek tutar; ek satır ve prim kapalı bölümde. Kayıttan sonra mesaj kime ne kadar yazıldığını söyler.
- Her sayfada: kayıt formu aynı sayfaya dönünce ekran basılan yerde kalır, açık bölümler açık kalır (başarılı kayıtta açılır kutu kapanır), liste kaydırması korunur; başka sayfaya gidilince sayfa başından açılır; geri / ileri önceki yere döner (components/keep-place.tsx). Mesaj ekranın üstünde sabit görünür (basılan düğme üstteyse altta), başarı mesajı 5 sn'de kapanır.
- Projede "Malzeme çıkışı"nda büyüteç ürün kutusunun yanında.

## 2026-12-25 · Servis fişi ve "Fişi faturalandır" (müşteri isteği, Wolvox gibi)

- Biten serviste tek "Servis fişi" kartı: fiş no, tutar (parayı gören yetkilerde), Fişi aç, PDF indir, WhatsApp ve "Fişi faturalandır" (taslak varsa onu açar). Faturalanınca kartta fatura no bağlantı olur, düğme kalkar. Açık serviste fiş kartı ve fatura düğmesi yok.
- Kalktı: üstteki "Fatura kes", Diğer'deki "Servis formunu paylaş", servis sayfasındaki "Bu servis faturalanmayacak" (Bekleyenler'de duruyor) ve harici fatura no (Düzenle'de "Başka yerde kesilen fatura").
- Her yerde "Servis fişi" (basılan sayfa ve PDF başlığı "SERVİS FİŞİ", "Fiş No"). Bekleyenler ve servis listesinde satırdaki düğme "Faturalandır".
- Denendi: iki servis tek faturada; fatura kesilince cari bakiye değişmedi (servis borcu bir kez).

## 2026-12-25 · Teknisyen ücret, tutar ve hakediş görmez (müşteri isteği)

- Yeni yetki "Ücret ve hakedişleri görür" (prices.view): fiyat, tutar, tahsilat, kalan, prim ve hakediş yalnız bununla görünür ve sunucudan gönderilir. Veritabanı adımı 0007: yerleşik teknisyen rolü dışındaki bütün rollere verilir (bugün gördüklerini görmeye devam ederler); yerleşik teknisyen rolünden "Kendi kasası" ve "Kendi hakedişleri" alınır. Kişiye özel yetkilere ve kayıtlara dokunulmaz; teknisyen kasasındaki para ofiste görünür ve merkeze teslim edilebilir.
- Yetkisi olmayan: servis listelerinde Tutar / Fatura sütunu, ana sayfada "Alınacak" ve "Tahsilat bekleyenler", servis sayfasında fiyat, tutar ve "Müşteriden alınacak" kartı (kalemler ürün ve miktar), basılan servis fişi ve PDF'inde fiyat ve toplamlar (tasarımlı fiş yerine fiyatsız hazır fiş), internetsiz veride fiyat ve tutarlar, Ürün bul'da Satış fiyatı sütunu ve fiyat sıralaması.
- Teknisyen olarak 61 sayfa ve internetsiz veri tarandı; yönetici ve satış kullanıcısı aynı tutarları görüyor.
- Not: ofis bir servisin tahsilatını teknisyene verirse ("Parayı kim alacak"), teknisyen tutarı görmez; tahsilat yapacak kişiye bu yetki verilmeli.

## 2026-12-25 · Sayım ve Ayrılan stok kalktı

Müşteri: "sayım ve ayrılan stok olmasın".

- `lib/features.ts`: `sayim: false`, `rezervasyon: false`; `/stok/sayim` ve `/stok/rezervasyon` açılmaz (ana sayfaya döner).
- Sayım: sekme, sayfalar ve Toplu girişteki "Sayım" kipi kalktı. Açılış stoğu yükleme ve Stok durumundaki tek "Düzelt" kaldı (hareket adı "Düzeltme"). Eski sayım hareketleri Stok hareketleri, Depo hareketleri ve ürün kartında bağlantısız "Sayım …" yazısıyla görünür. Sayım işlemleri (aç, kaydet, işle, sil) sunucuda da kapalı.
- Ayrılan stok: sekme, sayfa, ürün kartındaki "Stok ayır", Stok durumu ve Stok raporlarındaki Ayrılan / Kullanılabilir sütunları kalktı. Satış siparişi artık stok ayırmaz; eski ayırma kayıtları hiçbir hesaptan düşülmez (`reservedMap` boş döner). Projelerin ayırma bırakma / tüketme adımları da kapalı.
- Veritabanında tablo silinmedi, kayıt silinmedi; eski yedekler aynen geri yüklenir.
- Sipariş sayfası ve yeni sipariş yazıları "ayrılır" demiyor.
- Ek: servis fişinin paylaşım bağlantısı yalnız ücretleri gören kullanıcıya üretilir.

Test (bulut demo): güncellemeden önce ve sonra stok miktarları aynı; sipariş oluşturma stoğa dokunmadı ve ayırma yazmadı; irsaliye stoğu 2 → 0 düşürdü, iptali geri getirdi; sipariş iptali stoğu değiştirmedi; elle eklenen eski ayırma kaydı varken ürün kartında ayrılan / kullanılabilir yazmadı ve kayıt yerinde kaldı.

## 2026-12-25 · Sekme, satır, süzgeç ve sol menüde sayfa yerinde kalır

Müşteri: "tablardan mesela aylık analize satırlara basıyorum en üste atıyor… soldaki menüden bir şeye tıklıyorum sayfa o menünün en başına atıyor".

- `components/keep-place.tsx`: aynı sayfada kalan her bağlantı (sekme, sayfalama, sıralama, dönem, satırdan süzme) ve GET süzgeç formu ekranı yerinde bırakır; basılan bağlantı yeni sayfada da varsa ekranda aynı yüksekliğe gelir. Başka sayfaya giden bağlantı o sayfayı başından, `#bölüm` bağlantısı o bölümü açar. Geri / İleri her sayfanın son yerine döner (kaydırma durunca yazılır).
- `components/sidenav.tsx`: menü bağlantıları yine sayfayı yeniler (kaydedilmemiş form uyarısı ve internetsiz ekran için), ama menünün kaydırma yeri saklanır ve sayfa çizilirken geri konur; etkin satır görünmüyorsa yalnız o kadar kaydırılır. Telefon menüsünde de aynı.

Test (bulut demo, 1366 ve 390 genişlik): satış raporu ve cari hareketler sekmeleri ve satırları, "Satırlar" seçimi, servis listesi süzgeci, bankalar dönem düğmesi, ürün kartına gidiş (başından), Geri / İleri, menüde alt satır ve başlık. Servis sayfasında Kaydet (43 kontrol), kaydedilmemiş form uyarısı ve internetsiz ekran testleri temiz. Demoda ikinci sayfası olan liste yok; sayfalama dönem düğmesiyle aynı yoldan geçer.

## 2026-12-25 · Bul penceresi gereken her yerde (ürün, cari, seri / lot)

Müşteri: "gerektiğini düşündüğün her yere ekle".

- **Seri / lot bul (yeni):** `/api/seri-bul` ürünün stokta duran (bakiyesi artı) seri / lot numaralarını depo ile listeler; `components/finder.tsx` `SeriBul` (istemci formları) ve `SeriBulField` (sunucu formları). Seride her seçim numarayı ekler ve pencere açık kalır, lotta tek numara yazılıp pencere kapanır. Yalnız çıkış belgelerinde: stok çıkışı ve transfer, hızlı satış, satış faturası (iade hariç), çıkış yönlü irsaliye (satış, alıştan iade, transfer), bitmiş servisin kalemleri, İŞİ BİTİR'deki kullanılan ürün, projeden depoya iade (proje deposu). Giriş belgelerinde numara yine yazılır.
- **Ürün bul eklendi:** stok giriş / çıkış / transfer, üretim reçeteleri (ad yazılan "Ürün ara" kutusu yerine), projede satılan ürün, cihaz kartında parça, İŞİ BİTİR kullanılan ürün.
- **Cari bul (yerinde doldurur, `CariBulSelect`):** kasa / banka fişi, çek ciro satıcısı, dış servis tedarikçisi ("Tedarikçi ara" kutusu yerine), tedarikçi fiyat listesi. Tedarikçi alanlarında pencere yalnız tedarikçileri gösterir.
- İnternet yokken büyüteçler gizlenir; seçim kutuları çalışır.
- Fiyat yetkisi olmayan kullanıcıya Ürün bul fiyat göstermez (önceden de böyle). Teknisyen seri listesini alır.

Test (bulut demo, 1366 ve 390 genişlik): 25'er kontrol; satış faturası, satış / alış / transfer irsaliyesi ayrıca. Kaydedilmemiş form uyarısı, internetsiz ekran ve sade servis testleri temiz.

## 2026-12-25 · Çek defteri kalktı

Kullanıcı: "çek defterini kaldır" (müşterinin 2b.4 isteğindeki defter kısmı bilerek kaldırıldı; verilen çeklerin kaydı ve listesi duruyor).

- `FEATURES.cekDefteri: false`: `/finans/cek-senet/defterler` açılmaz, "Çek defterleri" sekmesi yok, yeni kendi çekimizde defter seçimi ve "defterden" ipucu yok. Kendi çekimizde banka hesabı seçilir, çek no elle yazılır (boşsa "çek numarasını yazın").
- Defter kaydetme sunucuda da kapalı; gelen eski `chequeBookId` yok sayılır.
- Tablo ve kayıtlar silinmedi: önceden defterden kesilen çekler numaralarıyla aynen duruyor. Demo verisinde kendi çekleri artık numarasıyla giriliyor.

## 2026-12-25 · Raporlar sol menüde kendi bölümünde, yeni belge raporları

Kullanıcı: "raporları soldaki menülere dağıt hangi kategoriye aitse" (tek "Raporlar" sayfası yapılmadı).

- Her menüde raporlar en altta **"Raporlar"** başlığında (`lib/menu.ts`, grup adı `REPORTS_GROUP`). Kayıtlı "Menü düzeni" olan kurulumda da raporlar altta ve başlıklı kalır (`applyKids`).
  - Teknik Servis: Servis fişi raporu (yeni)
  - Satış: Satış raporları (Muhasebe'den taşındı), Teklif raporu, Sipariş raporu, İrsaliye raporu (yeni)
  - Muhasebe: Fatura raporu (yeni), KDV raporu, Çek / senet raporu, Gelir / gider raporu, Kâr / Zarar, POS raporu
  - Stok: Stok raporları · Personel: İş yükü raporu, Personel raporu · Projeler: Proje raporu (listedeki ikinci düğme kalktı)
- Aynı rapor iki menüde yok. Adresler değişmedi. Satış raporları sayfasındaki Muhasebe sekmeleri kalktı.
- **Belge raporları** tek düzende (`lib/docReports.ts`, `components/doc-report.tsx`): tarih aralığı + cari / belge no araması + rapora özel seçim, satıra basınca belge, süzülen satırların toplamı, aynı süzgeçle Excel (`…/disa-aktar`). Tutarlar TL; taslak / iptal soluk, toplama girmez.
  - Servis fişi: bitiş tarihi, personel, faturalı / faturasız; ürün ve işçilik ayrı. Servis kalemlerinde KDV oranı tutulmadığı için KDV sütunu yok.
  - Fatura: satış ve alış / masraf ayrı toplamlı, iade eksi; matrah ve KDV KDV raporuyla aynı satırlardan (denemede birebir aynı).
  - İrsaliye: tür, faturalı / faturasız, fatura no ve tarihi (irsaliye satırından kesilen faturalar), tutar satır fiyatlarından KDV hariç.
  - Teklif: durum başına toplam; revizyonu yapılmış eski teklifler sayılmaz. Sipariş: satış ve satın alma ayrı toplamlı.
- Yetki: mevcut yetkiler; teknisyen (ücret yetkisi yok) hiçbirini göremez, Excel de inmez.

## 2026-12-25 · Sade proje raporu

- `/projeler/rapor`: yalnız Proje (altında müşteri ve durum), Gelir, Gider, Kâr, Kalan borç; altta toplam. Üstteki aynı toplamı tekrar eden kutular kalktı. Excel bütün sütunları (gider türleri, tahsil edilen, avans) aynen veriyor.
- Yeni `/projeler/rapor/[id]`: projenin özeti ve gelirin / giderin kaynağı: bağlı servisler (gelir, malzeme, işçilik), malzeme ve satılan ürünler, masraflar (proje kalemleri, masraf faturaları, gelir-gider defteri), tahsilatlar (servis tahsilatı dahil).
- Rakamlar `lib/projectReport.ts` ile aynı hesaptan; denemede liste satırı ile ayrıntı özeti birebir aynı.

## 2026-12-25 · Gece yedeği yalnız veritabanı, fotoğraflar ayrı kopya

- Gece yedeği (ve "Şimdi yedek al") artık yalnız veritabanını alır (`runNightlyBackup` → `saveServerBackupFull(..., false)`); demoda yedek dosyası 677 KB'tan 166 KB'a indi.
- Fotoğraf ve belgeler yedek klasöründeki `dosyalar/` klasörüne tek kopya olarak aktarılır (`lib/fileCopy.ts`): her gece yalnız yeni ya da değişen dosya kopyalanır (`dizin.json`: boyut + değişme zamanı), hiçbir dosya silinmez. Sonuç son yedek satırında ve bildirimde yazar.
- "Fotoğraf ve belgeler de yedeğe girsin" seçimi kalktı. "Dışa aktar (bilgisayara indir)" eskisi gibi fotoğrafları da içerir. Şifre alanı gelmedi (yalnız dış kopya hedefinin kendi anahtarları duruyor).
- Fotoğraf açılışı hızlandı: `/api/dosya` adresten servisi ararken tablo taranıyordu; `WorkOrderPhoto.url` ve `Attachment.url` dizinleri eklendi (**veritabanı adımı 0008_dosya-dizini**, yalnız dizin ekler).
- Test: gece yedeği alındı, 44 dosya kopyalandı, ikinci yedekte 0, yeni eklenen 1 dosya kopyalandı; hiçbir eski yedek silinmedi; eski fotoğraflı .sonkayedek ve yeni yalnız veritabanı yedeği geri yüklendi; fotoğraf sorgusu dizini kullanıyor.

## 2026-12-25 · Kalabalık sayfalar sadeleşti (müşteri: "7 hariç hepsi")

Aynı düğme, bağlantı ya da toplam bir sayfada iki kez çıkmıyor. Her işe bir yol kaldı; personel kartı olduğu gibi kaldı.
- Ana sayfa: Çek / senet vadeleri kartındaki "Takvim" kalktı (çek vadeleri takvimde de görünür).
- Müşteri kartı: Satışlar kartındaki "Satış yap" ve "Ekstrenin tamamı" kalktı, bakiye bağlantısız; ekstreye "Hesap ekstresi" düğmesi götürür.
- Muhasebe sekmeleri: yalnız sol menüde olmayan sayfalar sekmede (`finTabs` yalnız `tabOnly`, `SubTabs` grup satırı yok, yalnız sayfanın grubu): Kasalar / Bankalar sayfalarında Günlük kasa, Krediler, Kredi kartları, Banka masrafları. Çek / senet: Vade takvimi ve Bordrolar. Faturalar: Taslaklar, Giden e-Faturalar, Giden e-Arşivler, e-Fatura ile gelenler, Elle / Ödeal (KDV raporunda sekme yok). Başlık tekrarları kalktı (Kasa detayı, Tümü, KDV raporu, Taslak faturalar / Satış faturaları, Bankalar notu, Merkez hareketleri). Gider bütçesi Gelir / Gider sayfasının "Bütçe" düğmesinde.
- Ürün kartları: başlıktaki "Dolar kuru" düğmesi kalktı (sekme duruyor).
- Üretim: "Yeni üretim" sekmesi kalktı ("Üretim yap" düğmesi), reçete kutusu bağlantısız.
- Stok raporları: "Maliyet ve değer" yalnız Maliyet sekmesini görmeyen (stock.manage yok, finance.reports var) kullanıcıda.
- Periyodik servis: "Bakım ekle" müşteri seçimi Cari bul düğmesiyle (`CustomerPick bulOnly`); sayfada tek arama kutusu.
- Raporlar: üst toplam kutuları kalktı, alt toplam satırı kaldı (Satış raporları, KDV raporu, Stok maliyeti, İş yükü, Personel raporu, Gelir / gider raporu). Kutudaki fazladan sayılar kaybolmadı: satış raporunda fatura sayısı toplam satırında, KDV tutarı tablonun altında (aylık analizde bütün toplamlar); KDV raporunda ödenecek / devreden KDV toplam satırında; stok maliyetinde ürün sayıları toplam satırında; iş yükünde hafta aralığı sütun başlığında; personel raporunda avans / ödenecek toplamı.
- Test: 64 kontrol (yönetici; teknisyen ve satış masaüstü + telefon), menü ve rapor testleri 34/34, proje raporu 12/12. Veritabanı adımı yok.

## 2026-12-26 · Sorgu ekranı kaldırıldı (müşteri: "O zaman kaldırayım")

- Elle SQL yazılan sorgu ekranı (`/ayarlar/veri-goruntuleyici/sorgu`, `app/api/veri-sorgu`) ve ona giden iki düğme (Veri görüntüleyici, Veritabanı ve yedek) kaldırıldı. `lib/dbViewer.ts`'te yalnız tablo listesi, kayıt sayfaları ve gizli alan maskeleri kaldı.
- `READONLY_DATABASE_URL` artık kullanılmaz (`.env.example` ve README'den çıktı; `sunucu/kur.sh` eski kurulumlarda satırı siler).
- Eski işlem geçmişi kayıtları ("Veri sorgusu") okunmaya devam eder; hiçbir kayıt silinmedi. Veritabanı adımı yok.
- Test: masaüstü ve telefonda veri görüntüleyici (135 tablo), Customer / User / Setting kayıtları, şifre özeti görünmüyor, eski sorgu adresleri 404, Veritabanı ve yedek sayfası, işlem geçmişinde eski sorgu kaydı: 18/18.

## 2026-12-28 · Gelir / gider raporunda satıra basınca kayıtlar açılır

- Müşteri: "aralık 2026ya tıkladığımda bir şey görünmüyor". Rapordaki ay adı Gelir / Gider sayfasına gidiyordu; o sayfa yalnız gelir / gider listesindeki kalemleri gösterir, rapor ise masraf faturası, personel kartı (maaş, SGK) ve banka / kasa masrafını da toplar. Bu yüzden yalnız masraf faturası olan aralık boş görünüyordu.
- Artık günlük, aylık ve yıllık görünümde tutarı olan satıra basınca o satırı oluşturan kayıtlar satırın hemen altında açılır (tarih · kayıt adı kaynağına bağlantılı, altında kategori ya da masraf merkezi, gelir / gider sütununda tutar); tekrar basınca kapanır. Kayıtların toplamı satırla aynıdır (`incomeExpenseReport({ kayit })` aynı hesaptan döner). Ayrı toplam satırı yok, satırın kendisi toplamdır.
- Gelir / Gider sayfası ve "Ay sonu bize kalan" değişmedi. Başka raporlarda aynı kopukluk yok (Kâr / Zarar, POS raporu, bütçe bağlantıları doğru yere gidiyor).
- Test: aylık (kategori ve merkez), günlük aralık / kasım, yıllık; maaş, SGK, banka masrafı, faiz geliri, masraf faturası ve liste kalemleriyle kayıt toplamı satırla kuruşu kuruşuna aynı, kaynak bağlantıları açılıyor; masaüstü ve telefon 18/18. Veritabanı adımı yok.

## Başka yerde kesilmiş satış faturası (2026-12-28)

- Satış (ve satış iade) faturası formunda "Başka yerde kesildi (yalnız kaydet)" kutusu: Wolvox'ta ya da GİB portalında kesilmiş fatura kendi numarası ve tarihiyle kaydedilir (`einvProvider` HARICI). Entegratöre ve deneme numarasına gitmez, e-Fatura ayarı kapalıyken de kaydedilir; cari, stok, sipariş / proje / irsaliye / servis / satış işaretleri ve cihaz kartı normal kesimle aynı yoldan (`issueTx`), cari ve stok hareketi yazılan tarihle. Aynı numara iptal edilmemiş başka bir giden faturada varsa "Bu fatura numarası daha önce kaydedilmiş" uyarısıyla durur. İptal normal iptal gibi stok ve cariyi geri alır, portal onayı istemez. Veritabanı adımı yok.
## Faturada KDV dahil fiyat girişi (2026-12-28)

- Satış faturası (`fatura/invoice-form.tsx`) ve alış / alış iade / masraf faturası (`fatura/alis/purchase-form.tsx`) satır tablosunun üstünde "Fiyatlar KDV dahil" kutusu var (Wolvox FATURA.KDV_DURUMU karşılığı; varsayılan kapalı, kaydedilmez). Açıkken birim fiyat KDV dahil yazılır, sütun başlığı "Birim fiyat (KDV dahil)" olur; faturaya yine KDV hariç birim fiyat (4 hane) gider, hesap değişmedi (`invCalc`), e-Fatura, cari ve KDV raporu aynı rakamı okur.
- Çevirme `lib/invoiceCalc.ts` `netFromGross`: dahil fiyat / (1 + KDV%), satır toplamı miktar × dahil fiyat × (1 − ind%) tutsun diye ±0,005 içinde en yakın 4 haneli fiyat seçilir (120,00 dahil %20 → 100,0000; 1 adet 120,00, 3 adet 360,00). KDV % değişince yazılan dahil fiyat kalır, hariç fiyat yeniden bulunur. KDV %0'da dahil = hariç.
- Kutu açılıp kapanınca kayıtlı KDV hariç fiyat değişmez (taslak yeniden açılınca kutu kapalı, fiyatlar KDV hariç görünür). Satır iskontosu yüzde ise dahil fiyattan önce uygulanır; "50 TL" gibi tutar iskontosu eskisi gibi KDV hariç tutar sayılır (sunucu da öyle hesaplar).
- Sınır: KDV matrahtan yuvarlandığı için bazı dahil toplamlara hiçbir fiyatla ulaşılamaz (%20'de yaklaşık her 6 kuruştan biri, ör. 0,99), o satır 1 kuruş farklı çıkar; 100'den büyük miktarlarda 4 haneli fiyat yüzünden fark birkaç kuruşa çıkabilir. Veritabanı adımı yok.
## Kasa transferi ve döviz işlemi geri alma (2026-12-28)

- Kullanıcı kararı (Wolvox gibi): kasa / banka aktarımı ve döviz alış-satış satırında "Geri al" var (kasa ve banka hareket listesinde, yalnız `finance.allCash` yetkisiyle; teknisyen görmez). Basınca iki bacağa da ters hareket (`IADE`, açıklama "Aktarım geri alındı · …" / "Döviz işlemi geri alındı · …", kategori ve kur korunur) tek işlemde yazılır; kayıt silinmez, kasa izi kalır, iki bakiye eski haline döner. Döviz işleminde TL ve döviz bacağı taşındığı tutarla geri döner; döviz işlemi kur farkı ya da gelir / gider satırı yazmadığı için başka satır yoktur.
- Bacaklar `refType = "CashMovement"` / `refId` ile birbirine bağlı (şema değişikliği yok). Eski kayıtlarda giren bacak zaten çıkana bağlıydı, bu yüzden eski aktarımlar da geri alınır; bağlantısız kayıt (yalnız kullanılmayan `transferCash` yazabilirdi) için tahmin yapılmaz, "karşı hareketi bulunamadı" denir.
- Reddedilen durumlar: paranın geçtiği tarafta yeterli bakiye yoksa (kasada nakit, bankada hesap bakiyesi), aynı aktarım ikinci kez, aktarım dışı satır. `CASH_KIND`'a `DOVIZ: "Döviz alış / satış"` eklendi. Veritabanı adımı yok.

## EDM: alıcının birden çok posta kutusu, imzalı resmi kopya, tutar yazıyla (2026-12-29)

- Posta kutusu: EDM test firmasında alıcının 11 kutusu vardı, Sonka ilkini alıyordu. Artık entegratörün verdiği kutular birden çoksa kesim durur, "Alıcının N e-Fatura posta kutusu var" der ve fatura sayfasındaki kesim formunda seçim kutusu çıkar; seçilen kutu o vergi numarası için hatırlanır, sonraki faturada seçili gelir. Hatırlanan kutu entegratörün yeni listesinde yoksa yeniden sorulur. Tek kutuda hiç sorulmaz. e-İrsaliyede aynı davranış (gönder düğmesinin yanındaki serbest yazı yerine liste). Liste ve seçim ayar tablosunda (`gib.kutular.*`, `gib.kutuSecim.*`); veritabanı adımı yok. Kod: `lib/einvoice/mailbox.ts`.
- Resmi PDF / XML: gönderim anında alınan kopya ara kopyadır (`xmlUrl = "arsiv-ara"`, EDM'de henüz imzasız olabilir). "Durumu sorgula" ya da Resmi PDF / XML açılırken entegratör "başarılı" derse son, imzalı hâl indirilip saklanır (`xmlUrl = "arsiv"`) ve ondan sonra o verilir; başarılı değilse entegratördeki o anki belge verilir. e-İrsaliyede de aynı (`einvArchived` yalnız son hâlde açılır). Eski faturalarda saklı kopya ("arsiv") olduğu gibi kalır.
- Tutar yazıyla: Fatura tasarımında "Tutar yazıyla" açıksa UBL'e `Yalnız …` notu eklenir; entegratörün PDF'inde notlarda, Sonka'nın gömülü tasarımında toplamların altında görünür (Not listesinde ikinci kez yazılmaz).
- Sahte EDM ile denendi (kutu seçimi, hatırlama, liste değişince yeniden sorma, tek kutu, imzalı kopyanın yenilenmesi; fatura ve irsaliye). **Doğrulanmadı:** gerçek EDM'nin CheckUser'da birden çok PK'yı bu biçimde verdiği ve EDM'nin kendi PDF'inde notların görünüşü.

## UBL kuralları: e-belgeler GİB'in resmî kurallarıyla denetleniyor (2026-12-29)

- Gerçek EDM test sunucusu e-Faturayı "Geçersiz cbc:ProfileID elemanı değeri : 'TEMEL'" diye reddetti (Schematron). Bunun üzerine kurallar deneme yanılmayla değil GİB'in kendi dosyalarından alındı: `kurallar/gib` (e-Fatura paketinin Schematron'u, 27.07.2026 tarihli; UBL-TR 1.2.1 XML şemaları). ebelge.gib.gov.tr bu ortamdan açılmadığı için dosyalar, GİB paketinden değiştirilmeden alındığını sha256 ile belgeleyen açık kaynak bir kopyadan (UblValidator.Net, 14.12.2026'da alınmış) kopyalandı; kaynak adresler ve özetler `kurallar/gib/manifest.json`'da. **Doğrulanmadı:** GİB'in sitesindeki güncel paketle karşılaştırılmadı (bilgisayardan indirilip `manifest.json`'daki sha256 ile karşılaştırılmalı).
- Denetleyici: `kurallar/denetle.py` (XSD için lxml, Schematron için Saxon + SchXslt2; `pip install lxml saxonche`). GİB'in kendi aracının yaptığı üç hazırlık bellekte yapılır, dosyalar değişmez. İmzasız belgede boş `ExtensionContent` (imzayı EDM koyar) şema hatası sayılmaz.
- Testler: `scripts/ubl-kural-test.ts` (kod listesi + 24 örnek belge + bozuk belgenin reddi; beklenen değerler GİB'in dosyalarından okunur), `scripts/ubl-ornekler.ts` (temel / ticari e-Fatura, iade, tevkifat, tevkifatlı iade, istisna, ihraç kayıtlı, ihracat, döviz, iskonto, gömülü tasarım, kesirli miktar ve bedelsiz satır; e-Arşiv kurumsal, bireysel, nihai tüketici, iade, internet satışı, kâğıt, tevkifat, istisna, döviz; e-İrsaliye sürücülü ve kargolu). Uygulama yanıtını (kabul / red) EDM kendisi imzalayıp oluşturduğu için Sonka UBL yazmıyor.
- Bulunan ve düzelen hatalar: (1) ProfileID `TEMEL` / `TICARI` → `TEMELFATURA` / `TICARIFATURA`; (2) KDV tutarı 0 çıkan satırda (bedelsiz satır) istisna sebebi yoktu; (3) e-İrsaliyede teslim adresinin posta kodu yoktu (GİB zorunlu tutuyor; Sonka'da ayrı alan olmadığı için sevk adresinde ya da müşterinin adres tarifinde yazılı 5 haneli kod alınır, yoksa gönderimden önce söylenir); (4) e-İrsaliyede plaka yalnız sürücüyle yazılıyordu, GİB kargoda da plaka istiyor. Ayrıca EDM'nin "Fatura bulunamadı" hatası, ayrıntısında "Session ID" geçtiği için düşen oturum sanılıp yeniden giriş ve ikinci gönderim yapılıyordu; artık yalnız kısa hata metnine bakılıyor.
- Kesimden önce: tevkifat kodu ve oranı, istisna kodu (fatura tipine göre) GİB listesine uymuyorsa fatura kesilmez, satır ve geçerli oranlar Türkçe söylenir (`lib/einvoice/gibCodes.ts`; liste dosyası yoksa denetim atlanır).
- EDM istekleri: `scripts/edmKural.ts` her SOAP isteğini EDM'nin servis tanımındaki tiplere göre denetler (öğe adı, sıra, tekrar, nitelik); testlerdeki sahte EDM uymayan isteği reddeder; `scripts/edm-istek-test.ts` 13 isteğin hepsini denetler. Tipler `kurallar/edm/istek-tipleri.json` (dökümden `tipleri-cikar.py` ile). **Doğrulanmadı:** e-Fatura servis tanımı dökümü kesik olduğu için CheckUser, GetInvoiceStatus, GetInvoice ve SendInvoiceResponseWithServerSign istekleri denetlenemedi (tam WSDL bilgisayardan indirilmeli). Tanımda zorunlu görünen ama EDM'nin istemediği alanlar (OTHER_ENTEGRATION, ...Specified, EARCHIVE_REPORT_SENDDATE) hata değil uyarı sayılır: EDM e-Arşivi bunlarsız kabul etti.

## e-İrsaliye: plaka boşluksuz gider (2026-12-30)

- Gerçek EDM testi e-İrsaliyeyi "Geçersiz plaka değeri : '34 DNM 001'" diye reddetti (GİB Schematron: il kodu + büyük harf + rakam, boşluksuz). Sonka artık plaka ve dorse plakasını UBL'e boşluk, tire, nokta olmadan ve büyük harfle yazar; ekranda ve kayıtta kullanıcının yazdığı kalır (`plateOf`, `lib/einvoice/despatch.ts`). Sürücü TC kimlik no ve taşıyıcı vergi no da rakam dışı karakterlerden arındırılır. Düzeltildikten sonra da kurala uymayan plaka (Türkçe harf, geçersiz il kodu) gönderimden önce Sevk bilgisi uyarısında söylenir. Boşluklu / küçük harfli değerlerle kalıcı test eklendi (eirsaliye-test, ubl-kural-test).

## GİB'in yeni kuralları ve EDM'nin belgeleriyle denetim (2026-12-30)

- Kural dosyaları yenilendi: GİB e-Fatura paketi 25.12.2026 (Schematron değişiklikleri 21-24.12.2026, `kurallar/gib/schematron/History.txt`), kullanıcının bilgisayarından ebelge.gib.gov.tr'den indirildi; UBL-TR 1.2.1 XSD'leri öncekiyle birebir aynı. EDM'nin tam servis tanımı (`kurallar/edm/*-singleWsdl.xml`, tipler `istek-tipleri.json`: e-Fatura 406, e-İrsaliye 83 tip): Sonka'nın 13 isteğinin hepsi uyuyor. e-Arşiv paketindeki `earsiv_schematron.xsl` e-Arşiv raporu içindir (raporu EDM gönderir), Sonka'yı ilgilendirmez.
- GİB'in yeni kuralları: dorse plakası ayrı kod listesinde (DORSE / DORSEPLAKA), araç plakası yalnız sürücü yazılıysa zorunlu (taşıyıcı firmayla gönderimde gerekmez). Taksi (TMC), yatırım teşvik (308 / 339) ve zarf kuralları Sonka'nın ürettiği belgelere uygulanmıyor.
- Sonka gönderirken kendisi düzeltir (kayıtta yazılan kalır): plakada i / ı / İ → I; boşluklu posta kodu ("34 330"); iade edilen fatura numarasında boşluk, tire, küçük harf; IBAN'da boşluk ve küçük harf; e-postada boşluk; Excel'den yapıştırılan kontrol karakterleri (XML'i bozuyordu); etiketlerde eksik `urn:mail:` öneki; Ticari senaryoda iade faturası TEMELFATURA gider (GİB IADE'yi TICARIFATURA'da kabul etmez); KDV %0 kodu 351 dışındaysa istisna sebebi Fatura tanımlarından alınır (boş gidiyordu).
- Kesimden önce söylenir (fatura kesilmez): istisna kodu fatura tipine uymuyor (301 / 350 gibi istisna kodları yalnız İstisna, İhraç kayıtlı, İade; 701-704 yalnız İhraç kayıtlı; özel matrah kodları); 702 (GTİP + DİİB satır kodu gerekir, Sonka göndermiyor); tevkifatlı satır varken fatura tipi Tevkifat değil; iade faturasında iade edilen faturanın numarası / tarihi yok ya da 16 karakterlik GİB numarası değil.
- EDM (docs.edmbilisim.com.tr: hata kodları, EFatura / Eİrsaliye durumları, SOAP zarfları): "oturum açtığınız firma…" (11019-11027) veri hatasıdır, artık oturum hatası sanılıp ikinci gönderim yapılmıyor; "Firma / Kullanıcı bulunamadı" hesap hatasıdır, "belge yok" sayılmıyor. Durumlar EDM'nin tablosuna göre: REJECTED / CANCELLED - SUCCEED kesin ret (aynı ETTN ile yeniden gönderilmez; eskiden ekranda "Başarılı" görünüyordu), SEND - WAIT_APPLICATION_RESPONSE alıcıya ulaştı sayılır (e-İrsaliyede SEND - SUCCEED yok), UNKNOWN - UNKNOWN işleniyor. Ekran metni STATUS'tan Türkçe.
- **Doğrulanmadı / EDM belgesinde yok:** oturum süresi, sorgu başına en çok belge (LIMIT varsayılan 100; gelen fatura listesi 100'ü aşarsa eksik kalabilir), APPLICATION_NAME / CHANNEL_NAME içeriği (Sonka "Sonka" yazar), internet satışında EDM'nin başlıktaki INTERNETSALESDETAILS'i isteyip istemediği, CheckUser yanıtında DOCUMENTTYPE olup olmadığı (örneklerde yok; varsa fatura ve irsaliye kutuları ayrılıyor), 7 gün geriye tarih kuralı. Kullanıcının eklediği birimlerin GİB kodu yok (C62 gider).

## Kura göre fiyat, son alış / son satış, sık birimler (2026-12-30)

- **Kura göre fiyat güncelle** (Stok > Stok maliyeti, sağ üst): TCMB'den güncel dolar kurunu alır (kaydetmez) ve onay kutusu açar: kaç dolarlı ürünün TL alışı yenilenecek, kaç ürünün satış fiyatı hangi kurdan hangi kura geçecek, boş satış fiyatlı ve fiyat listesinde duran ürün sayısı. "Fiyatları güncelle"de kur yeniden alınır; onaydakinden farklıysa hiçbir şey değişmez ve yeni değerler gösterilir. Kur kaydedilir (dolarlı kartların TL alışı `applyRate`), satış fiyatları `lib/fxPlan.ts` ile oranlanır ve fiyat geçmişine (ProductPriceLog SALE) yazılır. Oran, satış fiyatının son girildiği / güncellendiği andaki kura göredir (fiyat geçmişinin son SALE kaydı; yoksa kartın açıldığı an): art arda basmak ikinci kez değiştirmez, günlük otomatik kur çekimi oranı bozmaz. Boş satış fiyatı boş kalır; TL ile alınan kartlara, fiyat listelerine, ortalama maliyete ve geçmiş hareketlere dokunulmaz. Excel ile stok girişinde yazılan satış fiyatı da artık fiyat geçmişine yazılır. TCMB'ye ulaşılamazsa fiyatlara dokunulmaz, nedeni yazılır. Görme: ürün kataloğu + ücret görme yetkisi; teknisyen görmez. Test: `npx tsx scripts/kur-fiyat-test.ts` (5); bulut TCMB'ye erişemediği için uygulama denemesi uydurma TCMB yanıtıyla yapıldı.
- Stok maliyeti sayfasında dolarlı kartın son alış sütunu dolar fiyatı ve altında TL karşılığını gösterir; ortalama maliyeti olmayan dolarlı üründe stok değeri bu TL karşılığıyla hesaplanır (*).
- **Son alış / son satış** (ürün kartının üstü): gerçekleşen son belgeden KDV hariç, iskontolu birim fiyat, tarih, belge ve kimden / kime. Hesap `lib/priceHistory.ts`, Fiyat geçmişi sayfasıyla ortak. Düzeltme: mağaza satışı satırı KDV dahil tutulduğu hâlde fiyat geçmişinde "KDV hariç" diye gösteriliyordu; artık ürünün KDV oranıyla KDV hariçe çevrilir (kâr raporundaki gibi), faturaya aktarılmış mağaza satışı ikinci kez sayılmaz. Ücret görme yetkisi olmayan ve teknisyen görmez.
- **Sık birimler:** Torba (BG), Rulo (RO), Koli (CT), Palet (PF), Çift (PR), Metreküp (MTQ), Ton (TNE), Bidon (JR), Şişe (BO). Kodların hepsi GİB'in UnitCodeList'inde (`scripts/ubl-kural-test.ts` denetler). Kayıtlı veritabanına `prisma/sql/0011_sik-birimler.sql` ekler (aynı adlı birim varsa eklemez, var olanlara dokunmaz), yeni kurulumda `prisma/seed.ts`. Birimler ekranında "e-Fatura karşılığı" seçimi (21 kodluk Türkçe liste, `lib/einvoice/unitCodes.ts`); seçilmezse belgeye Adet (C62) gider, listede olmayan eski kod kaydedilince kaybolmaz. Gelen faturada ve fatura / irsaliye görünümünde kodlar Türkçe adıyla. Wolvox'un 79 biriminin hepsi eklenmedi. **Doğrulanmadı:** Koli için CT (karton) ve Palet için PF; ikisi de GİB listesinde, Wolvox'un hangi kodu kullandığı görülmedi.
- **Birim karşılığı addan (2026-12-30, ikinci adım):** "Seçilmedi" seçeneği kalktı. e-Fatura karşılığı birim adından gelir (`guessUnitCode`: büyük / küçük ve Türkçe harf farkı, "Koli (12li)" gibi ekler, kg, mt, lt, m², m³, ad gibi kısaltmalar). Ad tanınırsa karşılık düz yazıdır, değiştirilemez; sunucu da gelen seçimi dikkate almaz. Ad tanınmazsa liste çıkar, Adet seçili gelir; elle seçilen kod ad değişince ezilmez. Kayıtlı dolu kodlara dokunulmaz; kodu boş birim ekranda ve belgede aynı kuralla görünür (`unitCodeOf`: kayıtlı kod, yoksa addan, o da yoksa C62). Veritabanı adımı yok.

## Tüm ekranlarda tablo hizası (2026-12-30)

- Ölçerek tarandı (playwright, depo dışı betik): `scripts/routes.txt`'teki 284 ekran ve 7 ek ekran, masaüstü (1366) ve telefon (390) genişliğinde, 310 tablo. Her tabloda başlığın ve altındaki hücre içeriğinin orta noktası, satır sayısı ile başlık sayısı, birleşik hücreye yayılan kutular ve form satırlarında yan yana kutuların alt kenarı ölçüldü. Kayıt olmayan 18 ekrana (satış, proje, kiralama, satın alma, gelir / gider kalemi, kredi kartı, potansiyel müşteri, arama, POS, çek türleri) deneme veritabanında uydurma kayıtla bakıldı; kiralama ve santral bu kurulumda kapalı. İndirme adresleri (Excel / PDF) tablo değil, bakılmadı. Partner ekranları kapalı modül.
- Düzelen: Birimler ve Gelir / gider kategorileri (satırın formu tek birleşik hücredeydi, başlıklar sütunların üstünde değildi; artık her alan kendi sütununda, `form="..."` ile satırın formuna bağlı, Kaydet ve Sil "İşlemler" sütununda), ürün kartında depo min / max (genişliği verilmiş kutular sütunun soluna yaslanıyordu; ortak CSS: hücredeki satır formu ortalı), yeni birim satırı (addan gelen karşılık kutu gibi, öteki kutularla aynı hizada), çek / senet takviminde telefonda haftalık toplam sütun dışına taşıyordu (en küçük genişlik 780), telefonda kart görünümünde tek başına duran onay kutusu değerin başında. Kategoriler ve Markalar ölçümde düzgündü, dokunulmadı.
