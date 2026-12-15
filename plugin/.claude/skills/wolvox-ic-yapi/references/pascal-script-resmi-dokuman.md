# AKINSOFT Pascal Script — resmî dokümandan öğrenilenler (V15.01, 17.09.2024)

Kaynak: `PascalScriptEgitimDokümanıv15_01.pdf` (AKINSOFT resmî "SCRİPT KULLANIM DOKUMANI").
Bu belge, doküman içindeki **Wolvox'a özel** kısımları (paket ekleme/ayarlar, Script Tasarım
ekranı, özel kodlama kuralları, AsGenel API'si, SDK) özetler. Genel Pascal dil anlatımı
(türler, döngüler, if/case) atlandı — standart Object Pascal.

**İmza-kesin metod kataloğu:** AsGenel (`TAsGenelCmp`) metodlarının/değişkenlerinin tam-imza
listesi için kardeş belge `references/pascal-script-resmi-metod-referansi.md` (~232 metod, 12 kategori).
Bu dosya anlatı/akış, o dosya imza referansı.

Motor: RemObjects **Pascal Script** (Object Pascal'ın çoğu; begin/end, if/for/while/case/repeat,
uses, exit/continue/break; DLL çağrısı; class/interface import; byte-code). Sürüm geçmişi:
V12 paket sistemi, V13 Global Script, V14 yüklemede script çalıştırma, V15 doküman yenilendi.

---

## 1. Paket ekleme ve ayarları (Tanımlar → Script Paket İşlemleri)

**Paket Detayları**
- **Paket Adı:** işe göre nitelik.
- **Paket Kodu:** otomatik GUID, değiştirilemez. Local/online güncellemede **eski paketin
  yerini bu GUID ile alır** (üreteçlerimiz yeni paket üretirken GUID'i yeniliyor ki ezmesin).
- **Güncelleme URL:** online dağıtım/güncelleme. `?guid=%g&version=%v` → sunucu Base64 paket döner.
- **Paket Sürümü:** sürüm no artırarak online otomatik güncelleme.
- **Yüklemede Çalışacak Script:** paket yüklenirken çalışacak (global) script — kurulum anında
  dosya indirme / bilgi gönderme vb.
- **Koruma Türü** (yalnızca "Paketi Dışarı Aktar" anında):
  - *Korumasız* — herkes yükler.
  - *Lisans Korumalı* — sadece girilen lisansa ait müşteri yükler.
  - *Şifre Korumalı* — içeri aktarırken şifre sorar.
  - **Düzenleme Şifresi:** lisans/şifre korumalı pakette, müşteride kod düzenlemek için giriş şifresi.
  - (Koruma mekaniği tersine çözüldü → `references/native-hook-efatura-ve-koruma.md` §4.)

**Parametreler** — yazılımcı tanımlar, kullanıcı değer girer, kodda okunur. **Şirket bazında**
farklı değer verilebilir (A şirketi 25, B şirketi 35).
- Oku: `GetParamsValue(AParamsName: string; ADefValue: Variant)` →
  `GetParamsValue('CARPAN_DEGERI', 18)` (yoksa default döner).
- Bu, alan adlarını koda sabitlemeden kuruluma özel çalıştırmanın resmî yolu (Aselsan deseni).

**Database (Veritabanı) İşlemleri** — paket yüklenirken tablo/alan/procedure açma/güncelleme.
Çoklu satır güncelleme (satır satır çalıştır), Firebird + MsSql ayrı SQL (müşterinin DB türü
bilinmez). **NOT: DB-yapısı-değişmez hedefimiz için bunu Özel Alan sistemiyle yapmayı tercih et.**

**Aktif Şirketler:** paket hangi şirkette çalışır (hiçbiri seçili değilse hepsinde).

**Script Buton İşlemleri:** Ekle (aktif forma yeni script), Global Script (forma bağımsız,
başlangıçta/yüklemede çalışır), Aktif/Pasif, Sil, Tasarla, İçeri/Dışarı Aktar (tek tek script).

**Global Script Özel İşlemleri:** sağ tık → test çalıştır / uygulama açılışında otomatik /
paket yüklemede çalıştır (yalnız global scriptlerde).

---

## 2. Script Tasarım Ekranı

**Event Kodlama** — form bileşenlerinin olaylarına **Hook** atar.
- **İşlem Öncesi (Before) / Sonrası (After):** statik (native) kodun öncesine/sonrasına akış
  ekler. Sıra: *Önce → orijinal statik kod → Sonra*. **Öncede statik iş akışını DURDURABİLİRSİN**
  (örn. `Abort`). → Bu, native dataset kancasının (BeforePost) resmî dayanağı;
  bkz `references/native-hook-efatura-ve-koruma.md` §1.
- **KURAL:** İşlem öncesi/sonrası kodda `begin` satırını **sen yazarsın**, `end;` **otomatik**
  eklenir. (Bizim "AFTER-format" kuralımızın resmî kaynağı — AFTER'a kendi dış `end;`'ini koyma.)

**Genel Script** — top-level method havuzu; algoritmik olarak en üstte, event methodları en altta.
"Herkes kendi üstündeki methodu çağırabilir." Event'e yönlendirilen methodlar **Genel Script'te**
tanımlanır.

- **Class List:** scriptte kullanılabilir class'lar; çift tık → field/property/method + miras.
- **Text Store:** sabit veri havuzu (uzun SQL vb.). Oku: `GetTexStoreValue('CARI_BAKIYE_SQL')`.
- **Full Script:** tüm kodun önizlemesi (salt-okunur; "Hazırla" sonrası dolar).
- **Hazırla/Kaydet:** Hazırla = derleme/doğrulama; önce Hazırla, sonra Kaydet.

**Tasarım** — kendi formunu tasarla (Delphi IDE gibi: Component List, Properties/Events).
- Form event kodları **Genel Script'e** yazılır; component adını sonradan değiştirmek event'i bozar.
- **Değişken Atama Kodu / {$CompFinder}:** Pascal Script'te `Form1.Button1` yazılamaz. Eski yol
  `TButton(Form1.FindComponent('Button1'))`. Yeni yol direktif:
  `{$CompFinder,TEST,Button1,TButton}` → genel script'in `var` bloğunda tanımla, her yerden
  `Button1` diye eriş. (Form/nesne adı değişirse bozulur.)
- Formu oluştur: `AsFormCreate('TEST')`.

---

## 3. Özel kodlama kuralları (ÖZEL KODLAMA BİLGİLERİ)

- **Self:** bir form scriptinde o formun method/property/field'ına `self.` ile eriş (nesneler
  otomatik register olduğu için nesnelere `self` gerekmez).
