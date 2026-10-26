# Teklif modülü — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 11 fonksiyon. Statik analiz; çalışma gözlenmedi. Ham `.c` bu klasörde.

## Sipariş/Fatura ile aynı iskelet; ENTEGRASYON öneki `TEK_`
Teklif de Fatura deseninin aynısı. Stok bakiyesi ortak `DmGenelU.FaturaStokBakiyeAl/Aktar/Goster`
rutinlerinden; hareket kaydı `TEK_` ENTEGRASYON önekiyle (string kanıtı: `"TEK_"`, `BLHRKODU`).

## Fonksiyonlar
| Fonksiyon | Adres | Rol |
|---|---|---|
| `K_TeklifU.HrkSatirFormulHesapla` | 0x1d2f788 | Satır formülü (AsDBEvaluator, Fatura ile aynı) |
| `K_TeklifU.GenelFormulHesapla` | 0x1d2f7f4 | Genel formül / ds yenile |
| `TK_TeklifF.HrkFormulHesaplaExecute` | 0x1d2f840 | Satır hesap tetikleyici |
| `TD_Teklif.TeklifStokAktar` | 0x1a191fc | STOKHR'ye (teklif stok hareketi) |
| `TD_Teklif.TeklifCariAktar` | 0x1a188c8 | CARIHR'ye (cari hareket) |
| `TD_Teklif.TeklifHareketTopla` | 0x1a19738 | Teklif hareket toplamı |
| `TK_TeklifF.StokBakiyeToplaA` | 0x1d2a9d0 | Stok bakiyesi (ortak DmGenelU; `VerilenTeklifMi`); öneki `TEK_` |
| `TK_TeklifF.HareketTopla` | 0x1d34570 | Hareket toplamı |
| `TK_TeklifF.CariBakiyeExecute` | 0x1d343c4 | Cari bakiye |
| `TK_TeklifF.FaturalandirExecute` | 0x1d371a4 | Teklifi faturaya/siparişe dönüştürme |
| `TK_TeklifF.KapatExecute` | 0x1d3406c | Teklif kapatma |

## Çıkarımlar
- `VerilenTeklifMi` ile verilen/alınan teklif ayrımı; yöne göre hareket.
- Satır hesabı Fatura ile aynı (AsDBEvaluator) → aynı calc bilgisi geçerli.
- Teklif → sipariş/fatura dönüşümü `FaturalandirExecute`.

## Pratik
"Teklif satırına ek hesap/kolon" → Fatura deseni; "teklif→fatura/sipariş" → `FaturalandirExecute`;
hareket önekini ayırt etmek için `ENTEGRASYON LIKE 'TEK_%'`.
