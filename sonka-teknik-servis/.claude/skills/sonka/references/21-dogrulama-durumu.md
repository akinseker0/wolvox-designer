# Bu bilgilerin kaynağı ve doğrulama durumu

Çıkarım tarihi: 2026-12-10. Yöntem: müşterinin canlı kurulumunda yönetici (Süperadmin) hesabıyla yalnızca görüntüleme; hiçbir kayıt eklenmedi, değiştirilmedi, silinmedi; SMS/e-posta gönderilmedi.

## Canlı ekranda doğrulananlar
- Uygulama iskeleti, sol menü ve üst çubuk, Operasyon Merkezi (ana sayfa).
- /musteriler/yeni ve /is-emirleri/yeni formlarının tüm alanları.
- /ayarlar/roller: varsayılan 4 rol ve 72 yetkilik tablonun tamamı, Satış ve Teknisyen varsayılanları.
- Uygulama içi kılavuzun 33 konusunun tamamı okundu; notlar kendi cümlelerimizle özetlendi (birebir kopya değildir).

## Yalnız kılavuzdan bilinenler (ekranı tek tek açılmadı)
- Teklif, satış, kiralama, proje, fatura, finans, santral, SMS ve ayar ekranlarının alanları kılavuz anlatımından çıkarıldı. Klonlarken ekran düzenini tasarımcı yorumlayacak; alan listeleri güvenilirdir ama sıra ve görünüm birebir olmayabilir.

## Erişilmeyen / bilerek açılmayanlar
- /ayarlar/veri-silme ve yedekten geri yükleme ekranları: risk nedeniyle açılmadı.
- Entegrasyonların iç işleyişi (Turkcell e-Fatura, bulut santral, SMS sağlayıcıları, Ödeal/PayTR/iyzico, Google Haritalar): yalnız ayar alanları ve davranış görüldü, API ayrıntıları görülmedi.
- Yapay zekâ yardımcısı ("Sisteme sor") bu kurulumda kapalıydı; davranışı kılavuzdan.
- Müşteri portalı (müşteri tarafı) açılmadı.
- Veritabanı şeması görülmedi: schema.prisma bir çıkarımdır.
- Teknisyen ve partner rolüyle giriş yapılmadı; o ekranlar kılavuzdan ve yetki tablosundan.

## Teknoloji tahmini
cuid biçimli kimlikler, istemci tarafı sayfa geçişleri ve PWA/Web Push kullanımı Next.js + Prisma'ya işaret ediyor (doğrulanmadı).
