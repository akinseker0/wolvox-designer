# Stok maliyet/fiyat/limit — decompile bulguları (1. tur)

werp.exe (Wolvox 26.04.03) REA/Ghidra, statik analiz. 10 fonksiyon denendi; 4 başarılı, 6 "invalid_request"
(indirect/vtable fonksiyonları — hızlı snapshot'ta keşfedilmedi; TAM ANALİZ retry'ında çözülecek).

## Başarılı (4)
| Fonksiyon | Adres | Rol | Boyut |
|---|---|---|---|
| `TD_Stok.StokHareketToplaDB` | 0x1e56c7c | **Stok hareket toplamı (DB üzerinden)** — miktar/maliyet birikimi | 6.6 KB |
| `TD_Stok.StokFiyatBul` | 0x1e57634 | Stok fiyatı bulma/çözme | 3.4 KB |
| `FiyatEkle` | 0x1cee77c | Fiyat ekleme | 4.1 KB |
| `TD_Stok.LimitHareketTopla` | 0x1e5e374 | Limit/sipariş hareket toplamı | 16.3 KB |

## Başarısız (6) — TAM ANALİZ ile yeniden
StokHareketTopla (0x1e565d0), FiyatOlustur (0x1cee930), SeriNoBakiyeBul (0x1e5dda4),
LimitKontrol (0x1e5f220), DepoHareketTopla (0x1e57d98), SeriNoLimitKontrol (0x1e61650).
Bunlar vtable üzerinden çağrılan yardımcılar; `REA_GHIDRA_DISABLED_ANALYZERS` kapalıyken bulunamadı.

## Çıkarımlar
- Stok bakiyesi/maliyeti STOKHR üzerinden toplanıyor; `StokHareketToplaDB` asıl birikim.
  (FIFO/ortalama maliyet ayrıntısı bu fonksiyonun gövdesinde + başarısız olanlarda olabilir — retry sonrası netleşir.)
- Fiyat çözümü `StokFiyatBul` (fiyat listesi/kademe mantığı buraya bağlı).

## Pratik sonuç
"Stok bakiyesi/maliyeti göster" → STOKHR SUM; "fiyat kuralı" → StokFiyatBul referansı.

## 2. tur — başarısız 6 fonksiyon (force-decompile ile ÇÖZÜLDÜ)
1. turda "invalid_request" veren 6 fonksiyon, Ghidra'da adreste **fonksiyon zorla oluşturularak** çözüldü,
`werp.map` + string ile zenginleştirildi. Ham `.c` bu klasörde.

| Fonksiyon | Adres | Ne yapıyor (statik) |
|---|---|---|
| `TD_Stok.StokHareketTopla` | 0x1e565d0 | **Stok giriş/çıkış toplamı**: `SELECT SUM(SAYIYUVARLA(KPB_GMIK,n)) , SUM(KPB_CMIK), SUM(KPB_GTUT), SUM(KPB_CTUT) FROM STOK S, STOKHR SH WHERE S.BLKODU=SH.BLSTKODU AND (S.BLKODU=? OR S.ANA_STOKKODU=?) AND BLDEPOTRS_KODU IS NULL AND SH.SILINDI=0 AND DEVIR=?` (+döviz/şube). **Varyant ana_stokkodu dahil**, transfer/silinmiş hariç. |
| `K_StokU.FiyatOlustur` | 0x1cee930 | Fiyat kademesi oluşturma: `SELECT * FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=1 (alış) / =2 (satış) ORDER BY FIYAT_NO`; "SATIŞ/ALIŞ FİYATI -1..4" kademeleri; `GelismisSatisFiyatiKullan`; `FiyatEkle`. |
| `TD_Stok.SeriNoBakiyeBul` | 0x1e5dda4 | **Seri/lot bakiyesi — `SERINOBAKIYEBUL` stored proc**. FB: `SELECT * FROM SERINOBAKIYEBUL(:P1,:P2,:P3)` · MSSQL: `EXEC SERINOBAKIYEBUL :P1,:P2,:P3` (iki ayrı SQL, çift backend!); şube+depo parametreli. |
| `TD_Stok.LimitKontrol` | 0x1e5f220 | Stok limit kontrolü: `BAKIYE_UYARI`,`MIKTAR_MINIMUM/MAXIMUM`,`TUTAR_TURU` (depo bazlı); `LimitHareketTopla`+`LimitLocate`+`StokLimitleriniAyarla`; limit aşılırsa `FormGosterModal`/`Abort`. |
| `TD_Stok.DepoHareketTopla` | 0x1e57d98 | Depo bazlı toplam: `AND (S.ANA_STOKKODU=%s OR S.STOKKODU=%s)`; `TDepoGenel.ExecuteDepoEnvanteri` (depo envanteri). |
| `TD_Stok.SeriNoLimitKontrol` | 0x1e61650 | Seri/lot giriş-çıkış limiti: `SeriLotGirisKontrol`/`SeriLotCikisKontrol`; aşılırsa `Abort`. |

Pratik: "stok bakiye/devir SUM" → `StokHareketTopla`; "fiyat kademesi" → `FiyatOlustur`+`STOK_FIYAT_TANIM`; "seri/lot bakiye" → `SeriNoBakiyeBul` (FB/MSSQL ayrı SQL); limit → `LimitKontrol`.

## Yöntem notu (değerli)
Bu 6'sı + İrsaliye/Cari'deki 7'si **vtable'dan çağrılan Delphi metodları** olduğu için otomatik analiz (hızlı ya da tam) onları fonksiyon olarak oluşturmuyordu. Çözüm: Ghidra'ya `-noanalysis` ile import edip **adreste `createFunction` ile zorla oluşturup** decompile etmek (~1 dk, 13 fonksiyon). Proje kaydedildi → sonraki modüller (e-Fatura/Sipariş/Teklif) için aynı yöntem anında çalışır. Script: `ghscripts/ForceDecompile.java` + `enrich.py`.
