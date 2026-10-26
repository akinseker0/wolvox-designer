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

## EK (decompile ile kesinleşti): şifreleme = BLOWFISH
madCrypt çekirdeği decompile edildi (`references/decompile/crypt`'e alınabilir):
- `mc_SetPassword` (0x7de00c) = **Blowfish anahtar programı**: 18'lik P-array + 4×256 S-box (standart pi init),
  key cyclic XOR, sonra (0,0) bloğunu tekrar şifreleyerek P/S doldurma — birebir Blowfish schedule.
- `mc_crypt2dwords` (0x7ddc4c) = **16-round Blowfish Feistel** (F = ((S0[a]+S1[b]) xor S2[c]) + S3[d]).
- `mc_Encode`/`mc_Decode` (0x7de454/0x7de5e8) = **standart base64** (alfabe `ABC...abc...`).
- Sarmalayıcı `MadSifrele(data,key)` = Blowfish-encrypt(data,key) + base64; `MadSifreCoz` = tersi.

### Paket encode/decode (kesin)
`StreamString` = zlib (`StreamCompression`) → `MadSifrele` (Blowfish+base64).
`LoadStringToScrDataStorage` = `MadSifreCoz` (base64-decode + Blowfish-decrypt) → `StreamDecompression` (zlib).
PAKET_DATA = base64( MadSifrele(...) ) → yani dışta ekstra base64 var: **base64 × 2 → Blowfish → zlib → ScrDataStorage**.
Şifre (Blowfish key) StreamString/LoadString'e **dışarıdan** geçer (çağıranda sabit; KORUMA=0 için global).
Örnek: `SIRKET.FDB.SCRIPT` 'deneme' paketi inner = 832 bayt (8'in katı = Blowfish blok).

### Kalan (oto-yükleyici için)
- Blowfish key'i kesinleştir: ya madCrypt Blowfish'i decompile'dan BİREBİR reimplement et (endian/SwapDword dahil),
  ya da çalışan werp/kontrolpanel'de `mc_SetPassword`'ü Frida ile hook'layıp key'i canlı yakala.
- Serialization (ScrDataStorage string düzeni) çözülen örnekten okunacak.
- Kurulum: SIRKET.FDB.SCRIPT'e satır (PAKET_DATA + KORUMA=0) — **önce yedek**, Wolvox kapalı, kopyada test.
