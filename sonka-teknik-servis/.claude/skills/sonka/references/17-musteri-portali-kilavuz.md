# Müşteri portalı ("Müşteri hesabım")
Ayrı, mobil öncelikli müşteri ekranı. Link SMS'lerde {hesabim} ile ("Servis kayıtlarınız:"); iş tamamlandı, bakım hatırlatma, memnuniyet SMS varsayılan metinlerinde var; SMS formunda "Müşteri ekranı bağlantısı" düğmesi.
Giriş: "Müşteri girişi" -> kayıtlı cep no -> SMS ile giriş kodu (OTP). Şifre yok. Numara kayıtlı değilse giremez ("Bu numaraya kayıtlı müşteri kalmadı"). Aynı numarada birden çok müşteri olabileceği ima ediliyor (çıkarım). Deneme numaraları: Otomatik SMS'ler -> "Müşteri portalı deneme girişi" (sabit deneme kodu).
Ekran bölümleri: Sıradaki bakım (cihaz + kiralık cihaz sonraki bakım), Planlanan servis (randevulu işler), Açık bakiye ("Kartla öde" -> 3D Secure, online tahsilat açık + borç varsa; otomatik alacağa işlenir), Kiralamalarım (sözleşmeler + taksitler), Yapılan işler (tamamlanan servisler + değişen parçalar), Mağaza alışverişlerim, Faturalarım (PDF), Cihazlarım. Üstte firmayı arama (tel:) simgesi.

# Kılavuz ve "Sisteme sor"
/ayarlar/kilavuz: tüm konular, arama kutusu ("Ara"), konu sayfası /ayarlar/kilavuz/<slug> (sağda "Bu bölümde" içindekiler, altta önceki/sonraki). Yalnız yetkili ekranların konuları görünür.
Üst çubuk kitap simgesi: açık sayfanın kılavuz bölümünü açar; "Sayfaya dön".
"Sisteme sor" (/ayarlar/kilavuz?sor=1#sor): yapay zeka yardımcı, YALNIZ kılavuz metnini okur (RAG), kayıtlara erişmez, işlem yapamaz; adımlar + ilgili sayfa linki; "İşe yaradı mı?" başparmak geri bildirimi (yöneticiye eksik kılavuz raporu); son birkaç soruyu hatırlar, yenileyince sıfırlanır. Günlük kullanıcı soru sınırı ("Bugünkü soru hakkınız doldu") + aylık harcama sınırı; Ayarlar -> Entegrasyonlar -> Yapay zeka yardımcısı. Kapalıysa "yardımcı açık değil".
