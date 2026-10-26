# İK / Teknik Destek — decompile (çözüldü)

werp.exe tam Ghidra analizi. `K_TeknikDestekU` + `F_GrafikU` + `AsGrafikU` (6 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- Teknik destek kaydı (`K_TeknikDestekU`): müşteri destek talepleri/çağrı takibi.
- Grafik (`F_GrafikU`/`AsGrafikU`): analiz grafikleri (TeeChart tabanlı) — satış/stok/cari trend grafikleri.
- Yapılandırma `.ini` dosyasından (kanıt: `.ini`).

## Çıkarım
İK modülü bu derlemede dar (personel yetki ayrı `yetki/` modülünde). Teknik destek + grafiksel analiz ağırlıklı.
Grafikler rapor verisini TeeChart ile görselleştirir.

## Pratik
"Grafiksel analiz" → `AsGrafikU` (TeeChart); "destek talep takibi" → `K_TeknikDestekU`. Personel yetki için → `yetki/`.
