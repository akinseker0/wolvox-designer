# Gelen kural dosyaları (30.12.2026)

GİB'in ve EDM'nin resmi kaynaklarından 30.12.2026'da indirilen kural ve servis tanımları. Sonka henüz bunları kullanmıyor;
`kurallar/gib/` ve `kurallar/edm/` bu dosyalarla güncellenecek. Yalnız şema, Schematron, kod listesi, WSDL ve XSL var;
zip, örnek belge, kılavuz PDF'i ve program yok. İçlerinde kullanıcı adı, şifre ya da müşteri bilgisi yok.

## Kaynaklar

| Klasör | Kaynak | Sunucudaki tarih | Paket sha256 |
|---|---|---|---|
| `gib/e-fatura` (schematron, xsd, wsdl klasörleri) | https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-FaturaPaketi.zip | Fri, 25 Dec 2026 12:28:12 GMT | `0de6cdc5565fb06a6051d34dd6875c485dc138207842f5cbfb8179a3240124f1` |
| `gib/ubl-tr-1.2.1-xsdrt` (xsdrt klasörü) | https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/UBL-TR1.2.1_Paketi.zip | Wed, 23 Dec 2026 13:21:59 GMT | `8d770f47d21601df6275277793518a98eff8e3423623eae44120d7dd304858a4` |
| `gib/e-arsiv-1.21` (tümü) | https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/earsiv_paket_v1.21.zip | Wed, 23 Dec 2026 13:21:08 GMT | `81831bd768f49b7ee47d4133f15d8c22902ec230005decee00c5ff315cf76829` |
| `edm/EFaturaEDM-singleWsdl.xml` | https://test.edmbilisim.com.tr/EFaturaEDM21ea/EFaturaEDM.svc?singleWsdl | 30.12.2026 alındı | `d3e73c811893a604ce2bbf060de3a8d4ab4feb1707c9ffe7d2da04e4401957bd` |
| `edm/EIrsaliyeEDM-singleWsdl.xml` | https://test.edmbilisim.com.tr/EFaturaEDM21ea/EIrsaliyeEDM.svc?singleWsdl | 30.12.2026 alındı | `9e9d1a936974e47e315d42aecd654feaf2bf4801ebe89dd1c186410f7eb80ed8` |
| `edm/istek-tipleri-tam.json` | Yukarıdaki iki WSDL'den, `kurallar/edm/tipleri-cikar.py` ile aynı kuralla (yalnız standart kütüphane) | 30.12.2026 | `89d218a6715144f5c3d181883f92ba747fd34df9e37c1e0621ccfa3312949544` |

## Bizdeki kopyayla fark (kurallar/gib, sürüm 2026.07.27, alındı 14.12.2026)

- UBL-TR 1.2.1 XSD'leri birebir aynı.
- Üç Schematron dosyası da değişmiş (dosya tarihleri 23-24.12.2026):
  - Dorse plakası araç plakasından ayrıldı: `TransportEquipment/ID` için DORSE/DORSEPLAKA (yerli) ve YABANCIDORSE/YABANCIDORSEPLAKA kod listesi, dorse de boşluksuz il kodu + harf + rakam.
  - İrsaliyede araç plakası yalnız sürücü (DriverPerson) yazılıysa zorunlu.
  - Taksi mali cihaz (TMC) faturası için AccountingCost TMC, TMCSERINO ve yolculuk bilgisi kuralları; yatırım teşvik istisnasında 308/339 kodu zorunlu.
  - Zarf (envelope) kuralları: DESPATCHADVICE ve RECEIPTADVICE sayımı, muhasebat ve tmc posta kutusu kısıtları.
- EDM: bizdeki `istek-tipleri.json` kesik dökümdü (e-Fatura 215 tip); tam tanımda e-Fatura 406, e-İrsaliye 83 tip var, ortak tipler aynı.
