---
name: asspack-koruma-cozuldu
description: ".asspack dışa aktarma ŞİFRE/LİSANS koruması ÇÖZÜLDÜ — şifre XML'de düz metin, gövde anahtarı = şifre; her korumalı paket açılır"
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-17T10:46:14.620Z
---

**ÇÖZÜLDÜ (2026-11-12): KORUMA=0 ve KORUMA=2 (sadece şifre). KORUMA=1 (şifre+LİSANS) FARKLI — bkz aşağıdaki GÜNCELLEME.**
Wolvox'un `.asspack` dışa aktarmasındaki "sadece şifre" koruması tersine çevrildi. KORUMA=2 paketleri (şifre pakette düz metin) ve korumasızlar offline çözülür.

## ⚠️ GÜNCELLEME 2026-11-16 — KORUMA=1 LİSANSA KİLİTLİ (offline çözülemiyor)
İsmail Baran'ın gerçek paketleri (müşterinin SIRKET.FDB'sinden: "FaturaUrunSonAlis", "Fatura") **KORUMA=1**.
Bunlarda `KORUMA_KODU` düz-metin şifre DEĞİL — base64-benzeri (`<KORUMA_KODU>`) ve gövde anahtarı o değil.
werp.exe RE ile (`AScrQueryU.TScrQuery.GetData`) çözme dalları:
- KORUMA=0 → anahtar = sabit GUID.
- KORUMA=2 → anahtar = KORUMA_KODU'dan türetilir.
- **KORUMA=1 → anahtar = `_DAT_026d2cb4` adlı RUNTIME global string** = login'de (`AnaFormU.AsWSGLoginComplete`)
  `[App_obj + 0x590]`'dan kopyalanır; o da lisans doğrulamasından gelir. Yani anahtar DB'de/KORUMA_KODU'nda/sabit DEĞİL.
