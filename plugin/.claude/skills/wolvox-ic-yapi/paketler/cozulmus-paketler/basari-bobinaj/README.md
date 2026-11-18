# Başarı Bobinaj — mevcut scriptler (çözülmüş) + canlı MSSQL'den çıkarma yöntemi

Müşteri: **Başarı Bobinaj** (MSSQL müşterisi; Wolvox 8 + Wolvox 9 birlikte kurulu).
Bu klasör, müşterinin SIRKET veritabanındaki **mevcut 9 özel paketin** okunur Pascal kaynağıdır
(salt-okuma ile çıkarıldı; DB'ye hiçbir şey yazılmadı). Üzerine geliştirme yapmadan önce buraya bakılır.

> Gizli bilgi (sunucu IP'si, sa/Administrator şifreleri, çıplak lisans no / LKEY) **repoya konmaz**.
> Private repo olsa da canlı üretim sunucusunun erişim bilgileri burada tutulmaz.

---

## 1. Scripti SQL'de bulma (yöntem — her MSSQL Wolvox müşterisinde tekrar kullanılır)

Wolvox paketleri **SIRKET veritabanının `SCRIPT` tablosundadır** (`PRGKODU='WOO9'`).
- **Firebird** müşteri: `SIRKET.FDB` → `SCRIPT`
- **MSSQL** müşteri: **`WOLVOX9_SIRKET`** veritabanı → `dbo.SCRIPT`
  (Yıl DB'sindeki — `WOLVOX9_<FIRMA>_<YIL>_WOLVOX` — `SCRIPT` tablosu **farklı/azaltılmış** şemadır;
  asıl paket gövdeleri **SIRKET** DB'sindedir.)

Sunucuya erişim (bu vakada): Windows Server + MSSQL 2022, named instance `...\WOLVOX8`, TCP **1433** açık.
MSSQL'e `sa` / SQL auth ile bağlanıldı. Bağlantı bilgisi Wolvox'un
`...\Wolvox8\ERP\Settings\Ini\<KULLANICI>\ServerInfo.txt` dosyasında durur
(`DATABASETYPE=1`=MSSQL, `SERVERNAME`, `DBFILENAME`=DB adı, `USERNAME`, `PASSWORD`=madCrypt-şifreli).

Salt-okuma listeleme (personelin işini kesmez — küçük config tablosu, NOLOCK):
```sql
SELECT PAKET_ADI, PRGKODU, SURUMU, DURUMU, KORUMA, KORUMA_KODU, PAKET_DATA
FROM WOLVOX9_SIRKET.dbo.SCRIPT WITH (NOLOCK) ORDER BY BLKODU;
```
`SCRIPT` kolonları: `PAKET_ADI, PAKET_KODU, PAKET_DATA(base64 gövde), KORUMA(0/1/2), KORUMA_KODU, PRGKODU, DURUMU, SURUMU`.

## 2. PAKET_DATA'yı çözme (çift Blowfish — araç: `scripts/uretec/sirket_script_cozucu.py`)

```
PAKET_DATA(base64)
  → base64-decode ×2                              → d0 (8'in katı, Blowfish ciphertext)
  → Blowfish-decrypt(DIŞ anahtar {64CEF671-A245-4CD1-87BC-F3F5E17CEEA4})  → base64-decode
  → Blowfish-decrypt(İÇ anahtar, KORUMA'ya göre):
        KORUMA=0 → sabit GUID {AE4BA909-DF2C-43AC-B01A-A24D77C362BE}
        KORUMA=2 → KORUMA_KODU'nun {AE4BA909} ile çözülmüş hâli
        KORUMA=1 → **çıplak lisans no** (Kontrol Paneli `sysas.ask`'ten; aşağı bkz.)
  → zlib-decompress → TPF0 (TScrDataStorage) [ya da "<key>|"+zlib(TPF0)]
```
**ÖNEMLİ (yeni):** `.asspack` **dosya** gövdesi tek Blowfish iken, **DB'deki** gövde **çift Blowfish**tir
(dış `{64CEF671}` katmanı + arada base64). Eski `paket_data_decode` tek katman çözdüğü için DB blob'unda patlar.

## 3. TPF0'dan script çıkarma (yeni bulgu: 0x14 UTF8)

Script gövdeleri şu TPF0 string tiplerinde olabilir — **hepsi** taranmalı:
`0x06` vaString (1-bayt len), `0x0c` vaLString (4-bayt len, ANSI),
`0x12` vaWString (4-bayt **karakter** len, UTF-16LE), **`0x14` vaUTF8String (4-bayt len, UTF-8)**.
**GENELSCRIPT** (global yordam havuzu) genelde **0x14 (UTF-8)** ya da 0x0c'dir — başta sadece 0x06/0x0c
baktığımız için büyük yordam blokları (ör. `BBK_*`, `SV_*`) atlanıyordu. Tarama `i+=1` ile tam yapılmalı
(yanlış bir 0x0c uzunluğu gerçek bloğun üstünden atlayabilir → substring-dedupe ile düzeltildi).

## 4. KORUMA=1 anahtarı: `sysas.ask` (Kontrol Paneli lisans deposu)

`...\Wolvox9\KontrolPanel\sysas.ask` = **JVCL TJvVigenereCipher**, 18-baytlık sabit anahtar
(`41 2d 5a 34 35 36 38 32 32 32 31 34 35 35 34 34 2b 1a`). Çözme = **basit Vigenère çıkar**:
`plain[i] = (cipher[i] - key[i mod 18]) & 0xFF`. İçinde `LISANSNO, LKEY, LS_GUID, YETKILI, TICARIUNVAN`.
KORUMA=1 paketin iç anahtarı = buradaki **çıplak LISANSNO**. (Araç: `sirket_script_cozucu.sysas_coz`.)

---

## Mevcut paketler (9) — ne yapıyorlar

| # | Paket | Form | Koruma | Özet |
|---|---|---|---|---|
| 1 | **Genel** | ServisF / SqlRaporF | 0 | **Paylaşımlı yordam havuzu**: Servis→Teklif aktarım butonu (`CariBulAktar`, `OZELALANTANIM_*` kopyala), adres etiket ayarı |
| 2 | **Genel** | TeklifF | 0 | Teklif `AfterEdit/BeforePost` — `OZELALANTANIM_144` (servis id) tamponu |
| 3 | **FaturaUrunSonAlisveGR** | FaturaSonFiyatF | **1** | ismail'in paketi: ürün **son alış / geçmiş yıl** fiyat ekranı; `AsFormCreate('GECMISYILF')` tasarım-formu; `DBGrid.Load(AsGenel1.GridDizini+classname+'_'+grid+'.agr')` ile **native grid düzeni** |
| 4 | **CariNotBilgilendirme** | ServisF | 0 | Runtime `TLabel` oluştur (clRed), cari notunu göster |
| 6 | **ServisOzelNot** | ServisF | 0 | `SV_*`: TDataSource izleyici + özel not yenileme |
| 7 | **FATURA** | FaturaF | 0 | ① Teklif↔Fatura **tutar farkı uyarısı** (kuruş CAST) ② `OZELALANTANIM_390` izinli cariye göre servis **evrak-no gizleme** (OnDrawColumnCell FillRect + buton görünürlük); **`BB4_IzleyiciBagla`** = runtime TDataSource + `OnDataChange` |
| 8 | **SIPARIS** | SiparisF | 0 | **S2T** (sipariş→teklif) ve **SRV** (sipariş→servis) aktarım; `TToolButton.Create`+`SetEventMethod`; alan-listesi tipli kopya |
| 9 | **TEKLIF** | TeklifF | 0 | Native **Kopyala** action'ını custom butonla sar (teklif→sipariş) |
| 10 | **SERVIS** | ServisF | 0 | `BBK_*`: form açılış, izleyici bağla, yenile (1_Genel'e dayalı) |

---

## Yeni öğrenilenler (bizim üreteçlere uygulanabilir)

1. **Native grid düzeni = `.agr`.** `.agr` dosyası her kolon için `INDEX`(sıra), `COLOR`, `WIDTH`, `VISIBLE`,
   `FONT_COLOR` tutar. **DÜZELTME (2026-11-18):** Önceki iddia — "başarı scripti `Load(AsGenel1.GridDizini+...)`
   kullanıyor" — **YANLIŞ**; başarı `.pas`'larında `AsGenel1`/`GridDizini` hiç geçmiyor (grep temiz). Doğru/uygulanan
   çözüm: Kâr%/Maliyet/Kalan'ı **Özel Alan (OZELALANTANIM) = NATIVE kolon** yap → kolon FieldName'i MD5 kümesinde
   olduğu için **Wolvox'un kendi Load'u** "Görünümü Kaydet"i açılışta uygular; manuel `AgrUygula`/`AsGenel1`'e gerek yok
   (zaten `AsGenel1` form OnActivate kapsamında derlenmiyor). Kâr% dahil kolonlar **taşınabilir + renklendirilebilir**
   (renk için OnDrawColumnCell `Canvas.Brush.Color := Column.Color`). Bkz `references/notlar/grid-gorunum-agr-md5.md`.
2. **Runtime TDataSource izleyici**: `TDataSource.Create` + `SetEventMethod(ds,'OnDataChange','Handler')` →
   native olayı ezmeden kayıt/cari değişimini yakala (çakışmasız gözlem deseni).
3. **OnDrawColumnCell + Canvas.FillRect** → hücreyi koşullu görsel gizleme/boyama.
4. **Modüller arası aktarım**: `FormGosterPS('TK_...')` + `ExecEvent(form,'CariBulAktar',[cariId])` +
   native action `.Execute` (`CariBul`, `Kopyala`). Hedef doluysa durdurma + hata try/except.
5. **Script API doğrulandı**: `SQLCalistir1(conn, sql, default)`→tek değer; `GriddeAlanBulCol`, `AsGenel1.GridDizini`,
   `FormGosterPS`, `ExecEvent`, `GetParamsValue`.
6. **Önbellek deseni**: listeyi OnStart'ta bir kez yükle (ör. `STRING_AGG` ile izinli cari listesi), global'de sakla,
   her boyamada SQL atma. (Müşteri scriptleri **MSSQL'e özel** SQL kullanıyor: `STRING_AGG`, `CONVERT(VARCHAR(MAX))` —
   bizim üreteçler FB+MSSQL uyumlu kalmalı, ama bu müşteri salt-MSSQL.)
7. **özel alan yoğun**: `OZELALANTANIM_390` (izinli cari bayrağı), `_121..124`/`_87..90` (servis→teklif alan eşleme),
   `_144` (servis id). ismail deseniyle uyumlu — DB-değişmez, güncellemeye dayanıklı.