- **AsGenel:** ortak yardımcı class `TasGenelCmp`; hazır `AsGenel1` değişkeni kullanılır.
- **SetEventMethod(Nesne, 'OnClick', 'MethodAdi')** — event yönlendirme; hedef method **Genel
  Script'te** olmalı. (DİKKAT: native dataset olaylarına script'ten `SetEventMethod` werp'i
  çökertiyor — dataset için Event Kodlama'daki Before/After native kancayı kullan. Buton gibi
  UI olayları için SetEventMethod uygundur.)
- **ExecEvent(Nesne, 'OnClick', [_Pobject(self)])** — register olmayan event/method'u çalıştır
  (obje parametreleri `_Pobject()` ile).
- **ExecEvent1(Nesne, 'Func', [15.5, 20.2], tkFloat)** — dönüş değerli çalıştırma. Dönüş türleri:
  `TTypeKind = (tkUnknown, tkInteger, tkChar, tkEnumeration, tkFloat, tkString, tkSet, tkClass,
  tkMethod, tkWChar, tkLString, tkWString, tkVariant, tkArray, tkRecord, tkInterface, tkInt64,
  tkDynArray, tkUString, tkClassRef, tkPointer, tkProcedure)`.
- **Dil çevirici `_('Adı Soyadı')`** — kullanıcının dilindeki karşılığı döner.
- **SendScriptMessage('TK_CariF','TEST',0,nil)** — scriptler arası haberleşme (form/class adı,
  metin, sayı, obje/nil). Okuma: Tasarım → bileşenler → Script eventları → **OnMessage**.
- **GlobalStore...** — program kapanana kadar global veri: `GlobalStoreExists/GetValue/GetObject/
  Delete/Add/Clear`.

---

## 4. AsGenel değişkenleri (oturum/bağlam — scriptten okunabilir)

