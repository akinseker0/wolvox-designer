# e-Fatura / UBL — string kanıtı (decompile'sız, werp_stringler.json)

werp.exe içindeki gömülü string'lerden çıkarıldı (statik; çalışma gözlenmedi). Bu, UBL üretim
mantığının iskeletini decompile ÖNCESİ doğrular. Decompile (bkz. HEDEFLER.md) kontrol akışını ekleyecek.

## Fatura tipleri (`AsEFatura_WolvoxU` — GetEfaturaTipi'nin ürettiği değerler)
`SATIS`, `IADE`, `TEVKIFAT`, `TEVKIFATIADE`, `ISTISNA`,
ve YTB (Yatırım Teşvik Belgeli) varyantları: `YTBSATIS`, `YTBISTISNA`, `YTBIADE`, `YTBTEVKIFAT`, `YTBTEVKIFATIADE`.

## Senaryolar (`EFaturaGenelU` — GetSenaryo)
`TEMELFATURA`, `TICARIFATURA`, `IHRACAT`, `ISTISNA`.

## UBL XML düğümleri (EFaturaGenelU'da açıkça gömülü)
- Alıcı/satıcı: `<BuyerCustomerParty>`, `PartyName`, `<PartyTaxScheme>`, `TaxTypeCode`, `<PartyLegalEntity>`
- Fatura başlık: `<InvoiceInfo>`, `InvoiceID`, `InvoiceTypeCode`, `<InvoicePeriod>`
- İrsaliye referansı: `DespatchDocumentReference` (irsaliyeli fatura → e-irsaliye bağlantısı)
- Vergi: `<TaxSubTotals>`, `<TaxableAmount>`, `<TaxAmount>`, `<TaxCategory>`, `<TaxScheme>`
- İstisna: `TaxExemptionReason`, `TaxExemptionReasonCode`, `ISTISNA_KODU`
- Tevkifat: `TEVKIFAT_ORANI_1`

## Köprünün kullandığı SQL'ler (kanıt — hangi tablodan ne okunuyor)
| Amaç | SQL |
|---|---|
| Tedarikçi stok kodu | `SELECT STOKKODU FROM STOK_TEDARIKCI WHERE AKTIF=1 AND BLMASKODU=%d AND BLCRKODU=%d` |
| Fatura kaydı | `SELECT * FROM FATURA WHERE BLKODU=…` |
| Fatura kuru | `SELECT * FROM FATURA_KUR WHERE BLFTKODU=%d` |
| Döviz fiyatı | `SELECT DOVIZ_SIMGESI,ALIS_FIYATI,SATIS_FIYATI FROM DOVIZ` |
| **e-Fatura opsiyonel alanlar** | `SELECT * FROM EFATURA_OPSALAN WHERE MODUL_KODU='FATURA'` |
| Para simgesi | `SELECT YENITL_SIMGESI, PARA_SIMGESI FROM AYAR` |
| Cari bakiye (KPB) | `SELECT 'KPB' HESAP, SUM(SAYIYUVARLA(KPB_BTUT,%d,0)) BTUT, SUM(SAYIYUVARLA(KPB_ATUT,%d,0)) ATUT FROM CARIHR` |
| İrsaliye dış modül | `SELECT FIRST 1 * FROM IRSALIYE_DISMODUL` |

## Pratik sonuç (müşteri talebi eşlemesi)
- **"E-faturaya özel bir alan ekle"** → `EFATURA_OPSALAN` (MODUL_KODU='FATURA') tablosu zaten bu iş için var;
  köprü bunu okuyup UBL'e basıyor. Script/alan eklemek yerine çoğu zaman bu tablo + `AddValue` yeterli.
- **"Tevkifat/istisna kuralını değiştir"** → `GetEfaturaTipi` tip string'i + `UpdateTevkifat` + `TEVKIFAT_ORANI_1`/`ISTISNA_KODU`.
- **"Senaryo/tip otomatik seçilsin"** → `GetSenaryo` (TEMEL/TICARI/IHRACAT/ISTISNA) mantığı.
- Çıktı `%sEStateUbl.xml` olarak üretiliyor (AsEFaturaU).