Lisans deposu: şifreli `KontrolPanell\sysas.ask` (`AsAppInfo.TAppWOK.LisansCheck` okur) + `Utils\ascmpid.ask` (donanım kimliği).
sysas.ask tek-bayt şifre değil (keystream/özel mad) — tam kırma derin+belirsiz, üstelik HER MAKİNEYE özel.
**Sonuç:** KORUMA=1 paketini açmak için o makinenin lisans anahtarı lazım → iki yol:
(1) çalışan werp belleğinden `0x026D2CB4` anahtarını okumak (tek değer), (2) sunucunun sysas.ask+ascmpid.ask dosyaları + .ask kırma.
Test düzeneği hazır: `scratchpad/test_key.py` (aday anahtarı + türevlerini blob1.out'a dener). Bkz [[ozellestirme-pipeline]].

## ⚠️ GÜNCELLEME 2 (2026-11-16) — KRİTİK AYRIM: .asspack DOSYASI vs DB BLOB
Kullanıcının Wolvox'tan dışa aktardığı gerçek bir **KORUMA=1 .asspack dosyası** (Desktop/lisanssifre.asspack)
incelendi → KORUMA=1 **dosya** gövdesi OFFLINE çözülüyor:
- **KORUMA_KODU = DÜZ METİN şifre** (bu pakette `abc`), gövde Blowfish anahtarı = KORUMA_KODU. 'abc' ile açıldı → TPF0 1970 B. ✅
- **DUZENLEME_KODU = ayrı "düzenleme şifresi"** (bu pakette `aaa`; gövdede `RegulationCode=aaa`). Gövde anahtarı DEĞİL.
- Envelope **LISANS** = dışa aktaran MAKİNENİN gerçek lisans no'su, OTOMATİK dolar (`<LISANS_NO>`); kullanıcının el yazdığı değer değil.
  İçe-aktarma kapısı budur → başka makinede lisans uyuşmazsa import reddedilir (gövde çözme HİÇ çalışmaz).
**AMA ismail Baran'ın paketleri .asspack dosyası DEĞİL — müşterinin SIRKET.FDB `SCRIPT.PAKET_DATA` BLOB'u.**
blob1.out (7648 B ciphertext, temiz) KORUMA_KODU/b64/md5/madsifrecoz/lisans no/GUID — HİÇBİR türevle açılmadı.
→ **DB'de saklanan KORUMA=1 gövdesi = runtime lisans anahtarı (_DAT_026d2cb4), .asspack dosyası gövdesi = KORUMA_KODU şifresi. İKİSİ FARKLI ŞİFRELEME.**
Yani: **korumalı .asspack DOSYASI elimize geçerse offline açarız** (KORUMA_KODU düz metinse). Sadece-DB paketler hâlâ canlı lisans anahtarı ister.
Müşterinin SCRIPT tablosu ESKİ şema (DUZENLEME_KODU/SCRIPT_VERSION/SIFRESIZ kolonları YOK; kullanıcının yeni Wolvox'unda var, SCRIPT_VERSION=24).
Olası yol: müşteri Wolvox'unda ismail paketini "Dışa Aktar" edip .asspack almak (export DB blob'u canlı anahtarla çözüp KORUMA_KODU ile yeniden şifreler) → ama korumalı paketi export düzenleme şifresi isteyebilir (ismail koydu, bilmiyoruz).

Koruma kolonları (`<Original>` XML satırında):
- `KORUMA`: 0 = koruma yok, 2 = sadece şifre, 1 = şifre + lisans.
- `KORUMA_KODU`: **şifrenin KENDİSİ, DÜZ METİN** (örnekte `ababab`). Gizli/hash değil.
- `LISANS` (payload): lisans no base64 (örn. `<B64_LISANS>` = "<LISANS_NO>"), `PCUSER`: Windows kullanıcı adı base64 ("Akin").

Kritik mekanizma — koruma AÇIKKEN PAKET_DATA gövdesi sabit GUID yerine ŞİFREYLE kodlanır:
- Gövde Blowfish anahtarı = `GUID` DEĞİL → **`KORUMA_KODU` (şifre, cp1254)**.
- İç önek `{GUID}|...` DEĞİL → **`<şifre>|...`**.
- Gerisi aynı: `hex → ascii-b64 → base64 → Blowfish(key) → zlib → "<key>|" → zlib → TPF0`.
- Dış sarmal (TABLO/LISANS/PCUSER + outer base64×2) HÂLÂ GUID ile — değişmez. Şifre sadece gövdeyi etkiler.
- Not: şifre aynıysa lisans ekleyip çıkarmak gövdeyi DEĞİŞTİRMEZ (sifreli ve sifrelilisans gövde md5 aynı).

Araç güncellendi (`WolvoxGridEditor/wolvox_paket.py`, plugin kopyası senkron):
- `paket_data_decode(hex, koruma_kodu=None)` ve `paket_data_encode(tpf0, koruma_kodu=None)` artık anahtar alır; `madsifrele/coz(data, key=GUID)`.
- `decode_asspack_full(path)`: korumalı/korumasız fark etmez, KORUMA_KODU'yu XML'den otomatik okuyup gövdeyi çözer; fields/xml/koruma/scripts döner.
- `tpf0_extract_scripts`: script değerini HEM vaString `0x06` (kısa, 1-bayt len) HEM vaLString `0x0C` (uzun, 4-bayt len) tipinden çıkarır; tip baytı ad'a bitişik olmalı.
- CLI: `python WolvoxGridEditor/wolvox_paket.py <paket.asspack>` → her şeyi döker (PAKET_ADI, KORUMA, KORUMA_KODU=şifre, FORM, EventName, Before/After/GENELSCRIPT).

## ⚠️ GÜNCELLEME 3 (2026-11-17) — App+0x590 türetimi DONANIMA bağlı (doğrulandı)
Kullanıcı sordu: "FDB'yi aldığım makinedeki sysas.ask mi olmak zorunda / lisans numarası yeter mi?" → werp.exe decompile:
- `AsWSGLoginComplete` (VA 0x02596A5C) TEMİZ çözüldü: `_DAT_026d2cb4 = *(App_obj(_DAT_027ac774) + 0x590)` kesin. Script anahtarı = App+0x590.
- **"WSG" = internet lisans sunucusu DEĞİL**; yerel Wolvox sunucu/login akışı (`D_WSGSirketU.Sirket_DBAfterConnect`, `K_WSGSirketSec`=şirket seç, `K_WSGPassWord`=parola, `AsWSGSocketMessage`=socket). Yani App+0x590 login'de YERELde set ediliyor (online token değil).
- Donanım parmak-izi fonksiyonları VAR ve lisans unit'iyle aynı yerde: `AsAppInfo.GetDiskSerialNumber`, `HelperAs.TUtils.MakineKodu`/`GetAllMacAddresses`/`GetDiskSerialNumber`, `AsGenelU.GetWindowsSerialNumber`, Win32 `GetVolumeInformation`/`GetComputerName`. ascmpid.ask (donanım kimliği) + bunlar → anahtar MAKİNEYE bağlı (önceki "HER MAKİNEYE özel" bulgusuyla tutarlı).
- Çıplak lisans no (<LISANS_NO>) anahtar DEĞİL (daha önce denendi, tutmadı) — türetilmiş değer.
- **Statik call-grafiği işe yaramadı:** werp 68MB; cache'li Ghidra projesi -noanalysis (force-decompile register-conv. fonksiyonlarda bozuk gövde verir); REA open_binary büyük exe'de oturumu tutamıyor; E8 doğrudan-call taraması 0 çıktı çünkü bu Delphi metotları vtable/event-dispatch ile DOLAYLI çağrılıyor (696K E8 var ama hedeflere 0). Tam türetim zinciri için ya 68MB tam analiz (saatler) ya canlı okuma gerekir.
- **PRATİK CEVAP:** Anahtar makineye bağlı → sadece .ask dosyasını kendi makinene kopyalayıp offline üretmek güvenilir DEĞİL. İsmail'in paketini açmak için müşterinin lisansının AKTİF olduğu bir ortamda (sunucu ya da ona bağlı aktif client; illa FDB'yi aldığın makine değil ama o lisansın geçerli olduğu makine) çalışan werp belleğinden `0x026D2CB4` değerini bir kez okumak EN KESİN yol.

