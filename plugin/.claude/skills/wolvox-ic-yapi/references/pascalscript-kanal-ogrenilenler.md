# Akınsoft Script (ismail BARAN) YouTube kanalından öğrenilenler

Kaynak: https://www.youtube.com/@pascalscript — 44 video, Wolvox 8/9 için Pascal Script örnekleri.
Yöntem: video başına 1–3 ekran karesi + video açıklaması. **Ses ve script kodu görülmedi**, bu yüzden
aşağıdakiler **ekrandan çıkarım**dır, hiçbiri Wolvox'ta denenmedi. Kendi cümlelerimle özetlendi.

## Yazarın kullandığı kalıplar (ekrandan görülen)
| Kalıp | Örnek video / ekran |
|---|---|
| Mevcut forma düğme/panel ekleme | İrsaliye Raporu'na "İrsaliye Birleştir"; Sipariş/Fatura Raporu'na "Fiyat Güncelle" paneli; Toplu İrsaliye Faturalandırma'ya "Tek Kalem Fatura Oluştur"; Sipariş Raporu'na "Toplu Sipariş Durum Değiştir" |
| Forma sekme ve onay kutusu ekleme | Cari kartında "Engelli Stoklar" ve "Depozito Hareketleri" sekmeleri; Cari Tanımları → Genel Bilgiler'de Durumu'nun yanında "Satışa İzin Verilmeyen Stokları Kontrol Et" kutusu; faturada "Depozito Stok Takibi" sekmesi |
| Script'ten çizilen küçük pencereler | Hissedar bilgileri, "En son satış bilgileri", pazarlamacı seçimi, günlük kur girişi, depo envanteri, "Lütfen bekleyiniz" |
| Ana menüye kendi menüsü | "Proje Takip" (proje kartı + 5 rapor), "Kurban Yönetimi" |
| Ek sütunlar | Fatura Raporu'nda ek tarih sütunları, Bakiyeler Listesi'nde son tahsilat/fatura/kâr-zarar (açıklamadan) |
| Dış bağlantılar | Hızlı Satış indiriminde Telegram botuna onay isteği; gün sonu iptal raporu e-posta; Excel'den fiyat/kâr marjı; piyasa kuru |
| Wolvox'un hazır özellikleri | Sayaç Tanımları (kasa transferi evrak no), Mail/SMS şablonları (servis fişi durum SMS), Özel Alanlar |

## Bizim kurallarımızla ilişkisi
- Bu kalıplar `ekran-ozellestirme.md` ve `asspack-uretme.md` içindeki yöntemlerle uyumlu görünüyor: düğme, grid, panel, script'ten form.
- **Çakışan kısıt:** Yazar "satışı durdur" tipi kontroller yapıyor (cari bazında yasaklı stok, e-fatura onay, sipariş fatura iptal).
  Bizim doğrulanmış bilgimize göre veri kümesi olaylarına `SetEventMethod` ile kanca takmak werp'ü çökertiyor ve native olayı eziyor
  (bkz. `ekran-ozellestirme.md` §dataset). Yazarın bunu nasıl yaptığı videolardan **anlaşılmadı**; Wolvox Script Tasarımcı'da
  Before/After kancası olarak tanımlayıp paketi dışa aktarmak (örnek paketi çözmek) gerekiyor.
- Veri tabanı yapısını değiştirmeden saklama için aday: `CARI_NOTLAR` (cari başına satır, `KODU` kolonu) — **denenmedi**.

## Video notları
- `kanal-notlari/baranet-finansal-kokpit.md`: Wolvox 9 Baranet Finansal Yönetim Kokpiti (1 dk 7 sn).
