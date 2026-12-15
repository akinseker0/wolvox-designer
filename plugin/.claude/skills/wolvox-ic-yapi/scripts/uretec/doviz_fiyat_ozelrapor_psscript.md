# Döviz Fiyat Raporu — özel rapor kurulumu

Önceki sürümdeki yapıştırma metinleri yanlış ekrana göre yazılmıştı, kaldırıldı. Teknik açıklama:
`references/ozel-rapor-psscript.md`. Kaynak: `doviz_fiyat_ozelraporgen.py`.

## Kurulum
1. `doviz_fiyat_ozelrapor.asspack` dosyasını Script Paket İşlemleri'nden içe aktar.
2. Wolvox'u kapatıp aç.
3. Özel Raporlar listesinden **Döviz Fiyat Raporu**'nu aç, **Filtrele**'ye bas.

Durum (2026-12-15): rapor Wolvox'ta açıldı. Veri olmadığı için aşağıdaki 2-5 henüz denenmedi.

## İlk deneme (önce demo şirkette veya yedek aldıktan sonra)
1. Pencere hatasız açılıyor, solda kutular görünüyor mu?
2. Filtrele listeyi dolduruyor mu?
3. Sütun başlığına basınca sıralanıyor mu?
4. "Seç" sütununda [X] görünüyor, tıklayınca değişiyor mu?
5. Tek satır seçiliyken "Seçilenleri Güncelle" onay sorup yalnız o fiyatı değiştiriyor mu?

Güncelleme `STOK_FIYAT.FIYATI` alanına yazar. Yalnız önerilen fiyat şimdikinden yüksekse satır seçilebilir.
