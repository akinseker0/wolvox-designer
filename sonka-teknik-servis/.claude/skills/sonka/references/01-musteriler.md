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

## Doğrulandı (canlı ekran): müşteri kartı /musteriler/<id>
- Başlık: müşteri adı (h1), altında "Müşteri No <no|—> · <müşteri grubu>"; sağ üstte "İşlem geçmişi" linki (/ayarlar/islem-gecmisi?musteri=<id> — denetim kaydı müşteri bazlı da süzülür).
- Bilgi ızgarası (5 satır): Müşteri No, Ad Soyad, Müşteri tipi (Bireysel/Kurumsal), GSM (tel: linki), Telefon 2, E-posta | Vergi Dairesi, Vergi No, TC Kimlik No, Müşteri grubu, Kayıt tarihi | İl, İlçe, Mahalle, Adres, Adres tarifi | Toplam iş emri, Son iş emri (tarih), Kalan alacak (₺), Cihaz sayısı, Notlar. Müşteri No boş olabilir ("—") → customerNo isteğe bağlı/sonradan atanır.
- Eylem şeridi: Müşteriyi Düzenle (/musteriler/<id>/duzenle), Yeni İş Emri (/is-emirleri/yeni?customerId=<id>), sayfa içi çapalar #is-emirleri #periyodik-bakim #projeler #gorevler #cihazlar #adresler, WhatsApp (wa.me/90<gsm>).
- Müşteri notları: tek satır textbox (örnek ipucu "çok titiz, randevuya mutlaka önceden arayın") + "Not ekle" (boşken pasif); liste "Henüz not yok". → CustomerNote { customerId, userId, text, createdAt }.
- İş emirleri tablosu (sıralanabilir sütunlar): İş emri no (link), Kayıt tarihi, Müşteri grubu, Planlanan tarih, Tutar, Yapılan işlemler (kalem/hizmet adları rozet), Durum (rozet: Merkez / Atanan / Tamamlanan ...), Kalan alacak; altta "n kayıt".
- Periyodik bakım kutusu: 4 bilgi kartı — Son bakım (tarih | "Kayıt yok / Bakım işi yapılmamış"), Sonraki bakım ("Planlanmamış / Açık hatırlatma yok"), Bakım periyodu ("10 ay — Hizmet ayarından gelir"), Toplam bakım (n; "n hatırlatma işe dönüştü"). Açık hatırlatma yoksa elle ekleme formu: Bakım tarihi (varsayılan bugün + periyot), Adres (müşteri adresleri; "Ana adres"), Not (ipucu "Müşteri Mart'ta istiyor"), "Hatırlatma ekle".
- Projeler: "Proje oluştur" (/projeler/yeni?musteri=<id>); tablo Proje (kod, ör. SNK-01), Başlangıç, Durum (Devam ediyor ...), Gelir, Gider, Kâr, Kalan alacak.
- Görevler ve hatırlatmalar: "Açık görevler" listesi (boşsa "Bu müşteri için açık görev yok.") + "Yeni görev / hatırlatma" formu: Ne yapılacak (varsayılan "Müşteriyi tekrar ara"), Kime (kullanıcı select, varsayılan "(ben)"), Ne zaman (datetime + hızlı düğmeler: 1 saat sonra, Yarın 10:00, 2 gün sonra, 1 hafta sonra), Not → "Görev ekle".
- Kiralamalar: "Kiralama sözleşmesi ekle" (/kiralama/yeni?musteri=<id>); boşsa "Kiralama sözleşmesi yok."
- Cihazlar: liste ("Cihaz yok") + form: Cihaz (yazılabilir combobox, ürünlerden seç ya da serbest yaz), Seri numarası (elle ya da "Otomatik üret") → "Cihaz ekle". → CustomerDevice { customerId, productId?, name, serialNo, source MANUAL|SALE, createdAt }.
- Adresler: liste — adres adı ("Ana adres"), kısa adres ("Kartal / İstanbul"), konum doğruluk etiketi ("İlçe düzeyinde (yaklaşık)"). "Haritadaki konum": Leaflet + OpenStreetMap haritası, iğne sürükle / haritaya tıkla → "Konumu kaydet" (değişiklik yoksa pasif). "Yeni adres ekle": Adres adı (ipucu "İş yeri, Yazlık, Annesinin evi"), İl (81) → İlçe → Mahalle (zincirli), Cadde, Sokak, Apartman adı, Bina no, Kat, Daire no, Adres tarifi → "Adresi ekle".
- Satışlar: "Satış yap" (/satis/yeni?customerId=<id>); tablo No, Ürünler, Toplam, Kalan, Satan.
- Faturalar (n): "Yeni e-Fatura" (/fatura/yeni); boşsa "Bu müşteriye kesilmiş e-Fatura yok."
- Arama kayıtları bölümü santral aktif değilken görünmüyor.
- Veri modeli: Customer { id cuid, customerNo?, name, type INDIVIDUAL|CORPORATE, companyTitle?, phone, phone2?, email?, taxOffice?, taxNo?, nationalId?, groupId (kendi firma = null/merkez, partner = partnerId), branchId, note?, createdAt }; CustomerAddress { customerId, label ("Ana adres" isPrimary), provinceId, districtId, neighborhoodId?, street (cadde), alley (sokak), buildingName, buildingNo, floor, apartmentNo, directions, lat?, lng?, geoPrecision, deletedAt? }.

