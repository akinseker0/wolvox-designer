# Depo transfer + İthalat — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 7 fonksiyon. Statik analiz. Ham `.c` bu klasörde.

## Depo transferi / lokasyon
- `K_DepoTransferiU` (TK_DepoTransferiF): depolar arası stok transferi — çıkış deposundan STOKHR çıkış + giriş deposuna STOKHR giriş (iki hareket). `GetFormDurumu` form durumu.
- `K_DepoLokasyonHrU.HrkAc` / `VarObjAyar` (0x2284274 / 0x2284208): depo **lokasyon** (raf/koridor) hareketini açar; varyant nesnesi ayarlar. Lokasyon bazlı stok için `DEPO_LOKASYON*` tabloları.
- Stok hareketi çekirdeği Stok modülüyle ortak (bkz. stok/OZET.md; `BLDEPOTRS_KODU` transfer ayracı, stok SUM'da bu alan NULL kontrolü vardı).

## İthalat (masraf dağıtımı = asıl değer)
İthalat girişi, ithalat masraflarını (navlun, gümrük, sigorta...) ithal edilen stoklara **dağıtarak** maliyet oluşturur.
Dağıtım **şema/alan** seviyesinde yönetiliyor:
- `DAGITIM_SEKLI` — dağıtım yöntemi (miktara / tutara / ağırlığa göre).
- `ITHALAT_TUMUNE_DAGIT` — "tümüne dağıt" (Evet/Hayır).
- `DAGITIM_BLFHKODLARI` — gideri hangi fatura satırlarına (BLFHKODU) dağıtacağı.
- `IthalatAc` (0x21a6494): ithalat giriş belgesini açar.
- `GiderDagitimBLFH`/`DagitimSekli`/`TumuneDagit`: dağıtım alanlarının görüntü/seçim mantığı (GetText).

## Çıkarımlar
- Depo transferi = çift STOKHR hareketi (çıkış/giriş), `BLDEPOTRS_KODU` ile eşlenir; lokasyon ayrı HR tablosu.
- İthalat maliyeti = masraf kayıtları `DAGITIM_SEKLI`'ne göre stok satırlarına paylaştırılıp stok maliyetine eklenir.
- Her ikisi de alt seviyede ortak stok hareket/maliyet makinesini kullanır.

## Pratik
"Depolar arası transfer" → iki STOKHR hareketi + `BLDEPOTRS_KODU`; "ithalat masrafını stoka yükle" → `DAGITIM_SEKLI` + `DAGITIM_BLFHKODLARI` (gider→fatura satırı→stok maliyeti).
