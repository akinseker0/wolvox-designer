# Dizayn / FastReport (basılı rapor tasarımı) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 16 fonksiyon. `DizaynAnaU` + `AsFastRepositoryU`. Fatura/irsaliye vb. **basılı
çıktı** tasarımı (QuickReport/FastReport tabanlı). Ham `.c` bu klasörde.

## Çekirdek
- `AsFastRepositoryU`: değer depoları — `AddString`/`ExistsString`/`DeleteString`, `AddInteger`/`AddInt64`
  (+Exists/Delete). Rapor deposu anahtar-değer saklama (rapor tanımı/parametre repository).
- `DizaynAnaU`: `DsnStage1MoveQuery` / `DsnStage1DeleteQuery` (tasarım sorgu taşı/sil),
  `CommonProps`, `InspectorLines`, `Line` — tasarım yüzeyi property inspector + çizim.

## Önemli not (calc kolon sınırı)
Grid'e eklediğimiz **hesaplanmış kolonlar Excel/XML/yazdır/HTML'e geçiyor** ama ayrı FastReport `.arp`
raporlarına **geçmiyor** (rapor kendi SQL/alan setini kullanır). Basılı raporda ek alan isteniyorsa rapor
tasarımına (bu modül) alan eklenmeli ya da raporun SQL'i düzenlenmeli.

## Pratik
"Fatura çıktısına alan ekle" → Dizayn modülünde rapor tasarımı (grid calc kolonu yetmez); rapor deposu
`AsFastRepositoryU` anahtar-değerle yönetilir.
