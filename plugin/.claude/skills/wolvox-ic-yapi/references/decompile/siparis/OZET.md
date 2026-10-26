# Sipariş modülü — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 7 fonksiyon. Statik analiz; çalışma gözlenmedi. Ham `.c` bu klasörde.

## EN ÖNEMLİ: Fatura/İrsaliye ile aynı iskelet + paylaşılan merkez
Sipariş, Fatura/İrsaliye deseninin aynısını kullanıyor **ve** stok aktarım/bakiye mantığı
`DmGenelU`'daki **ortak** rutinlere devrediliyor (Fatura/İrsaliye/Teklif ile paylaşımlı):
`DmGenelU.FaturayaStokAktarTemelBilg`, `FaturaStokBakiyeAl` / `FaturaStokBakiyeAktar` / `FaturaStokBakiyeGoster`.

## Fonksiyonlar
| Fonksiyon | Adres | Rol |
|---|---|---|
| `K_SiparisU.HrkSatirFormulHesapla` | 0x25107f0 | Satır formülü → `AsDBEvaluator.Calc` (Fatura ile aynı evaluator) + `SetSHHrkFormul` |
| `TD_Siparis.SiparisStokAktar` | 0x1b30ad4 | STOKHR'ye stok hareketi; `AlinanSiparisMi` (alınan/verilen), birim çevrimi, `FaturayaStokAktarTemelBilg` |
| `TD_Siparis.SiparisCariAktar` | 0x1b2fb00 | CARIHR'ye cari hareket |
| `TD_Siparis.SiparisHareketTopla` | 0x1b31234 | Sipariş hareket toplamı |
| `TK_SiparisF.StokBakiyeToplaA` | 0x250a410 | Stok bakiyesi: `FaturaStokBakiyeAl/Aktar/Goster` (ortak), `DepoKullan`, `AlinanSiparisMi` |
| `TK_SiparisF.FaturalandirExecute` | 0x251fbb4 | Siparişi faturaya dönüştürme |
| `TSiparisERP.FormGosterSiparisTeslim` | 0x1b35ab4 | Teslim (delivery) formu |

## Çıkarımlar
- Alınan vs verilen sipariş ayrımı `AlinanSiparisMi` ile; yöne göre STOKHR/CARIHR yönü değişir.
- Satır hesabı Fatura ile birebir (AsDBEvaluator) → Fatura calc bilgisi Sipariş'e uygulanabilir.
- Faturalandırma `FaturalandirExecute`; teslim ayrı form. ENTEGRASYON öneki sipariş için `SIP_` (bkz. veritabani.md kuralı).

## Pratik
"Sipariş satırına ek hesap/kolon" → Fatura ile aynı AsDBEvaluator deseni; "sipariş→fatura" → `FaturalandirExecute`;
"stok bakiye/rezerv" → `StokBakiyeToplaA` + ortak `DmGenelU.FaturaStokBakiye*`.
