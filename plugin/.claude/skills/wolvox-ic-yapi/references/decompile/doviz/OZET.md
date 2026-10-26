# Döviz (döviz bürosu / kur / kur farkı) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `K_DovizBurosuU` + `K_DovizKurGirisiU` + `F_KurFarkiU`. Ham `.c` bu klasörde.

## Çekirdek
- Döviz bürosu alım/satım hareketi (`K_DovizBurosuU`/`K_DovizBurosu2U`): müşteriden döviz al/sat, KASAHR+CARIHR.
- Kur girişi (`K_DovizKurGirisiU`): günlük kur tablosu (`DOVIZ`/`DOVIZ_KUR`).
- Kur farkı (`F_KurFarkiU`): dövizli cari/stok bakiyelerinde kur değişiminden doğan fark hareketi.

Kanıt: "Aktif dövize ait kur bulunamadı.", "Döviz birimini girmelisiniz.", "Öncelikle işlem tarihini girmelisiniz.",
"Döviz Bürosu hareket kaydı bulunamadı". Fiş öneki `WOO` görünüyor.

## Pratik
"Kur farkı hesapla" → `F_KurFarkiU` (bakiye × (yeni kur − eski kur)); "döviz al/sat" → döviz bürosu hareketi;
kur çözümü `SELECT ... FROM DOVIZ` (bkz. efatura/STRING-KANITI).
