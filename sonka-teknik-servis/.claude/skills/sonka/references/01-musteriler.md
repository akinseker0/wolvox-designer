# Müşteriler
Yol: /musteriler/sorgula (liste), /musteriler/yeni, müşteri kartı /musteriler/<id> (sekme olarak açılır).
Liste üstü: Harita, Toplu SMS, Toplu ekle (Excel), Yeni müşteri. Kutular: toplam/bireysel/kurumsal sayısı, alacak bakiyesi.
Süzgeç: serbest arama (ad, telefon, müşteri no, adres parçası; anlık), İlçe, Müşteri grubu (kendi firma | partner firma), Müşteri türü (Bireysel/Kurumsal), Temizle. Satır: Detay, Sil. Excel (n) => süzülmüş listeyi indirir (ayrı yetki).
Yeni müşteri alanları: Ad soyad/unvan*, Müşteri grubu* (bilerek boş gelir), Telefon, İkinci telefon, E-posta, Kurumsal müşteri (onay) + Firma unvanı, Adres (il, ilçe, mahalle, cadde/sokak, bina, daire, adres tarifi), Vergi/kimlik (isteğe bağlı), Müşterideki cihaz (serbest/listeden; mağaza satışında otomatik eklenir). Kaydet: "Müşteri kaydet". Mükerrer telefon/ad uyarısı (kırmızı = aynı telefon başka müşteride).
Müşteri kartı: üst bilgi (müşteri no, ad, tip, telefonlar, vergi, grup, adres, toplam iş emri, kalan alacak, cihaz sayısı; alacak varsa sarı uyarı). Düğmeler: Müşteriyi Düzenle, Yeni İş Emri, İş Emirleri, Periyodik Bakım, Görevler, Cihazlar, Adresler, WhatsApp. Bölümler: Müşteri notları (yazan+zaman; yalnız sistem yöneticisi düzeltir/siler), Arama kayıtları (santral+yetki), İş emirleri, Periyodik bakım, Görevler ve hatırlatmalar, Kiralamalar, Satışlar, Projeler, Faturalar.
Cihaz: ad + seri no (elle / Otomatik üret) -> Cihaz ekle. Ek adres: Adres adı (İş yeri, Yazlık) + adres -> Adresi ekle. Harita konumu: iğne sürükle -> Konumu kaydet (teknisyen yol tarifi buna göre).
Toplu ekle: Örnek Excel indir -> doldur -> önizleme -> müşteri grubu seç -> "... müşteriyi ekle"; kayıtlı telefonlar atlanır.
Silme: Sil -> "Evet, kalıcı olarak sil"; cihaz, adres, bakım hatırlatma, görev birlikte silinir. İş emri/satış kaydı olan müşteri silinemez (kasa/hakediş bütünlüğü).
Yetkiler: müşteri ekle/düzenle, sil, Excel, cihaz/adres sil ayrı yetkiler. Silinen adrese bağlı eski işler adresi göstermeye devam eder (adres işe kopyalanıyor / soft-delete).

## Doğrulandı (canlı ekran): /musteriler/yeni formu
- Bölüm "Müşteri": Ad soyad / unvan (metin), Müşteri grubu (select: firmanın kendisi + partnerler; zorunlu seçim), Telefon, İkinci telefon (05xxxxxxxxx biçimi), E-posta, [x] Kurumsal müşteri.
- Bölüm "Adres": İl (81 il select, varsayılan firma ili), İlçe (ile bağlı select), Mahalle (ilçeye bağlı select, ilçe seçilmeden kapalı), Cadde, Sokak, Apartman adı, Bina no, Kat, Daire no, Adres tarifi (textarea).
- Bölüm "Vergi / kimlik" (isteğe bağlı): Vergi numarası, Vergi dairesi, TC kimlik no.
- Bölüm "Cihaz (isteğe bağlı)": Müşterideki cihaz — yazılabilir combobox (ürün listesinden seç ya da serbest marka/model yaz; başka firmanın cihazı olabilir). Mağaza satışında cihaz müşteriye otomatik eklenir.
- Bölüm "Not": textarea. Buton: "Müşteri kaydet".
- Üst çubukta "Kılavuz" bağlantısı sayfaya göre ?sayfa=/musteriler/yeni parametresiyle ilgili konuya gider (bağlamsal yardım).
- Açık sayfalar sekme çubuğu (tablist "Açık sayfalar"): gezilen her sayfa sekme olarak kalır, kapatılabilir (çok sekmeli çalışma alanı).
