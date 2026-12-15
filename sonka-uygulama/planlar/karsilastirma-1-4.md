# Müşteri istekleri karşılaştırması: bölüm 1-4 (Cari, Banka, Kasa, Çek/Senet)

Kaynak: `planlar/musteri-istekleri.md`. Tarih: 2026-12-15. Karar kodu okunarak verildi (şema, sayfalar, server action'lar).

- **Var**: kullanıcı bugün arayüzden baştan sona yapabiliyor.
- **Yarım**: bir kısmı var; eksik olan yazıldı.
- **Yok**: yok.

## Özet

| Bölüm | Madde | Var | Yarım | Yok |
|---|---|---|---|---|
| 1. Cari hesap | 22 | 4 | 9 | 9 |
| 2. Banka | 19 | 8 | 7 | 4 |
| 3. Kasa | 6 | 3 | 1 | 2 |
| 4. Çek / senet | 17 | 13 | 3 | 1 |
| **Toplam** | **64** | **28** | **20** | **16** |

Genel notlar:
- `CashMovement`'ta işlem tarihi alanı yok, yalnız `createdAt` var. Geçmiş tarihli cari tahsilatta cari satırı seçilen tarihle, kasa hareketi bugünün tarihiyle yazılıyor.
- Para birimi yalnız `BankAccount.currency`'de var. Hareketlerde para birimi ve kur yok; `/finans/kasalar` dövizli hesapları TL'ye çevirmeden topluyor.
- `AccountMovement`'ta döviz alanları (`currency`, `fxRate`, `fxDebit`, `fxCredit`) şemada var ama hiçbir ekran ya da kod bunları doldurmuyor.
- E-posta (SMTP) dış servise bağlı değil. WhatsApp yalnız `wa.me` bağlantısı.

---

## 1. CARİ HESAP YÖNETİMİ

### 1a. Cari Kart İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 1a.1 | Müşteri ve tedarikçi kartları | Var | `Customer.isCustomer/isSupplier`; `musteriler/form.tsx` "Cari türü"; `actions/customers.ts` | — |
| 1a.2 | Adres, iletişim, yetkili tanımları | Yarım | Çoklu adres `CustomerAddress` (`musteriler/[id]` "Adresler"); `phone`, `phone2`, `email` | Yetkili kişi yok (Wolvox `CARI_YETKILI`: ad, görev, cep, e-posta); 2'den fazla telefon / e-posta yok |
| 1a.3 | Karta belge, görsel, sözleşme ekleme | Yok | `lib/upload.ts` var ama müşteride kullanılmıyor | Cari kartına dosya eki tablosu ve ekranı |
| 1a.4 | Cari karta özel vade | Yok | — | `Customer`'da vade günü yok (Wolvox `VADE_GUN`); belgelere varsayılan vade gelmiyor |
| 1a.5 | Cari karta özel iskonto | Yok | — | `Customer`'da iskonto oranı yok (Wolvox `ISKONTO_ORAN`) |
| 1a.6 | Cari karta döviz tanımı | Yok | — | `Customer`'da döviz birimi yok (Wolvox `DOVIZ_BIRIMI`) |
| 1a.7 | Personellerin ayrıca takibi | Yarım | Hakedişler (`finans/hakedisler`, `Earning`); teknisyen kasası (`Cashbox` TECHNICIAN) | Personel carisi yok: avans, maaş, borç/alacak ekstresi, personel bakiyesi |

### 1b. Cari Hesap Hareketleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 1b.1 | Borç, alacak, devir, açılış kaydı | Var | `musteriler/[id]/cari` "Açılış bakiyesi / dekont"; `actions/cari.ts addCariMovement` (ACILIS, BORC_DEKONTU, ALACAK_DEKONTU) | — |
| 1b.2 | Tahsilat, ödeme kaydı | Var | Aynı sayfa "Tahsilat / ödeme" (kasa ya da banka); belge tahsilatları kendi ekranında | Kasa hareketi seçilen tarihle değil bugünle yazılıyor |
| 1b.3 | Kayıtların makbuzunu oluşturma | Yok | Yalnız mağaza satış fişi (`app/satis-fis/[id]`) | Tahsilat / tediye makbuzu (yazdır / PDF) |
| 1b.4 | Cariler arası virman | Yarım | İki ayrı dekontla elle yapılabiliyor | Tek işlemle iki cariyi bağlayan virman fişi (Wolvox `TK_CariVirmanF`) |
| 1b.5 | Açık veya kapalı hareketleri görme | Yarım | Ekstre tüm hareketleri gösteriyor; `finans/alacaklar` açık iş emri alacakları | Borç-alacak kapama (eşleştirme) yok; ekstrede açık / kapalı süzgeci yok |
| 1b.6 | Dövizli carilerde kur farkı | Yok | Şemada `AccountMovement.fx*` alanları (kullanılmıyor) | Dövizli hareket girişi, kur farkı hesabı ve kur farkı dekontu |

### 1c. Cari Hesap Kontrolü ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 1c.1 | Güncel cari bakiye | Var | Müşteri kartı "Cari bakiye"; `musteriler/[id]/cari`; `finans/cari`; `lib/cari-core.ts customerBalance` | — |
| 1c.2 | Alacak bakiye listesi | Yarım | `finans/cari` tek liste, bakiyeye göre sıralı, (B)/(A) işaretli | Yalnız alacaklı (A) carileri süzme; Excel / PDF |
| 1c.3 | Borç bakiye listesi | Yarım | Aynı liste | Yalnız borçlu (B) carileri süzme; Excel / PDF |
| 1c.4 | Vadesi geçen borç ve alacaklar | Yarım | `finans/alacaklar` "Ödeme sözü geçmiş" (yalnız iş emri, söz tarihine göre) | Cari satırlarının `dueDate`'ine göre vadesi geçen liste; borç (tedarikçi) tarafı |
| 1c.5 | Cari yaşlandırma raporu | Yok | — | Vade dilimli (0-30/31-60/61-90/90+) rapor |
| 1c.6 | Vadesi yaklaşan borç ve alacaklar | Yarım | `finans/alacaklar` "bu hafta söz verilen"; ekstrede "ileri tarihli" toplamı | Vade tarihine göre yaklaşan listesi (alacak ve borç) |
| 1c.7 | Cari mutabakat hazırlama, gönderme | Yok | — | Mutabakat mektubu, gönderim, yanıt takibi (Wolvox `TK_OnlineMutabakatF`) |
| 1c.8 | Hareketleri Excel ve PDF'e aktarma | Yok | Cari ekstrede dışa aktarma yok (partner firmalar için ayrı `partner-ekstre` var) | Cari ekstre Excel (`lib/csv.ts sheetResponse`) ve PDF |
| 1c.9 | WhatsApp ile ekstre paylaşımı | Yarım | `finans/alacaklar` WhatsApp alacak hatırlatması (`wa.me`, tutar + IBAN); kartta WhatsApp düğmesi | Ekstre belgesi / bağlantısı paylaşımı |

## 2. BANKA YÖNETİMİ

### 2a. Banka Hesap Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 2a.1 | Birden fazla banka hesabı ve alt hesap | Yarım | `ayarlar/odeme`, `BankAccount`, `actions/settings.ts saveBank` | Alt hesap (ana hesaba bağlı hesap) yok; banka adı ayrı tanım değil (Wolvox `BANKA_ADI` → `BANKA_HESAP`) |
| 2a.2 | Kredi, kredi kartı, ek hesap, vadeli POS | Yarım | Yalnız POS cihazı (`PosDevice`: ad, banka, terminal no) | Hesap türü (vadesiz, vadeli, KMH, kredi, KK) ve limit yok; POS'ta vade günü, komisyon, taksit oranı yok (Wolvox `BANKA_POS_DETAY`) |
| 2a.3 | Dövizli hesap tanımları | Var | `BankAccount.currency` (TRY/USD/EUR/GBP), para birimi başına varsayılan | Tanım var; hareketler kursuz, toplamlarda TL'ye çevrilmiyor |
| 2a.4 | Çek tanımları | Var | `ChequeBook`; `finans/cek-senet/defterler` | — |

### 2b. Banka İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 2b.1 | Gelen-giden havale / EFT kaydı | Var | Cari tahsilat / ödeme banka seçimiyle (`addCariMovement`); belge tahsilatlarında Havale | Ayrı banka fişi ekranı, havale / EFT ayrımı, dekont no yok |
| 2b.2 | Bankalar arası virman | Var | `finans/kasalar` "Kasa transferi" (`transferCash`, bank→bank) | Farklı para birimli hesaplar arasında kur yok |
| 2b.3 | Banka-kasa transferi | Var | Aynı "Kasa transferi" (kasa↔banka) | — |
| 2b.4 | Çek defteri ve verilen çeklerin kaydı | Var | `finans/cek-senet/defterler`, yeni bordroda "Kendi çekimiz" defterden yaprak alır | — |
| 2b.5 | Banka masraf, havale/EFT komisyonu | Yarım | `finans/gelir-gider` gider kalemi bankadan ödenebilir (`saveLedgerItem`, kategori serbest metin) | Banka fişinde masraf / komisyon türü; havaleyle birlikte masraf satırı |
| 2b.6 | Faiz gelir kaydı | Yarım | `finans/gelir-gider` gelir kalemi bankaya | Ayrı "faiz geliri" türü ve raporu |
| 2b.7 | Kredi takibi | Yok | Çekte "Banka kredisine verildi" durumu var, kredi hesabı yok | Kredi kullanımı, taksit planı, ödeme (Wolvox `BANKA_KREDI_KUL`, `_DETAY`) |
| 2b.8 | POS hesaplarının takibi | Yarım | Kart tahsilatı POS'un bankasına doğrudan yazılır (`Payment.posDeviceId`) | POS blokesi / valör, komisyon kesintisi, POS bazında rapor |
| 2b.9 | Döviz alış satış | Yok | — | Kurla döviz alış / satış fişi (TL hesap ↔ döviz hesap) |

### 2c. Banka Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 2c.1 | Hesap ekstresi alma, iletme | Yarım | `finans/kasalar/banka/[id]` dönemli hareket listesi | Excel / PDF, gönderme; gerçek banka ekstresi aktarımı |
| 2c.2 | Banka bazında bakiye | Var | `finans/kasalar` "Bankalar" kartları | — |
| 2c.3 | Toplam banka varlıkları | Yarım | Merkez kasa kartında "Bankada (kart + havale)" | Dövizli hesaplar TL'ye çevrilmeden toplanıyor; para birimi bazında toplam yok |
| 2c.4 | Kredi raporu | Yok | — | Kredi modülüyle birlikte |
| 2c.5 | Banka komisyon ve masraf raporu | Yok | Gelir/Gider aylık listesi (süzgeçsiz) | Masraf / komisyon türü ve raporu |
| 2c.6 | Bankadaki çeklerin takibi | Var | `finans/cek-senet` durum (takas / kredi) + banka süzgeci, Excel | — |

## 3. KASA YÖNETİMİ

### 3a. Kasa İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 3a.1 | Resmi / gayri resmi kasa belirleme | Yok | `Cashbox` yalnız CENTER / TECHNICIAN / PARTNER, kendiliğinden açılır | Elle kasa açma ekranı; resmi işareti ve buna göre süzgeç |
| 3a.2 | Nakit tahsilat ve ödeme kaydı | Var | Cari tahsilat / ödeme (kasa seçimi); iş emri, satış, kiralama tahsilatı; gider ödemesi | Kasa hareketi tarihi seçilemiyor |
| 3a.3 | Virman işlemleri | Var | `finans/kasalar` "Kasa transferi"; teknisyen "Merkeze teslim" (`handoverCash`) | — |
| 3a.4 | Tahsilat ve ödeme makbuzu (indir) | Yok | Yalnız satış fişi (`satis-fis`) | Makbuz yazdır / PDF |
| 3a.5 | Gider, masraf, proje, dükkan, personel seçimi | Yarım | Gelir/Gider kalemi (serbest kategori); proje masrafı `ProjectItem`; hakediş personele | Kasa / banka hareketinde masraf merkezi, proje, şube, personel alanı yok (Wolvox `KASAHR` GRUBU/ARA_GRUBU/ALT_GRUBU) |
| 3a.6 | Günlük kasa ve giriş-çıkış raporu | Var | `finans/gunluk-kasa` + Excel; `finans/kasalar/[id]` dönem özeti, kasa kapatma | Günlük kasa yalnız nakit; kasa detayında Excel yok |

## 4. ÇEK SENET YÖNETİMİ

### 4a. Çek Senet Kayıtları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 4a.1 | Alınan-verilen çek senet kaydı | Var | `finans/cek-senet/yeni` (4 evrak türü), `Cheque`, `actions/cheque.ts` | — |
| 4a.2 | Otomatik numara takibi | Var | Portföy no `CS`, bordro `CSB` sayaçları; defterden sıradaki çek no | — |
| 4a.3 | Banka, şube, vade, keşide bilgileri | Var | `drawerBank`, `drawerBranch`, `drawerAccount`, `issueDate`, `dueDate`, `placeOfIssue`, `debtorName`, `guarantor` | — |
| 4a.4 | Çek senet görsel ekleme | Yok | — | Evrak kartında görsel (ön / arka yüz) |

### 4b. Çek Senet İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 4b.1 | Ciro | Var | Evrak kartı / toplu işlem "CIRO" → satıcı cari | — |
| 4b.2 | Bankaya tahsile verme | Var | "TAKAS" (takasa verildi) → "TAHSIL_BANKA" | — |
| 4b.3 | Bankaya teminata verme | Yarım | "Banka kredisine verildi" (KREDI) durumu | Ayrı teminat işareti / işlemi (Wolvox `TEMINAT_MI`, `TF_CekSenetTeminatF`) |
| 4b.4 | Bankadan veya müşteriye iade | Var | BANKADAN_IADE, MUSTERIYE_IADE, CIRO_IADE, SATICIDAN_IADE | — |
| 4b.5 | Çek senet kapatma | Var | Tahsil (kasa / banka), ödendi, kısmi ödeme kalan sıfırlanınca kapanır | — |
| 4b.6 | Bordro oluşturma | Var | Giriş bordrosu, toplu durum bordrosu; `finans/cek-senet/bordrolar` | Bordro yazdırma / PDF yok |
| 4b.7 | Cari ve banka entegrasyonu | Var | Cari: `AccountMovement` refType `Cheque`; para: `CashMovement` (CEK_TAHSIL / CEK_ODEME) | — |

### 4c. Çek Senet Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 4c.1 | Portföydeki çek ve senetler | Var | `finans/cek-senet?durum=PORTFOY`, özet kutusu, Excel | — |
| 4c.2 | Bankada tahsildekiler | Var | Durum "Bankada (takasta)" + banka süzgeci | — |
| 4c.3 | Bankada teminattakiler | Yarım | Durum "Bankada (kredi)" | Teminat ayrı izlenmiyor (4b.3 ile) |
| 4c.4 | Ciro edilen çekler | Var | Durum "Ciro edildi", ciro edilen cari görünür | — |
| 4c.5 | Vadesi yaklaşanlar | Var | Vade aralığı süzgeci; "Vadesi geçmiş" kutusu | Hazır "yaklaşan N gün" kısayolu ve uyarı yok |
| 4c.6 | Vade takvimi | Yarım | Liste vadeye göre sıralı | Takvim (ay / gün) görünümü, gün / ay toplamları |

---

## Yapılacaklar

Dış servis gerektirenler **[DIŞ]** ile işaretli; bunlar yalnız pasif bir bağlantı noktasına kadar yapılmalı (ayar alanı, sağlayıcı arayüzü, sahte yanıtla test; gerçek istek yalnız kullanıcı ayar girip açtığında). Her şema değişikliği `npm run -s db:adim -- <ad>` ile SQL adımı alır; demo verisine örnek eklenir.

1. **Cari kart genişletmesi** (1a.2, 1a.4, 1a.5, 1a.6)
   - `Customer`'a: `paymentTermDays` (Wolvox `VADE_GUN`), `discountRate` (`ISKONTO_ORAN`), `currency` (`DOVIZ_BIRIMI`), isteğe bağlı `creditLimit`.
   - Yeni `CustomerContact` (Wolvox `CARI_YETKILI`: ad, soyad, görev, cep, e-posta, SMS gönder, aktif).
   - `musteriler/form.tsx`, `musteriler/[id]/page.tsx` (Yetkililer kartı), `actions/customers.ts`.
   - Fatura / satış / teklif formları cari seçilince vade, iskonto ve dövizi karttan doldursun (`fatura`, `satis/yeni`, `teklifler`).

2. **Dosya eki altyapısı** (1a.3, 4a.4; ileride stok, servis, proje de kullanır)
   - Yeni `Attachment` (entityType, entityId, url, ad, mime, boyut, userId, createdAt); Wolvox'ta dosyalar `DOSYA.FDB`'de, belge kaydı `DOKUMAN_KAYIT` (`BLCRKODU`).
   - `lib/upload.ts saveUpload(..., "image+pdf")`; `/api/dosya` sahiplik kontrolü eklenmeli (güvenlik denetimindeki açık).
   - Ekler: müşteri kartı, çek/senet evrak kartı (ön / arka yüz).

3. **Personel carisi** (1a.7)
   - `Customer`'a `isStaff` + `userId` (User ↔ cari bağı) ya da cari türüne "Personel".
   - Hakediş ödemesi, avans ve maaş ödemesi `AccountMovement`'a yazılsın (`actions/finance.ts payEarnings` → `syncCari` benzeri refType `Earning`); `finans/cari`'de personel süzgeci.
   - Wolvox'ta personelin cari olarak nasıl tutulduğu doğrulanmadı.

4. **Makbuz** (1b.3, 3a.4)
   - `lib/pdfDocs.ts`'e tahsilat / tediye makbuzu şablonu; yeni `app/makbuz-pdf/[id]` (AccountMovement CARI_TAHSILAT / CARI_ODEME, `Payment`, kasa fişi).
   - Numara mevcut CH sayacından; ekstre, iş emri tahsilatı ve kasa hareketlerinde "Makbuz" bağlantısı.

5. **Cari virman** (1b.4)
   - `AccountMovement`'a `linkId` (iki satırı bağlar); kind `VIRMAN`.
   - `actions/cari.ts addCariVirman` (tek işlem: bir cariye borç, diğerine alacak, aynı belge no); geri alma ikisini birden siler. Wolvox `TK_CariVirmanF`.

6. **Kapama, vade ve yaşlandırma raporları** (1b.5, 1c.2-1c.6)
   - `lib/cari-aging.ts`: borç satırlarını vade sırasıyla alacaklarla eskiden yeniye kapatır (FIFO); açık kalan satırları ve gün sayısını verir (saklamaz, Wolvox'taki gibi hesaplanır).
   - Ekstrede "açık / kapalı" süzgeci; `finans/cari`'de taraf süzgeci (borçlu / alacaklı) + Excel.
   - Yeni `finans/cari/yaslandirma` (0-30 / 31-60 / 61-90 / 90+, alacak ve borç tarafı, Excel), `finans/cari/vade` (vadesi geçen ve önümüzdeki N gün).

7. **Dövizli cari ve kur farkı** (1a.6, 1b.6; 6b.9 kur farkı faturasıyla ortak)
   - `ExchangeRate` yalnız USD tutuyor: para birimi sütunu ekle (EUR, GBP), TCMB çekimi (`lib/fx.ts`) genişlet.
   - Elle cari harekette ve belgelerde döviz / kur girişi (`AccountMovement.fx*` alanları zaten var).
   - Kur farkı ekranı: carinin döviz bakiyesi × güncel kur − TL bakiye → kur farkı dekontu (kind `KUR_FARKI`) ya da faturaya yönlendirme.

8. **Ekstre dışa aktarma, paylaşım, mutabakat** (1c.7, 1c.8, 1c.9, 2c.1)
   - Cari ekstre ve banka hareketleri için Excel (`sheetResponse`) ve PDF (`pdfkit`) yolları.
   - Paylaşım: süreli, imzalı salt-okunur ekstre bağlantısı (`/ekstre/<token>`, portal desenine benzer); "WhatsApp ile paylaş" yalnız `wa.me` metni + bağlantı **[DIŞ: WhatsApp Business API pasif]**.
   - Mutabakat: belirli tarihteki bakiyeyle mutabakat mektubu PDF; yanıt sayfası (mutabıkız / değiliz + not) ve `CariReconciliation` kaydı; e-posta ile gönderim SMTP bağlanınca **[DIŞ: e-posta pasif]**.

9. **Banka hesap türleri, kredi ve POS** (2a.1, 2a.2, 2b.7, 2b.8, 2c.4; bölüm 5 ile ortak)
   - `BankAccount`'a `kind` (VADESIZ, VADELI, KMH, KREDI, KREDI_KARTI, POS), `parentId` (alt hesap), `creditLimit`, `openedAt`, `closedAt` (Wolvox `BANKA_HESAP`: `HESAP_TURU`, `VADELI`, `KREDI_LIMITI`, `ROTATIF_KRLIMITI`).
   - Kredi: yeni `BankLoan` + `BankLoanInstallment` (Wolvox `BANKA_KREDI_KUL`, `_DETAY`: anapara, faiz, BSMV, KKDF, dosya masrafı, taksit, vade, ödenen). Kullanımda vadesiz hesaba giriş; taksit ödemesi faiz / masraf ayrımıyla. Sayfalar `finans/krediler`, kredi raporu.
   - POS: `PosDevice`'a `commissionRate`, `valorDays`; taksit oranları için `PosRate` (Wolvox `BANKA_POS_DETAY`, `BANKA_POS_DETAY_VADE`). Kart tahsilatı önce POS ara hesabına (bloke), valör günü bankaya; komisyon gider satırı. POS raporu.
   - Kredi kartı tanımları ve ekstreleri bölüm 5'te.

10. **Banka fişi: havale, masraf, komisyon, faiz** (2b.1, 2b.5, 2b.6, 2c.5)
    - `CashMovement`'a `date` (işlem tarihi; `createdAt` kayıt anı kalır), `docNo`, `category`. Tüm raporlar `date`'e geçmeli.
    - `finans/kasalar/banka/[id]`'ye "Banka fişi" formu: gelen / giden havale-EFT (cari seçilirse cariye de yazar), banka masrafı, komisyon, faiz geliri; havaleyle birlikte masraf satırı.
    - Komisyon ve masraf raporu (banka, ay, tür).
    - Banka hareketi aktarımı: Excel / CSV ekstre içe aktarma ekranı; doğrudan banka bağlantısı yalnız ayar alanı olarak **[DIŞ: banka API / açık bankacılık pasif]** (Wolvox `BANKA_HESAP.API_*`).

11. **Döviz alış-satış ve dövizli bakiye** (2a.3, 2b.2, 2b.9, 2c.3)
    - `CashMovement`'a `currency`, `fxRate`, `fxAmount`.
    - `transferCash`: farklı para birimli hesaplar arasında kaynak tutar, hedef tutar ve kur; döviz alış / satış fişi.
    - `finans/kasalar` toplamları para birimi bazında + TL karşılığı (`ExchangeRate`).

12. **Kasa tanımları** (3a.1)
    - `Ayarlar > Kasalar` ekranı: birden fazla merkez kasa, şubeye bağ (`branchId`), aktif / pasif.
    - `Cashbox.isOfficial` (resmi / gayri resmi); kasa listesi, günlük kasa ve raporlarda süzgeç. Wolvox `KASA`'da resmi alanı görülmedi (Sonka eklentisi; `OZEL_KODU` ile karşılanabilir, doğrulanmadı).

13. **Masraf merkezi, proje, şube, personel seçimi** (3a.5; 12a.3 ile ortak)
    - Yeni `CostCenter` tablosu; `CashMovement` ve `LedgerItem`'a `costCenterId`, `projectId`, `branchId`, `staffUserId` (Wolvox `KASAHR` GRUBU / ARA_GRUBU / ALT_GRUBU karşılığı).
    - Cari ödeme, banka / kasa fişi, gelir-gider formlarında seçim; raporlarda süzgeç.

14. **Çek / senet tamamlama** (4a.4, 4b.3, 4b.6, 4c.3, 4c.5, 4c.6)
    - Teminat: `Cheque.isCollateral` (Wolvox `TEMINAT_MI`) + "Teminata ver" / "Teminattan iade" işlemi (`lib/cheque.ts ACTIONS`), teminattakiler süzgeci.
    - Görsel ek (madde 2).
    - `finans/cek-senet/takvim`: ay görünümü, gün başına alınacak / ödenecek toplam.
    - "Önümüzdeki 7 / 30 gün" hızlı süzgeci ve Operasyon Merkezi'nde kart.
    - Bordro ve evrak PDF / yazdırma.

Dış servis gerektirenlerin özeti: WhatsApp (madde 8), e-posta (madde 8, mutabakat), banka hareket aktarımı (madde 10), POS sağlayıcı raporları (madde 9, isteğe bağlı), SMS ile ekstre bağlantısı mevcut SMS katmanından (`lib/sms/`) gönderilebilir.
