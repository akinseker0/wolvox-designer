# Native olay kancası, e-Fatura XML API ve .asspack koruması (çözüldü)

Bu belge, Akınsoft'un Aselsan için yaptığı resmî paketlerin (fatura + e-fatura)
çözümünden ve kontrollü koruma deneylerinden çıkan **doğrulanmış** bulguları toplar.
Amaç: Wolvox'u **hiçbir engele takılmadan, DB yapısını değiştirmeden, güncellemede
silinmeyecek** şekilde özelleştirmek.

Kaynaklar:
- Decode çıktısı: `cozulmus-paketler/aselsan-efatura/{FATURA,EFATURA}.decoded.pas`
- Resmî kurulum: https://akinsoftteknikdestek.com/yardim-merkezi/aselsan-e-fatura-script-calismasi/
- Çözücü araç: `WolvoxGridEditor/wolvox_paket.py` (CLI: `python wolvox_paket.py <paket.asspack>`)

---

## 1. NATIVE dataset olay kancası — `EventName = BeforePost` (ÖNEMLİ)

Daha önce "fatura/satış dataset olayına script kancası werp.exe'yi çökertiyor" sanılıyordu.
**Bu yalnızca `SetEventMethod` ile script'ten kanca takmak için geçerli.** Akınsoft, Script
Tasarımcı'da olayı **doğrudan native olay olarak** tanımlıyor ve çökmüyor:

- Paket formu: `TK_FaturaF`
- `EventName = BeforePost` (ve ayrıca `OnStart`)
- ScriptEventStore içinde `EventName` + `BeforeScript`/`AfterScript` kardeş alanlardır.

**Sonuç — kaydı/satışı/faturayı native engellemenin doğru yolu:**
Paketi dataset olayının (`BeforePost`, `BeforeInsert`, `BeforeDelete` …) kancası olarak kur;
BeforeScript'te koşul tutmazsa `Abort` çağır. `SetEventMethod` KULLANMA.

```pascal
// EventName=BeforePost, tip=Before
begin
  if <koşul-sağlanmıyor> then
    Abort;   // kaydı sessizce iptal eder; satış/fatura durur
end;
```

FATURA paketinin gerçek mantığı (örnek):
```pascal
// OnStart (BeforeScript): özel-alan adlarını parametreden oku
begin
  FaturaHROzelAlanYerlilikOrani := GetParamsValue('FATURAHR_YERLILIK_ORANI', '');
  StokOzelAlanYerlilikOrani     := GetParamsValue('STOK_YERLILIK_ORANI', '');
end;

// BeforePost (AfterScript): stok özel alanını fatura hareket özel alanına kopyala
begin
  if Stok_Q.FindField(StokOzelAlanYerlilikOrani) <> nil then
    FaturaHr_Ds.FieldByName(FaturaHROzelAlanYerlilikOrani).AsInteger :=
      Stok_Q.FieldByName(StokOzelAlanYerlilikOrani).AsInteger;
end;
```

---

## 2. e-Fatura (UBL-TR XML) özelleştirme API'si — form `AsUBLFATURA`

Wolvox'un e-fatura XML üretimine, **native'e ve entegratöre dokunmadan** müdahale etmenin
resmî yolu: paketi `AsUBLFATURA` formuna bağlamak.

**Olaylar:** `OnStart`, `OnAddSection`, `OnAddValue`, `OnAfterXML`

**API fonksiyonları:**
- `AddSection(ad: string; acilis: Boolean)` — XML bölümü aç/kapat (true=aç, false=kapat)
- `AddValue(node, deger: string; [], []; '')` — bölüme eleman/değer ekle
- `AddReferences2(tip, deger, aciklama, '', kod, tarih)` — AdditionalDocumentReference ekle
- `SectionExists(['InvoiceLine','Item'])` — belirli bölüm hiyerarşisinde miyiz?

**Bağlam değişkenleri:** `ABefore`, `AStart`, `ASectionName`, `aNode`, `aValue`
**Sorgular:** `FaturaQ` (fatura başlık), `FaturaHrQ` (satırlar; `FaturaHrQ.Locate('SIRA_NO', SiraNo, [])`)

**Satır eşleme deseni:** `OnAddValue`'da InvoiceLine'ın `ID` node'undan `SiraNo`'yu yakala;
`OnAddSection`'da o satırın özel alanını XML'e yaz.

