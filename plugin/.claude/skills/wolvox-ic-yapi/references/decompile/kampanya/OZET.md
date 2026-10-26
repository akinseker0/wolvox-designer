# Kampanya / Promosyon — decompile (çözüldü)

werp.exe tam Ghidra analizi. 18 fonksiyon. `K_KampanyaU` + `K_PromosyonTanimU` + `F_PromosyonAnalizU`.
İndirim/hediye ürün kampanya kuralları (perakende). Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `KampanyaBulExecute` | Belgeye uygulanabilir kampanyayı bul |
| `IndirimStokEkle` / `IndirimCokluStokEle` | Kampanya indirimini stok satır(lar)ına uygula (tekli/çoklu) |
| `ClearStock` | Kampanya stoklarını temizle |
| `F_PromosyonAnalizU` | Promosyon analiz/raporu |

String: `İndirim`.

## Çıkarım
Kampanya tanımı (koşul + indirim/hediye) `PROMOSYON_*`/`KAMPANYA` tablolarında; belge sırasında `KampanyaBul`
uygun kampanyayı bulup `IndirimStokEkle` ile satırlara indirim/hediye ürün ekliyor.

## Pratik
"Al-götür / hediye ürün / kampanya indirimi" → kampanya tanımı + `KampanyaBul`+`IndirimStokEkle`;
belge satırına otomatik indirim bu akışla düşer.