## Doğrulandı (canlı ekran): /musteriler/sorgula liste
- Başlık "Müşteriler" + alt yazı; düğmeler: Harita (/musteriler/harita), Toplu SMS (/santral/sms?tur=toplu), Toplu ekle (Excel) (/musteriler/toplu), Yeni müşteri.
- Kutular: Toplam müşteri, Bireysel, Kurumsal, Alacak bakiyesi.
- Süzgeç: arama kutusu ("Ad, telefon, müşteri no veya adres ara...") + Ara; İlçe (yalnız müşterisi olan ilçeler), Müşteri grubu (kendi firma + partnerler), Müşteri türü; Temizle (süzgeç yokken pasif); "Excel (n)" (/musteriler/disa-aktar; n = süzülen sayı).
- Tablo (sıralanabilir): [Son işlemler açılır düğmesi], ID (müşteri no; link), Görünen ad (link), Telefon (+ "WhatsApp'tan yaz": hazır metin "Merhaba <ad>, <firma> olarak size ulaşmak istedik. Uygun olduğunuzda dönüş yapabilir misiniz? <firma> · <firma telefonu>"), İlçe, Müşteri grubu, İşlemler (Detay, Düzenle, Sil). Altta "n kayıt".
- "Son işlemler" satır açılımı (istemci tarafından ayrı istekle yüklenir, "Yükleniyor…"): "Müşterinin son n işlemi" tablosu (Tarih, No, Yapılan işlem, Teknisyen, Durum, Tutar); Müşteri notları; "İş emri notları (n) · açıklama, teknisyen notu, erteleme / iptal nedeni" (zaman · #iş no · yazan · not türü + metin); "Santral aramaları · gelen, giden, cevapsız ve görüşme notları".
- → İş emri notları ayrı bir tabloda türüyle tutuluyor: WorkOrderNote/WorkOrderEvent { workOrderId, userId, kind DESCRIPTION|TECH_NOTE|POSTPONE_REASON|CANCEL_REASON|..., text, createdAt }.

## Doğrulandı (canlı ekran): /musteriler/toplu ve /musteriler/harita
- Toplu ekle: başlık "Toplu müşteri ekle (Excel)" + "telefonu kayıtlı olanlar atlanır"; linkler Müşteriler, Örnek Excel (/musteriler/toplu/ornek). Dosya bırakma alanı ".xlsx"; beklenen sütunlar: Firma, Adı Soyadı, İletişim, İletişim 2., Adres, İlçe, il, Açıklama. Sonra önizleme + müşteri grubu seçimi + ekle (kılavuz).
- Harita: başlık "Müşteri haritası"; süzgeç İlçe, Müşteri grubu; "Haritada n kayıt" + grup renk göstergesi; Leaflet + OSM haritası; not: konumlar adresten otomatik bulunur, mahalle düzeyi yaklaşıktır, teknisyen "Buradayım, konumu kaydet" ile tam konumu yazar.
