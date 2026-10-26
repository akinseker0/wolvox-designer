# Finans (Kasa / Banka / Çek-Senet) — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 16 fonksiyon. Statik analiz. Ham `.c` bu klasörde. Dosya önekleri:
`K_K_`=Kasa (K_KasaHrkU), `K_B_`=Banka (K_BankaHrkU), `D_B_`=Banka (D_BankaU),
`K_C_`/`D_C_`=Çek/Senet (K_CekSenetU/D_CekSenU).

## Bakiye
- `K_BankaHrkU.BankaBakiyeHesapla` (0x1b96b74): BANKAHR üzerinden SQL kurar (`GetSQL`+`SQLTarihCevirQ`+`KPBSimge`+`Format`),
  `Open`/`Close` ile borç/alacak toplar (tarih filtreli, KPB simgeli). Kasa/cari bakiye deseniyle aynı mantık.
- `D_B_BankaBakiyeHesapla` (0x1ed7d3c): dataset varyantı (bu adreste force-create olmadı; form varyantı yeterli).

## Transfer (kasa↔banka↔kasa)
- `K_KasaHrkU`: `TransferObjAyar` (0x1b9fc3a4), `TransferHareketiDegistir` (0x19fb868), `TransferHareketiSil` (0x19fc254),
  `BankaTransferKontrol` (0x19fb4b0), `KurAktar` (0x19fab48).
- `K_BankaHrkU`: `KasaTransferKontrol` (0x1b93938), `TransferHrkSil` (0x1b96180), `KurAktar` (0x1b93b8c).
→ Transfer iki hareket (çıkan/giren) olarak KASAHR/BANKAHR'ye yazılır; `KurAktar` döviz kuru farkını işler; silme ikisini birden siler.

## Çek / Senet
- `D_CekSenU.GetTahsilTipi` (0x1bb9d7c): tahsil tipi ("...tahsili" string'i) — tahsilat/ödeme/ciro/teminat ayrımı.
- `D_CekSenU.ExecuteKismiOdemeQuery` (0x1bbfb1c): **kısmi ödeme** sorgusu (çek/senet parçalı tahsilat).
- `D_CekSenU.GMTempeAktar` (0x1bb95d4): çek/senet hareketini **Genel Muhasebe** temp'e aktarır.
- `K_CekSenetU.KurAktar` (0x1bb38c4): döviz kuru.

## Çıkarımlar
- Kasa=KASAHR, Banka=BANKAHR, Çek/Senet=CEKHR hareket tabloları; bakiye = ilgili HR tablosunda borç/alacak SUM (tarih/şube/döviz filtreli).
- Transferler çift kayıt (ENTEGRASYON ile eşlenir); kur farkı ayrı `KurAktar`.
- Çek/senet tahsilat tipi + kısmi ödeme + GM entegrasyonu ayrı fonksiyonlarda.

## Pratik
"Kasa/banka bakiyesini şöyle göster" → `BankaBakiyeHesapla` SQL deseni (HR tablosu SUM); "kısmi çek tahsilatı" → `ExecuteKismiOdemeQuery`;
"çek muhasebeye nasıl geçiyor" → `GMTempeAktar`.