```pascal
// OnAddValue (AfterScript): aktif satırın sıra numarasını yakala
begin
  if isInvoiceLine And ABefore And (aNode = 'ID') then
    SiraNo := StrToInt(aValue);
end;

// OnAddSection (BeforeScript): satır bazında Yerlilik Oranı'nı XML'e ekle
...
if (SectionExists(['InvoiceLine', 'Item'])) then
begin
  if SiraNo > 0 then
    if FaturaHrQ.Locate('SIRA_NO', SiraNo, []) then
      YerlilikOrani := FaturaHrQ.FieldByName(FaturaHROzelAlanYerlilikOrani).AsString;
  AddSection('AdditionalItemIdentification', True);
    AddValue('ID', '%' + YerlilikOrani, [], [], '');
  AddSection('AdditionalItemIdentification', False);
end;
```

**UBL alan eşlemesi (Aselsan örneği):**
| Bilgi | UBL alanı | Nasıl |
|---|---|---|
| KOBİ / EYDEP bilgisi + tarihi | `AdditionalDocumentReference` | `AddReferences2(...)` |
| Yerlilik Oranı (satır) | `AdditionalItemIdentification`/ID = `%<oran>` | `AddSection`+`AddValue` |
| Sipariş No | `OrderReference` | e-Fatura Ayarları → "Dış Modül Bağlantı Bilgilerini Gönder" |
| Sipariş kalem No | `BuyersItemIdentification` | e-Fatura Ayarları → "Tedarikçi Stok Kodu Bilgisini Ekle" (Sipariş modülü) |

---

## 3. Güncellemeye dayanıklı, DB-yapısı-değişmez desen

Akınsoft alan adlarını script'e **sabit yazmıyor**:
- **Özel Alan sistemi** (Wolvox'un `OZELALANTANIM` mekanizması) ile kolon eklenir — elle DDL YOK.
- Script alan adını `GetParamsValue('<PARAM>', '')` ile **paketin Parametreler ekranından** okur.
- Kurulumda param'lar, o müşteride tanımlı özel alanlarla eşleştirilir → aynı paket her
  müşteride farklı alan adıyla çalışır, DB şeması değişmez, güncelleme/yıl devri bozmaz.

**Aselsan param kod adları (script'ten birebir):**
`KOBI`, `KOBI_TARIHI`, `EYDEP`, `EYDEP_TARIHI`, `YERLILIK_ORANI`,
`FATURAHR_YERLILIK_ORANI`, `STOK_YERLILIK_ORANI`.

**Kurulum özeti (resmî sayfa):**
1. Stok Tanımı'na Tam Sayı özel alan (Yerlilik Oranı); Fatura hareket satırına Tam Sayı özel alan.
2. `FATURA.asspack` yükle → Parametreler'de iki alanı eşle.
3. Fatura formuna 4 özel alan: Kobi Bilgisi (çoktan seçmeli Evet/Hayır), Kobi Tarihi (tarih),
   Eydep Bilgisi (çoktan seçmeli Evet/A…E, Hayır), Eydep Tarihi (tarih).
4. `EFATURA.asspack` yükle → e-Fatura Ayarları'ndaki "e-Fatura Script" alanında param'ları eşle.

> **Bizim üreteçlerimize uygulama:** bundan sonra kendi paketlerimizde de alan adlarını
> `GetParamsValue` + Özel Alan ile dışarıdan almalı; dataset iş kurallarını `BeforePost`
> native kancasıyla kurmalı; e-fatura işlerini `AsUBLFATURA` API'siyle yapmalıyız.

---

## 4. .asspack dışa aktarma koruması (şifre/lisans) — çözüldü

`.asspack` biçimi: `base64(base64(Blowfish_ECB(payload, key)))`,
payload = `TABLO=<b64 XML>\nLISANS=<b64>\nPCUSER=<b64>`; XML'deki `PAKET_DATA` (HEX) =
`base64(Blowfish(zlib("<key>|" + zlib(TPF0_TScrDataStorage))))`.

Koruma (XML'deki `<Original>` satırı):
- `KORUMA`: 0=yok, 2=sadece şifre, 1=şifre+lisans.
- `KORUMA_KODU`: **şifrenin kendisi, DÜZ METİN** (gizli/hash değil).
- Koruma açıkken (KORUMA_KODU dolu): gövde Blowfish anahtarı sabit GUID yerine
  **KORUMA_KODU (şifre)** olur; iç önek `{GUID}|` yerine `<şifre>|`. Dış sarmal GUID'de kalır.
- Şifre pakette düz metin durduğundan **her korumalı paket çözülebilir.**

Araç otomatik yapar:
```bash
python WolvoxGridEditor/wolvox_paket.py <paket.asspack>
```
`decode_asspack_full()` KORUMA_KODU'yu XML'den okuyup doğru anahtarla gövdeyi açar; script'i
hem kısa (vaString 0x06) hem uzun (vaLString 0x0C) tipten çıkarır.