## ✅✅ GÜNCELLEME 5 (2026-11-17) — KORUMA=1 DB BLOB OFFLINE ÇÖZÜLDÜ! (ismail paketleri açıldı)
Önceki "KORUMA=1 offline açılamaz, runtime anahtar gerek" sonucu **YANLIŞTI** — eksik olan iki katman vardı.
**DB'de saklanan paket (SCRIPT.PAKET_DATA) tam çözme zinciri (RE: `AScrQueryU.TScrQuery.GetData` 0x0172D934):**
```
PAKET_DATA (isql 'a2:N' sonrası base64)  →  base64-decode ×2  →  d0 (8'in katı, Blowfish ciphertext)
d0  →  Blowfish-decrypt(key = "{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}")   [DIŞ katman, TÜM paketlere, GUID ANSI+süslü]
     →  sonucu base64-decode
     →  Blowfish-decrypt(key = <KORUMA'ya göre>)                           [İÇ katman]
            KORUMA=0 → key = "{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"
            KORUMA=2 → key = KORUMA_KODU'nun GUID{AE4BA909} ile çözülmüş hâli
            KORUMA=1 → key = **ÇIPLAK LİSANS NUMARASI** (App+0x590 = lisans no, ör. "<LISANS_NO>")
     →  zlib-decompress  →  TPF0 (TScrDataStorage) ya da "<key>|"+zlib(TPF0)
```
**KRİTİK:** KORUMA=1 iç anahtarı = müşterinin ÇIPLAK LİSANS NUMARASI (bizde vardı!). Eksik olan şey anahtar
değil, **dış {64CEF671} GUID katmanı + aradaki base64**'tü. Blowfish = `wolvox_paket.bf_decrypt` (anahtar=GUID
ANSI süslü, mc_P/mc_S). Çalışan araç: `scratchpad/final_all.py` (+ brute_decode.py keşfetti).
ismail'in 2 paketi açıldı: **FaturaUrunSonAlis** (form TK_FaturaSonFiyatF, son-fiyat/Ctrl+A ekranı + AsFormCreate
'GECMISYILF' geçmiş yıl formu, grid .agr yükleme), **Fatura** (TK_CariHrkF+TK_FaturaF: fatura-aç butonu ISLEM_TURU=101,
OZEL_KODU/Virman, BeforePost). `.pas` çıktıları kullanıcıya verildi.
**sysas.ask da offline çözüldü** (gerek kalmadı ama): cipher = `TJvVigenereCipher` (JVCL), 18-baytlık sabit anahtar
`412d5a34353638323232313435353434 2b1a`; içinde LISANSNO, LKEY=<LKEY>, LS_GUID, YETKILI, TICARIUNVAN.
→ **Artık HER müşterinin KORUMA=1 paketleri, SIRKET.FDB + lisans numarası ile offline açılır. Runtime/AnyDesk GEREKMEZ.**
(Gizli: lisans no/LKEY/müşteri adı repoya KONMAZ — PRIVATE repo. Araçlar secret'sız commit'lenebilir.)

