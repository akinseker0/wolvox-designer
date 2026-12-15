# Müşteri istek listesi: karşılaştırma özeti (2026-12-15)

Müşterinin Excel listesi `musteri-istekleri.md`'de (13 başlık, 337 madde, her madde numaralı).
Her madde koddan kontrol edildi. Ayrıntılı tablolar:
`karsilastirma-1-4.md` · `karsilastirma-5-6-12-13.md` · `karsilastirma-7-9.md` · `karsilastirma-10-11.md`.

| # | Başlık | Madde | Var | Yarım | Yok |
|---|---|---|---|---|---|
| 1 | Cari hesap | 22 | 4 | 9 | 9 |
| 2 | Banka | 19 | 8 | 7 | 4 |
| 3 | Kasa | 6 | 3 | 1 | 2 |
| 4 | Çek / senet | 17 | 13 | 3 | 1 |
| 5 | Kredi kartı ve POS | 20 | 1 | 2 | 17 |
| 6 | Fatura ve e-belge | 40 | 16 | 13 | 11 |
| 7 | Stok ve depo | 41 | 16 | 14 | 11 |
| 8 | Satış ve teklif | 33 | 8 | 6 | 19 |
| 9 | İrsaliye ve sevkiyat | 21 | 0 | 4 | 17 |
| 10 | Teknik servis ve bakım | 45 | 19 | 19 | 7 |
| 11 | Proje | 31 | 12 | 10 | 9 |
| 12 | Gelir ve gider | 24 | 10 | 7 | 7 |
| 13 | Personel | 18 | 0 | 10 | 8 |
| | **Toplam** | **337** | **110** | **105** | **122** |

## Yapım sırası

Ortak altyapı önce, sonra listenin kendi sırası. Her bölüm bitince `claude/musteri-istekleri` dalına push edilir.

0. Ortak altyapı: kayıtlara dosya / görsel ekleme, masraf merkezi ve gider kategorisi, hareketlerde işlem tarihi ve para birimi.
1. Cari: yetkili kişiler, karta özel vade / iskonto / döviz, personel carisi, devir, makbuz, virman, kapama (açık / kapalı), kur farkı, borç / alacak / vade / yaşlandırma listeleri, mutabakat, ekstre Excel / PDF / WhatsApp.
2-3. Banka ve kasa: hesap türleri ve alt hesap, kredi takibi, masraf / komisyon / faiz fişi, döviz alış satış, banka ve kasa makbuzu, resmi / gayriresmi kasa, raporlar.
4. Çek / senet: teminat, görsel, vade takvimi, bordro yazdırma.
5. Kredi kartı ve POS: şirket kartları, limit, ekstre, taksit, POS komisyonu ve valör, raporlar.
6. Fatura: döviz, tevkifat, istisna, ihracat, kur farkı faturası, genel iskonto, proje / masraf merkezi, KDV raporu, XML / PDF saklama.
7. Stok: stok türü, birim dönüşümü, seri / lot, min / max, depo türü ve raf, rezervasyon, fire, fiyat geçmişi, hareketsiz stok.
8. Satış ve teklif: fiyat listeleri, teklif revizyonu ve dövizi, satış siparişi (teslim tarihi, rezervasyon, avans, kısmi sevk, irsaliye / fatura dönüşümü).
9. İrsaliye ve sevkiyat: irsaliye modeli, araç / sürücü, teslimat bilgisi ve belgesi, raporlar.
10. Teknik servis: cihaz kartı genişletme, garanti, öncelik, randevu saati, imza, bakım sözleşmesi, maliyet / kârlılık.
11. Proje: proje kartı, bütçe, aşamalar, belgelere proje bağlantısı, satın alma siparişi, hakediş, avans.
12. Gelir ve gider: kategoriler, bütçe, düzenli kayıt, projeye dağıtma, raporlar.
13. Personel: personel kartı, maaş, avans, masraf, prim, mesai, izin, zimmet, raporlar.

Dış servis isteyen maddeler (WhatsApp ile gönderim, e-posta, e-İrsaliye, banka ekstresi, SMS) entegrasyon noktasına kadar yazılır,
ayarları eklenir ve e-Fatura gibi PASİF bırakılır.
