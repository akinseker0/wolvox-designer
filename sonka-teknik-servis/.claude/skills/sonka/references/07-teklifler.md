# Teklifler -> /teklifler, /teklifler/yeni, /teklifler/<id>
Logolu PDF fiyat teklifi. Liste: arama (teklif no, müşteri, konu, telefon), Durum süzgeci (Taslak | Gönderildi | Kabul edildi | Reddedildi), satırda PDF indirme simgesi.
Oluşturma: Müşteri (kayıtlı ara: ad/tel/no) veya elle: Müşteri/firma adı, Telefon, Adres, Vergi dairesi/no. Teklif: Konu, Geçerlilik tarihi, Fiyatlar (KDV dahil | KDV hariç). Ürün ve hizmetler: "Kayıtlı ürün ekle..." arama, "Özel satır" (serbest ad). Satır: Adet, Birim, Birim fiyat, KDV, İnd. % ; sıralama okları, çöp. Notlar ve koşullar (PDF altı), Genel indirim (TL). -> "Teklifi oluştur" -> teklif sayfası + PDF önizleme.
Teklif sayfası: PDF indir, Mail gönder (alıcı + mesaj; PDF ekli; Taslak -> otomatik Gönderildi; adres müşteri kartına kaydedilebilir), WhatsApp (hazır mesaj; PDF elle eklenir), Düzenle ("Kaydet ve PDF'e git"). Durum kutusu: 4 düğme. "Teklifi sil" (yetki). Teklif satışa/iş emrine otomatik dönüşmez.
Satırdaki fiyat ürün kartını değiştirmez. SMTP yoksa "E-posta gönderimi henüz kurulmadı".

## Doğrulandı (canlı ekran): /teklifler/yeni ("Teklif oluştur")
- Başlık açıklaması: müşteri seç, kayıtlı ürün ya da özel satır ekle, fiyatı değiştir; kaydedince logolu PDF hazırlanır. Sağ üstte "Tekliflere dön".
- Kart "Müşteri": "Kayıtlı müşteri ara (ad, telefon, müşteri no)..." + kayıtlı değilse elle: Müşteri / firma adı, Telefon, Adres (tek satır), Vergi dairesi / no (tek alan, isteğe bağlı).
- Kart "Teklif": Konu (placeholder "Örn. Su arıtma cihazı teklifi"), Geçerlilik tarihi (varsayılan dolu: bugünden ileri bir tarih), Fiyatlar (iki düğmeli anahtar: KDV dahil | KDV hariç), Durum (select: Taslak [vars.] | Gönderildi | Kabul edildi | Reddedildi).
- Kart "Ürün ve hizmetler": "Kayıtlı ürün ekle..." arama + "Özel satır" düğmesi.
  - Satır (liste öğesi, sürükle tutamaklı): Ürün / hizmet adı, Açıklama (isteğe bağlı), etiket "Özel satır" (kayıtlı üründe ürün adı), Adet (vars. 1), Birim (vars. dolu, ör. adet), Birim fiyat (etiketi seçilen moda göre "KDV dahil"/"KDV hariç"), KDV (select %0 | %1 | %10 | %20 [vars.]), İnd. % , Tutar (hesaplanan, salt okunur), Yukarı / Aşağı / Satırı sil.
- Alt: Notlar ve koşullar (PDF altına yazılır; firma ayarındaki varsayılan teklif notlarıyla dolu gelir), Genel indirim (TL, toplamdan düşülür).
- Toplam kutusu: Ara toplam (KDV hariç), KDV, Genel toplam. Yapışkan alt çubuk: "n satır · ₺toplam" + "Teklifi oluştur".
- Hesap: satır tutarı = adet × birim fiyat × (1 − ind%/100); KDV dahil modda KDV hariç tutar = tutar / (1 + kdv/100). Ara toplam = Σ KDV hariç; KDV = Σ satır KDV'si; Genel toplam = ara toplam + KDV − genel indirim.
