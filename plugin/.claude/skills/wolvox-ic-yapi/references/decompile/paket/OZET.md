# Script paketi export/import formatı (#5) — müşteriye aktarım

werp.exe tam Ghidra analizi. `K_ScriptExportU.BtnDisariAktarClick` (= `Export_DisariAktar`) akışı çözüldü.
Bu, Designer'daki export/import'un **gerçek Wolvox paket formatına** dayanması için gereken bilgidir.
Statik analiz; çalışma gözlenmedi ama çağrı zinciri net. Ham `.c` bu klasörde.

## EXPORT akışı (`Export_DisariAktar`, 0x108c7d8)
Seçili script'ler + ilişkili tablo/store'lar toplanıp **şu boru hattından** geçip dosyaya yazılıyor:

1. **Doğrula**: `DsKontrol`, `ScriptCheckState`, `ScripAciklamaKontrol`; boşsa "Aktarılacak script bulunamadı." / "Paket adı."
2. **Serialize**: `ScrDataStorageU.StreamString` / `LoadStringToScrDataStorage` + `TADDataSet.SaveToStream`
   → script store'ları (ve `TABLO=` önekli tablo bölümleri) tek string'e.
3. **Sıkıştır**: `AsScriptGenelU.ZCompressString` (zlib).
4. **Şifrele**: `AsGenelU.TAsGenelCmp.MadSifrele(data, password)` (madCrypt; çekirdek `madCrypt` unit 0x7de304/0x7de58c).
5. **Base64**: `OverbyteIcsMimeUtils.Base64Encode` **iki kez** (önceki "base64×2" gözlemiyle birebir).
6. **Yaz**: `TStringStream` → `SaveToFile` (hedef `TOpenDialog` dosya adı). `GetWindowsCurrentUser` damgası.

**Paket imzası (magic):** `{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}` (dosyada iki kez — bölüm ayracı/tip).
**Koruma seviyesi:** `ComboBoxKorumaDataChange` (`Export_KorumaChange`) — paketin koruma/şifre modunu seçer.

## IMPORT (tersi — `F_ScriptItemU.PaketAktar` / `LoadStringToScrDataStorage`)
```
Base64Decode ×2  ->  MadSifreCoz(data, password)  ->  ZDecompressString  ->  LoadStringToScrDataStorage
                                                                              -> store'lar SIRKET.FDB.SCRIPT'e
```
- `MadSifreCoz` (0x1721250) = `MadSifrele`'nin tersi (aynı password).
- `ZDecompressString` (0x17224e0) = `ZCompressString` tersi.
- `StreamDecompression` (0x1721148) = stream varyantı.

## Depolama modeli (`ScrDataStorageU`)
Store türleri: `TScriptStores` (script metinleri), `TDataStores` (veri), `TScriptEventStores` (olay eşlemeleri),
`TFormEventStores` (form olayları), `TParams`/`TCompanys` (parametre/şirket). Paket bunların serialize'ı.
Kalıcı yer: `SIRKET.FDB.SCRIPT` (DB'de, yukarıdaki encode ile).

## Designer export/import için sonuç (pratik)
Designer'ın ürettiği tasarımı **gerçek Wolvox'a aktarılabilir paket** yapmak için:
- **Export**: tasarım store'larını yukarıdaki sırayla (serialize → zlib → madCrypt → base64×2) paketle, `{AE4BA909-...}` imzası + `TABLO=` bölümleriyle.
- **Import**: Wolvox'un kendi "Paket Aktar"ı bu formatı okur; Designer aynı formatı üretirse müşteri Wolvox'unda sorunsuz içe alınır.
- Şifre/koruma: `MadSifrele` password'ü koruma seviyesine bağlı (`Export_KorumaChange`); korumasız paket için boş/sabit password.

> Not: `MadSifrele`/`MadSifreCoz` çekirdek algoritması `madCrypt` unit'inde (0x7de304 anahtar, 0x7de58c dönüşüm);
> birebir aynı paket üretmek için o iki fonksiyon da çözülmeli (gerekirse sıradaki adım).
