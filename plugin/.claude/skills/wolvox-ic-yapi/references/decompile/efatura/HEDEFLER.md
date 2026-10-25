# e-Fatura / UBL — decompile hedef listesi (sıradaki modül)

werp.exe (Wolvox 26.04.03). `AsEFatura_WolvoxU` = bir **fatura kaydını e-Fatura UBL XML'ine** çeviren
Wolvox köprüsü (132 public). Müşteri taleplerinde en sık: "e-faturaya şu alanı ekle / şu iskontoyu
yansıt / tevkifatı düzelt / senaryo-tip kuralı". Retry biter bitmez bu adresler batch'e alınacak.

## Birincil hedefler (sırayla)
| Fonksiyon | Adres | Neden |
|---|---|---|
| `TAsEFatura_Wolvox.ExportXML` | 0x18c7e2c | **Ana UBL XML üretimi** (en kritik) |
| `TAsEFatura_Wolvox.GetUBLXML` | 0x18c901c | UBL XML çıktısı alma |
| `AsEFatura_WolvoxU.FaturaEkle` | 0x18b9b14 | Fatura satırlarını UBL'e ekleme |
| `AsEFatura_WolvoxU.AddTaxLine` | 0x18b8cc0 | Vergi/KDV satırı (UBL TaxSubtotal) |
| `AsEFatura_WolvoxU.AddTaxTotal` | 0x18b9098 | Vergi toplamı (UBL TaxTotal) |
| `TAsEFatura_Wolvox.UpdateTevkifat` | 0x18cbb20 | Tevkifat (withholding) kuralı |
| `AsEFatura_WolvoxU.GetEfaturaTipi` | 0x18b93d8 | Fatura tipi (SATIS/IADE/TEVKIFAT/ISTISNA...) |
| `TAsEFatura_Wolvox.GetSenaryo` | 0x18c9264 | Senaryo (TEMELFATURA/TICARIFATURA...) |
| `AsEFatura_WolvoxU.GetCariBilgi` | 0x18b9734 | Alıcı (cari) bilgisi → UBL AccountingCustomerParty |

## İkincil (iskonto + yardımcılar)
| Fonksiyon | Adres |
|---|---|
| `GetIskontoValue` | 0x18b9240 |
| `IskontoVarmi` | 0x18b92d4 |
| `GetIskontoAdet` | 0x18b9350 |
| `GetTplIskontoOran` | 0x18b9388 |
| `GetIstisnaT` (istisna) | 0x18b9ae0 |
| `TedarikciStokKoduBul` | 0x18b980c |
| `GetCountryCode` | 0x18c8f00 |
| `GetExchangeUnit` / `IsExchange` (döviz) | 0x18c9054 / 0x18c92a8 |
| `GetEntegrator` / `GetPostaKutusu` | 0x18cb8fc / 0x18cba18 |
| `LoadUserInfo` (gönderen bilgisi) | 0x18cb310 |

## Not
- Köprü iç dataset'leri: `FaturaQ`, `CariQ`, `FaturaHrQ`, `KDVQ`, `DovizQ`, `FatKurQ` (fatura/cari/KDV/döviz sorguları).
- Çıktı: `xmlReal` (superobject/XMLDoc tabanlı). UBL alanları `AddSection`/`AddValue`/`AddReferences` ile kuruluyor.
- Entegratör-bağımsız katman: `AsEFaturaU.TAsEFatura` (IZIBIZ/EDM/DTP/SUPER/QNB implementasyonları ayrı servis unit'lerinde).
- Senaryo/tip string'leri için `data/werp_stringler.json` → `AsEFatura_WolvoxU` taranabilir (decompile'sız doğrulama).