## ⚠️ GÜNCELLEME 4 (2026-11-17) — OFFLINE KIRMA: dosyalar alindi, RE ilerledi (bitmedi)
Kullanici AnyDesk ile musteri dosyalarini aldi, ARTIK TEKRAR BAGLANAMIYOR → offline cozmek zorundayiz.
**Elde (masaustu + scratchpad kopya):** `sysas.ask` (463 B), `ascmpid.ask` (34 B = `<ASCMPID>`
= 24 B b64), musteri `werp.map` (28.7 MB), `SIRKET.FDB` (385 MB, ismail'in 2 KORUMA=1 blob'u), WOLVOX.FDB (BASKASININ, yoksay).
**Musteri FARKLI werp surumu:** map adresleri bizimkinden farkli (AsWSGLoginComplete musteri 0x0218D09C vs biz 0x02195A5C;
LisansCheck 0x0056D934 vs 0x008C88E4). Canli-dump adresi (0x026D2CB4) musteride gecersiz olurdu — zaten dump yapilamadi.
**KRITIK ADRES DUZELTMESI:** 0x008Cxxxx bolgesinde VA = map_offset + **0x401000** (daha once yanlislikla +0x1000 kullanip
garbage almisim; bu yuzden "lisans decompile garbage / native tetik imkansiz" eski sonuclari O BOLGE icin SUPHELI).
**RE bulgulari (kendi werp.exe'mizden, dogru adresle):**
- `TAppWOK.Create` (0x00CC97CC): app[0xc0]=sysas.ask TLisansASK, app[0xc4]=ascmpid handler. `AfterConstruction` dosya varsa
  `TLisansBase_LoadDecrypt`(0x017F46F4) ile yukler → `GetStr(app[0xc0], index)` ile alan okur (key=value store).
- `GetValueByKey` (0x0045392c): THashedStringList lookup (vtable +0x58 IndexOf, +0xc GetItem).
- **Cozme anahtari SABIT:** `KeySource`(0x0042e91c) → global `_DAT_026d7f44`, lazy-init seed string `UNK_0041b264`.
  Canli donanim DEGIL → **sysas.ask offline cozulebilir olmali.** (Donanim: `ModulFix`(0x00CC5744) → disk seri+BIOS
  (WMI) + `KSifreYap2`(0x00CC27FC); bu MODUL/validasyon icin, cozme zincirinde zorunlu gorunmuyor.)
- `UniqID`(0x00CC4A20): alan okur (donanim degil). `App.Lisans` getter = app_obj[0xc0]; blob anahtari ise App+0x590 (farkli alan).
**ENGEL:** `-noanalysis` force-decompile jenerik RTL/loader cipher metotlarini (asil sifre cozme, ~0x454Bxx/0x454Cxx)
TEMIZ cikaramiyor (register-conv). **Sonraki adim: werp.exe TAM Ghidra analizi (30-90 dk) → loader cipher temiz decompile
→ Python'a cevir → sysas.ask coz → alanlari oku → blob anahtarini bul/dene (test_key.py).**
Not: cipher basit sabit-anahtar cikarsa, ascmpid.ask'e bile gerek kalmayabilir. Araclar: scratchpad/crack_ask.py (basit cipher
denendi, tutmadi → gercek keystream), scan_calls2.py (dogru-adres caller tarama), lic_out3..6 (decompile ciktilari).

Yan bulgu (before/after yapısı): kullanıcının test paketi `TK_FaturaF` formunun `OnActivate` olayına bağlıydı; tek ScriptEventStore içinde `EventName` + `BeforeScript` + `AfterScript` kardeş alanlar. Dataset olayı (BeforePost vb.) değil — satışı durdurma kancasının native yapısı için ayrıca dataset'e bağlı bir örnek paket gerekir.

Bkz [[wolvox-designer-automation]], [[asspack-lisanssiz-varsayilan]], [[script-motoru-tuzaklari]].
