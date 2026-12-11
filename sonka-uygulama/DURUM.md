# Kopyanın durumu

İşaretler: **Çalışıyor** = ekran ve kayıt işlemleri gerçek veritabanıyla çalışır · **Taslak** = ekran var, dış
entegrasyon veya bazı işlemler henüz bağlı değil · **Yok** = henüz yazılmadı.
"Çıkarım" sütunu, davranışın Sonka'da doğrudan görülmeyip notlardan tahmin edildiği yerleri gösterir.

| Bölüm | Durum | Not / çıkarım |
|---|---|---|
| Veri modeli (73 tablo) | Çalışıyor | Eklentideki şemadan; çalışması için ilişki alanları eklendi (`[KOPYA]`). Tablo adlarının çoğu ve alanların işaretsiz olanları çıkarım. |
| Giriş, oturum, çıkış | Çalışıyor | E-posta + şifre. SMS kodu / TOTP ikinci adımı henüz yok (ayar ekranı var). |
| Rol ve yetki (72 yetki) | Çalışıyor | Menü ve düğmeler yetkiye göre gizlenir; sunucu işlemleri de yetki kontrol eder. |
| Kullanıcı taklidi | Çalışıyor | "… olarak görüntülüyorsunuz" + Geri dön. |
| Genel arama | Çalışıyor | Ctrl K kutuya odaklanır; Sonka'daki komut penceresi yerine /ara sayfası açılır. |
| Açık sayfa sekmeleri | Çalışıyor | Tarayıcıda saklanır, en fazla 15. |
