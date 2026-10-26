# Servis (servis fişi) — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 9 fonksiyon. Statik analiz. Ham `.c` bu klasörde.

## Fatura/İrsaliye ile aynı belge deseni (servis fişi)
Servis fişi de bir belge tipi; satır→STOKHR/CARIHR aktarımı aynı iskeleti kullanıyor.
Aktarım fonksiyonları `Fis*` önekli, düşük seviye yardımcılar İrsaliye ile ortak isimli.

| Fonksiyon | Adres | Rol |
|---|---|---|
| `TD_Servis.FisStokAktar` | 0x1e981b4 | Servis fişi satırlarını STOKHR'ye; `VrBarkoddanVaryantBul` (varyant), `BirimleriAktarToDs`, `DepoKullan`/`GecerliDepoBul`, `IskontoAktar`, `SetInvoiceDiscountRate`, `BirimleCarpBol` (birim çevrimi), lisans kontrol |
| `TD_Servis.FisCariAktar` | 0x1e96a30 | CARIHR'ye cari hareket |
| `TD_Servis.FisHareketTopla` | 0x1e994dc | Fiş hareket toplamı |
| `TD_Servis.StokHrkAktar` | 0x1e9d2f4 | Alt seviye STOKHR yazımı (İrsaliye deseni) |
| `TD_Servis.CariHrkAktar` | 0x1e9d49c | Alt seviye CARIHR yazımı |
| `TD_Servis.SeriNoHrkAktar` | 0x1e9e19c | Seri/lot hareketi |
| `TK_ServisF.HareketTopla` | 0x1e83f9c | Form seviyesi hareket toplamı |
| `TK_ServisF.FaturalandirExecute` | 0x1e8b7b0 | Servis fişini faturaya dönüştürme |
| `TK_ServisF.ServisRandevuKapat` | 0x1e86080 | Servis randevu kapatma |

## Çıkarımlar
- Servis fişi stok/cari aktarımı Fatura/İrsaliye ile aynı çekirdek (varyant+birim+iskonto+depo); fark `Fis*` giriş noktaları.
- Servis→fatura dönüşümü `FaturalandirExecute`. Randevu entegrasyonu `ServisRandevuKapat`.
- ENTEGRASYON öneki servis için ilgili prefix (SRV_/SERVIS_ — hareket kaydında doğrulanır).

## Pratik
"Servis fişine ek kolon/hesap" → Fatura deseni (varyant/birim/iskonto aynı); "servis→fatura" → `FaturalandirExecute`;
"servis fişi stok/cari nasıl işliyor" → `FisStokAktar`/`FisCariAktar`.
