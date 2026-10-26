# Barkod / Etiket — decompile (çözüldü)

werp.exe tam Ghidra analizi. `CreateBarkod` + `K_BarkodTipiU` + `AsQrDatamatrixBarcode` (8 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- `CreateBarkod`: barkod görseli üretimi (1D). `AsQrDatamatrixBarcode` (+`pBarcode2D`/`pQRCode`/`pDataMatrixEcc200`): 2D QR/DataMatrix.
- `K_BarkodTipiU`: barkod tipi tanımı (EAN13/Code128/QR...).
- Etiket basımı: barkod + stok bilgisi (ad/fiyat) etikete yerleştirilip yazdırılır (StBarC/StDbBarC bileşenleri).

## Çıkarım
Barkod üretimi tip bazlı; 2D kodlar ayrı motor (ReedSolomon/ECC200). Etiket tasarımı rapor/dizayn ile birleşir.

## Pratik
"Stok etiketi bas / QR üret" → `CreateBarkod` (1D) veya `AsQrDatamatrixBarcode` (2D) + etiket düzeni.