Önemliler: `DBPath`, `Master_DB`, `ServerDate`, `DatabaseType`, `DBUserName`, `DBPassword`,
`DBServer`, `DBInstance`, `DBCharSet`, `DBCollate`, `DBIsUnicode`, `Server_IP`, `Server_Port`,
`Server_UserList`, `Server_ExeSurum`, `LisansliModuller`, `ProgLisans`, `ProgramTuru`,
`ProgramSurum`, `LoginUserName`, `PersonelAdi/Soyadi/Dahili/BlKodu`, `Yetkili`, `YetkiliDuzeyi`,
`AsAdminUser`, `TouchScreen`, `MainActionList`, `MesajTipi`, `Handle`, `OzelAlanQuery`.
(DBUserName/DBPassword'a scriptten erişilebildiğine dikkat — hassas; dışarı sızdırma.)

---

## 5. AsGenel metodları (API kataloğu — ~55 method)

**HTTP / web (REST'e temel):**
- `HTTPPostData(AUrl, ABody, ASSL, ATimeOut=60000): String`
- `HTTPGetData(AUrl, ASSL, ATimeOut=60000): String`
- `PostDataToServer(ServerAdres, StrArray: array of String, SSL=False): String`
- `UrlEncode/UrlDecode`, `HttpEncode/HttpDecode`, `GetLocalIP`

**JSON:** `JsonValue(ad, deger)` (üretir), `ParseSimpleJson(...)`

**Base64/Stream/Zip:** `StreamToBase64`, `Base64ToDecodeStream`, `Base64ToDecodeFile`,
`BytesToString`, `ZipFiles`, `ZipFileExtr`

**DataSet/XML:** `DataSetClone(...)`, `AssignDsRecord(Src, Dst, ['BLKODU'])`,
`DataSetToXml(DS, List, DBType)`, `CreateXMLToDataSet`, `JvMemorySaveToFile/LoadFromFile`,
`AssignObject`, `StringsVeriAktar`

**SQL yardımcıları:** `SqlSartEkle(SList, 'şart')`, `SQLInOlustur('ali,veli', ',')` → `'ali','veli'`

**Özel Alan / generator / sürüm:**
- `OzelAlanTanimCreate(Connection, DataSet, 'FATURAHR', Grid)` — Özel Alan sisteminde tanımlı
  alanları oluşturur (TAsOzelAlan kullanılmıyorsa). DB-yapısı-değişmez özelleştirmenin temeli.
- `GeneratorSetValueStr(...)`, `GetWolvoxVersion: Integer`, `EDevletEntegratorStr(idx)` (e-devlet
  entegratör adı), `GetAssociation(dosya)`

**UI yardımcıları:** `AddMenuItem`, `FormShortCut`, `ComboDropDown`, `SetToolBarWidth`,
`ImageListCopy`, `PopupMenuToPopupComponent`, `BalloonHint`, `FFormSiralamaSQLAktar`

**Matematik/metin:** `ExecuteMathScript`, `SplitString`, `StringEmpty`

---

## 6. SDK — Wolvox'un yerleşik HTTP+XML API'si (Kontrol Paneli üzerinden) ⭐

Bu, **pipeline adım 3'ün (REST API) cevabı.** SDK metodları `TIdHTTP` ile **Kontrol Paneli'ne**
bağlanıp XML göndererek kayıt oluşturur/iptal eder/sorgular. DB'ye elle yazmadan, native iş
mantığından geçerek kayıt yaratmanın resmî yolu.

**Akış:**
1. `SDK_Login(IdHTTP): string` → Kontrol Paneli'ne bağlan, dönen **TrsfPass** (transfer şifresi) al.
2. Kayıt metodları (hepsi `(IdHttp, ATrsfPass, AXML, AAktifSirketKodu, AAktifCalismaYili): string`):
   - `SDK_FaturaKaydet` / `SDK_FaturaIptal`
   - `SDK_SiparisKaydet`
   - `SDK_IrsaliyeKaydet` / `SDK_IrsaliyeIptal`
   - `SDK_StokKaydet`
   - `SDK_CariKaydet`
   - `SDK_CariHrKaydet` / `SDK_CariHrkIptal`
   - `SDK_TeklifKaydet`
3. Sorgu: `SDK_CariBakiyeleri(IdHttp, ATrsfPass, ASirketKodu, ACalismaYili, AEkSart, AField)` →
   `... ,'AND CARI.CARIKODU=''002''', SonucXML)`
4. `SDK_Logout(IdHttp, ATrsfPass)`.

Örnek: `SDK_FaturaKaydet(IdHTTP, TrsfPass, SList.Text, AnaF.AsWSG.AktifSirketKodu, AnaF.AsWSG.AktifCalismaYili)`

Alt URL üreticiler (ham HTTP için): `_SDK_GetLoginUrl`, `_SDK_GetLogoutUrl`, `_SDK_GetFaturaUrl`,
`_SDK_GetSiparisUrl`, `_SDK_GetIrsaliyeUrl`, `_SDK_CariUrl`, `_SDK_CariHrUrl`, `_SDK_TeklifUrl`,
`_SDK_StokUrl`, `_SDK_CariBakiyeUrl` (+ iptal varyantları), `_SDK_HttpMessage`.

> **Pipeline değeri:** HTTP metodları + SDK ile bir script paketi, hem dış REST servisleriyle
> konuşabilir (HTTPPostData/GetData) hem de Wolvox'un kendi içine native kayıt
> atabilir (SDK_*Kaydet). "REST ile bir şeyler yapabilir miyiz" sorusunun cevabı: **evet, iki
> yönlü** — ve `CommonDataDizini` gibi yardımcılarla dosya/dizin erişimi de var.

---

## 7. Bizim kurallarımıza etkisi (özet)
- **begin yaz / end; otomatik** → AFTER-format kuralımız resmî; teyit edildi.
- **Before/After native kanca** dataset olaylarında doğru yol; `SetEventMethod` dataset'te çökertir.
- **GetParamsValue + Özel Alan + OzelAlanTanimCreate** → DB-yapısı-değişmez, güncellemeye dayanıklı.
- **{$CompFinder,...}** → component'e erişimin yeni/temiz yolu (FindComponent yerine).
- **SDK_* + HTTP** → REST entegrasyonu ve native kayıt üretimi mümkün (adım 3).

Bkz [[native-hook-efatura-ve-koruma.md]], `references/ekran-ozellestirme.md`, `references/asspack-uretme.md`.

---

## 8. Aktif Form Script Tasarımı — menü yolu + canlı örnek desenler

**Kaynak:** AKINSOFT Bilgi Bankası makale A1716 (bilgibankasi.akinsoft.net/.../1716-...) +
`cozulmus-paketler/indirilen-ornekler/` altında çözülmüş 3 gerçek Akınsoft/vendor paketi.

**Canlı (aktif form) script ekleme — kesin menü yolu:**
- Müdahale edilecek pencereyi aç → **Yetkili → Tanımlar → Aktif Form Script Tasarımı**.
  (Bu, §1'deki "Script Paket İşlemleri"nden AYRI: paket yöneticisi değil, açık formun canlı
  script tasarımcısı.) Mevcut: Wolvox ERP, Genel Muhasebe, İnsan Kaynakları.
- Sol: bileşen ağacı (tip bazlı). **Görsel Seçim** → formda bileşene sağ tık → "Bileşeni Seç".
  Bileşene sağ tık → **"Bileşen Adını Kopyala"** (ad panoya) / **"Nesne Resmi"**.
- Bileşen olayına tık → **Event Script** sekmesi → **İşlem Öncesi (Before)** / **İşlem Sonrası
  (After)**. **Genel Script** = ortak değişken + procedure/function. **Full Script** + **Scripti
  Hazırla (Ctrl+F9)** = derleme/hata kontrolü. Otomatik tamamlama: **Shift+Space**.
- **Dışarı Aktar** = XML kaydet; **İçeri Aktar** = XML yükle (**mevcut scriptleri SİLER → önce
  yedek al**); **Sıfırla** = formdaki tüm scriptleri sil.

**Canlı örneklerden doğrulanan/yeni desenler (çözülmüş paketler, KORUMA=0):**
- **Olay gövdesinde kendi `var` bloğu OLABİLİR:** gerçek paketler `var bQuery: TAsAdQuery; begin
  ... end` yazıyor. Yani olay scriptinde yerel değişken için GENELSCRIPT'e taşımak ZORUNLU değil
  (ama paylaşılan değişken/procedure yine Genel Script'te). `end;` yine otomatik eklenir.
- **Buton ekleme (native görünümlü, resmî desen):**
  ```pascal
  var bBtn: TsSpeedButton;
  begin
    bBtn := TsSpeedButton.Create(Self);
    bBtn.Parent := Panel4;              // formun kendi panel'ine
    bBtn.Images := SpeedBtnISL.Images;  // formun ikon kaynağı; ImageIndex ile seç
    bBtn.ImageIndex := 42; bBtn.Align := alBottom; bBtn.Cursor := crHandPoint;
    SetEventMethod(bBtn, 'OnClick', 'BtnFormClick');  // UI olayı → SetEventMethod UYGUN
  ```
- **Tipli sorgu + SQL:** `TAsAdQuery(QueryCreate(Wolvox_DB, Format('... WHERE BLMASKODU=%d ...',
  [Fatura_Ds.FieldByName('BLCRKODU').AsLargeInt])))`; temizlik `Finally FreeAndNil(bQuery); End;`.
- **OnChange-bastırma (alanı olayı tetiklemeden doldur):**
  ```pascal
  old := Ds.FieldByName('SEVK_BLKODU').OnChange;
  Ds.FieldByName('SEVK_BLKODU').OnChange := Nil;
  Ds.FieldByName('SEVK_BLKODU').AsLargeInt := yeni;   // native OnChange tetiklenmez
  Ds.FieldByName('SEVK_BLKODU').OnChange := old;
  ```
- **Sürüm-güvenli alan erişimi:** `if Ds.FindField('EFATURA_POSTA_KUTUSU') <> nil then ...`
  (alan her sürümde olmayabilir → FindField ile kontrol et).
- Not: Makalede kod örneği/olay adı/API YOK; bu desenler **çözülmüş paketlerden** çıkarıldı.
