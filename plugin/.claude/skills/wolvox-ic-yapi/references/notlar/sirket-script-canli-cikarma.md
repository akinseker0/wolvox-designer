---
name: sirket-script-canli-cikarma
description: "Canlı/offline Wolvox SIRKET.SCRIPT paketlerini okunur Pascal'a çevirme: MSSQL'de WOLVOX9_SIRKET.SCRIPT, DB blob çift-Blowfish, TPF0 0x14 UTF8, KORUMA=1 anahtarı sysas.ask Vigenère"
metadata:
  type: reference
---

Bir müşterinin **mevcut** Wolvox scriptlerini ("elimdekiler neler") çıkarma yöntemi. SALT-OKUMA. Araç (secret'siz, plugin'le gelir): `scripts/uretec/sirket_script_cozucu.py`. Tam anlatım + paket özetleri: `paketler/cozulmus-paketler/basari-bobinaj/README.md`.

**Nerede:** Paketler SIRKET DB'sinin `SCRIPT` tablosunda (`PRGKODU='WOO9'`). MSSQL müşteride **`WOLVOX9_SIRKET.dbo.SCRIPT`** (yıl DB'sindeki SCRIPT farklı/azaltılmış şema — asıl gövde SIRKET'te). Firebird'de `SIRKET.FDB.SCRIPT`. Bağlantı bilgisi: `...\ERP\Settings\Ini\<KULLANICI>\ServerInfo.txt` (`DATABASETYPE=1`=MSSQL). Listeleme `WITH (NOLOCK)` — küçük config tablosu, personeli kesmez.

**DB blob çözme (RE: AScrQueryU.TScrQuery.GetData):** `base64 ×2 → d0 → Blowfish(DIŞ {64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}) → base64 → Blowfish(İÇ: KORUMA0={AE4BA909...}, KORUMA2=KORUMA_KODU çözülmüş, KORUMA1=çıplak lisans no) → zlib → TPF0`. **KRİTİK:** `.asspack` DOSYASI tek-Blowfish, **DB blob'u ÇİFT-Blowfish** (dış {64CEF671} + arada base64). Eski `paket_data_decode` DB'de patlar. [[asspack-koruma-cozuldu]]

**TPF0 script çıkarma (YENİ):** gövdeler `0x06`/`0x0c`/`0x12`(UTF-16LE)/**`0x14`(UTF-8)** olabilir; GENELSCRIPT genelde **0x14**. Sadece 0x06/0x0c'ye bakınca büyük yordam blokları atlanıyor. Tam tara (`i+=1`) + substring-dedupe (yanlış bir 0x0c uzunluğu gerçek bloğu atlatabilir).

**KORUMA=1 anahtarı = sysas.ask'ten çıplak LISANSNO.** `...\KontrolPanel\sysas.ask` = JVCL TJvVigenere, 18-bayt sabit anahtar `412d5a343536383232323134353534342b1a`, çözme = basit Vigenère çıkar (`plain[i]=(c[i]-key[i%18])&0xFF`). İçinde LISANSNO/LKEY/TICARIUNVAN. (lisans no/LKEY/şifre/IP repoya KONMAZ.)

Yan öğrenim (müşteri üretim scriptlerinden): native grid düzeni `.agr`'dedir; en temiz yol kolonu **Özel Alan (OZELALANTANIM) = native kolon** yapmak → "Görünümü Kaydet"i Wolvox kendi yükler (DÜZELTME: başarı `AsGenel1.GridDizini` KULLANMIYOR, grep temiz) → [[grid-gorunum-agr-md5]]; runtime TDataSource + `OnDataChange` izleyici (çakışmasız); `FormGosterPS`+`ExecEvent(f,'CariBulAktar',[id])`+native action `.Execute` (modüller arası aktarım); `SQLCalistir1(conn,sql,def)`→tek değer. Bkz [[ismail-baran-scriptleri-cozuldu]].
