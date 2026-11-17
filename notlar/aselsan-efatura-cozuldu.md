---
name: aselsan-efatura-cozuldu
description: "Akınsoft'un Aselsan e-fatura paketleri çözüldü — NATIVE dataset hook (EventName=BeforePost, SetEventMethod DEĞİL) + AsUBLFATURA e-fatura XML API + Özel Alan/GetParamsValue deseni"
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-12T14:56:04.215Z
---

**Pipeline adım 2 (2026-11-12): Akınsoft'un Aselsan için yaptığı 2 resmî paket çözüldü.**
Dosyalar: `İndirilenler/fatura1767095146.asspack`, `efatura1767095145.asspack`.
Decode çıktısı repoda: `cozulmus-paketler/aselsan-efatura/{FATURA,EFATURA}.decoded.pas`.
Resmî kurulum: https://akinsoftteknikdestek.com/yardim-merkezi/aselsan-e-fatura-script-calismasi/
Paketler KORUMA=2 ama KORUMA_KODU yok → gövde yine GUID (şifresiz). LISANS=2003000003 / PCUSER=GMASPRG09 (Akınsoft'un; yeniden kullanırsak lisanssızlaştır).

## BÜYÜK BULGU 1 — NATIVE dataset event kancası (açık sorun ÇÖZÜLDÜ)
Akınsoft, fatura dataset olayına **`SetEventMethod` ile DEĞİL**, Script Tasarımcı'da
doğrudan **EventName = `BeforePost`** tanımlayarak bağlanıyor (FATURA paketi, FORM=`TK_FaturaF`,
Events: `BeforePost`, `OnStart`). ScriptEventStore içinde EventName + BeforeScript/AfterScript
kardeş alanlar. Bu, güvenli ve werp'i çökertmeyen yol — bizim "dataset olayına script kancası
werp'i çökertiyor" notumuz SADECE `SetEventMethod` için geçerli; **native EventName kancası
çökertmiyor.** "Satışa izin verme / satışı durdur" için doğru yöntem: paketi EventName=`BeforePost`
ile kur, BeforeScript'te koşul sağlanmazsa `Abort`. Bkz [[script-motoru-tuzaklari]].

FATURA paketi mantığı (özet): OnStart'ta `GetParamsValue` ile özel-alan adlarını oku;
BeforePost'ta stok özel alanındaki Yerlilik Oranı'nı fatura hareket özel alanına kopyala
(`FaturaHr_Ds.FieldByName(...).AsInteger := Stok_Q.FieldByName(...).AsInteger`).

## BÜYÜK BULGU 2 — e-Fatura UBL XML API (form AsUBLFATURA)
e-Fatura (UBL-TR XML) çıktısını DB'ye/native'e dokunmadan özelleştirmenin resmî yolu:
paketi **FORM=`AsUBLFATURA`**'ya bağla. Olaylar: `OnStart`, `OnAddSection`, `OnAddValue`, `OnAfterXML`.
API fonksiyonları: `AddSection(ad, acilis_bool)`, `AddValue(node, deger, [], [], '')`,
`AddReferences2(tip, deger, aciklama, '', kod, tarih)`, `SectionExists(['InvoiceLine','Item'])`.
Bağlam değişkenleri: `ABefore`, `AStart`, `ASectionName`, `aNode`, `aValue`; sorgular `FaturaQ`,
`FaturaHrQ.Locate('SIRA_NO', SiraNo, [])`. Satır eşleşmesi: OnAddValue'da InvoiceLine 'ID'
node'undan `SiraNo` yakala, OnAddSection'da o satırın özel alanını XML'e yaz.
Eşleme: KOBİ/EYDEP → `AdditionalDocumentReference` (AddReferences2); Yerlilik Oranı →
`AdditionalItemIdentification`/ID = '%'+oran; Sipariş No → OrderReference; Sipariş kalem →
BuyersItemIdentification (e-Fatura Ayarları'nda ilgili seçenekler açılır).

## BÜYÜK BULGU 3 — güncellemeye-dayanıklı, DB-yapısı-değişmez desen
- **Özel Alan sistemi** (Wolvox'un kendi OZELALANTANIM mekanizması; tabloya kolonu Wolvox ekler,
  elle DDL YOK) + script içinde alan adını **sabit yazma**, `GetParamsValue('<PARAM>', '')` ile oku.
- Param kod adları (script'ten birebir): `KOBI`, `KOBI_TARIHI`, `EYDEP`, `EYDEP_TARIHI`,
  `YERLILIK_ORANI`, ayrıca FATURA pkt: `FATURAHR_YERLILIK_ORANI`, `STOK_YERLILIK_ORANI`.
- Paketin `GeneratorParams`/Parametreler ekranında bu param'lar kuruluma özel özel-alan
  tanımlarıyla eşleştirilir. Böylece aynı script her müşteride farklı alan adıyla çalışır ve
  güncelleme/yıl devri bozmaz (script SCRIPT tablosunda, alanlar Özel Alan sisteminde).

Bkz [[ozellestirme-pipeline]], [[asspack-koruma-cozuldu]], [[script-motoru-tuzaklari]].
