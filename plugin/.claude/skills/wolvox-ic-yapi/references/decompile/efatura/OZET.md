# e-Fatura / UBL köprüsü — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. `AsEFatura_WolvoxU` = fatura kaydını e-Fatura UBL'ine çeviren köprü.
15 fonksiyon çözüldü (ham `.c` bu klasörde). Hedefler: `HEDEFLER.md`, string kanıtı: `STRING-KANITI.md`.
Statik analiz; çalışma gözlenmedi.

## Ana akış
`ExportXML` (0x18c7e2c, 24 KB) → `FaturaEkle` (0x18b9b14, **~416 KB, 95 çağrı** — asıl UBL kurucu) → `GetUBLXML` (0x18c901c) çıktıyı verir.

## `GetEfaturaTipi` (0x18b93d8) — OTORİTATİF fatura tipi listesi
String karşılaştırmasıyla tip belirliyor:
`SATIS`, `TEVKIFAT`, `ISTISNA`, `IHRACKAYITLI`, `SGK`, `IADE`, `OZELMATRAH`, `TEVKIFATIADE`,
`TEKNOLOJIDESTEK`, `SARJ` (elektrikli araç şarj). (`STRING-KANITI.md`'deki YTB* varyantları da var.)
`GetSenaryo` (0x18c9264): TEMELFATURA/TICARIFATURA/IHRACAT/ISTISNA.

## `FaturaEkle` — UBL'e basılan alanlar (string kanıtı)
- **Vergiler**: `KDV`, `ÖTV` (kod 702 / "ÖTV vergi kodu tanımlanmamış." kontrolü), `ÖİV`, `KONAKLAMA VERGİSİ`, matrah kodları 351/702/151.
- **Döviz**: `TRY`/`KPB`/`DVZ`.
- **Ödeme**: `Kredi Kartı`, `Kapıda Ödeme`, `Ödeme Aracısı`, `Diğer`.
- **Notlar**: "İrsaliye yerine geçer.", "Bu satış İnternet üzerinden yapılmıştır.", "İhracat Faturası BEDELSİZ...".
- **Belge referansı**: `İRSALİYE`, `SİPARİŞ` (DespatchDocumentReference / OrderReference).
- **Özel alıcı kuralları** (zorunlu kontroller):
  - **SGK**: vergi no `7750409379` olmalı.
  - **Yurt dışı** firmaları: vergi no `2222222222` (ülke tanımı şart).
  - **Kamu kurumu**: harcama birimi vergi no + banka hesap bilgisi zorunlu.
  - **GİB** adres bloğu gömülü (Gümrük ve Ticaret Bakanlığı Bilgi İşlem).
- **İnternet satış** UBL özel etiketleri: `##internetSatis_odemeSekli/odemeAracisi/odemeTarihi/gonderimTarihi/gonderiTasiyanTuru/gonderiTasiyanKimlikNo/gonderiTasiyanAd` + "Gönderim Şekli: ELEKTRONIK/KAGIT".

## Diğer fonksiyonlar
| Fonksiyon | Adres | Rol |
|---|---|---|
| `AddTaxLine` | 0x18b8cc0 | UBL TaxSubtotal satırı (vergi türü+matrah+tutar) |
| `AddTaxTotal` | 0x18b9098 | UBL TaxTotal (vergi toplamı) |
| `UpdateTevkifat` | 0x18cbb20 | Tevkifat oran/kod uygulama |
| `GetIskontoValue`/`IskontoVarmi`/`GetTplIskontoOran` | 0x18b9240/92d4/9388 | İskonto değeri/var mı/toplam iskonto oranı |
| `GetIstisnaT` | 0x18b9ae0 | İstisna kodu/sebebi |
| `GetCariBilgi` | 0x18b9734 | Alıcı (AccountingCustomerParty) |
| `TedarikciStokKoduBul` | 0x18b980c | STOK_TEDARIKCI'den tedarikçi stok kodu |
| `LoadUserInfo` | 0x18cb310 | Gönderen/firma bilgisi |

## Pratik sonuç (müşteri talebi eşlemesi)
- "E-faturaya alan ekle" → çoğu zaman `EFATURA_OPSALAN` (MODUL_KODU='FATURA') + köprünün `AddValue`'su (bkz. STRING-KANITI.md).
- "Yeni fatura tipi/senaryo kuralı" → `GetEfaturaTipi`/`GetSenaryo` tip listesi.
- "Tevkifat/istisna" → `UpdateTevkifat` + `GetIstisnaT`.
- "İnternet satış / kargo bilgisi" → `##internetSatis_*` etiketleri `FaturaEkle`'de.
