---
name: sonka
description: Sonka teknik servis yazılımının (su arıtma / beyaz eşya servis firmaları için iş emri, saha teknisyeni, periyodik bakım, stok, kasa, hakediş, partner, e-fatura, santral ve SMS) ekran ekran yapısı, iş kuralları, yetki matrisi ve çıkarım veri modeli. Sonka'nın bir kopyasını ya da benzer bir teknik servis yazılımını tasarlarken, kodlarken veya bir ekranın nasıl çalıştığını sorarken yükle.
---

# Sonka teknik servis yazılımı bilgi tabanı

Bu skill, müşterinin canlı Sonka kurulumunun salt-okunur incelenmesiyle çıkarılan **yapıyı** içerir: menüler, rotalar, form alanları, liste sütunları, durum makineleri, para ve stok akışları, yetkiler. Kayıt verisi (müşteri, telefon, tutar) yoktur ve eklenmemelidir.

**Dosyaların yeri.** Bu skill'in klasörü: `${CLAUDE_SKILL_DIR}`. Aşağıdaki yollar bu klasöre göredir. Yol boş görünüyorsa Glob ile `**/skills/sonka/SKILL.md` ara.

## Nereden başlamalı
1. `references/00-genel-iskelet.md`: uygulama iskeleti, menü, ana sayfa, genel arama.
2. `references/20-ekran-haritasi.md`: tüm rotalar, hangi yetkiyle açıldığı, hangi not dosyasında anlatıldığı.
3. `references/schema.prisma`: veri modeli (73 tablo, `prisma validate` geçer). Tablo adlarının bir kısmı canlı işlem geçmişinden doğrulandı, alan adları ekranlardan çıkarıldı; ayrıntı 21-dogrulama-durumu.md.
4. `references/19-yetki-matrisi.md`: 72 yetki ve varsayılan roller.
5. İlgili modülün not dosyası.
6. `references/21-dogrulama-durumu.md`: neyin canlı ekranda doğrulandığı, neyin yalnız kılavuzdan geldiği, neye erişilmediği.

| Dosya | Konu |
|---|---|
| `references/01-musteriler.md` | Müşteri listesi, yeni müşteri formu, müşteri kartı, cihaz/adres, toplu ekleme, silme kuralları |
| `references/02-is-emirleri.md` | İş emri durum makinesi, listeler, atama, kalem, foto, tamamlama/hakediş, tahsilat, düzeltme, silme |
| `references/03-teknisyen-saha.md` | Teknisyen akışı, İşi Bitir formu, internetsiz saha ekranı (kuyruk), konum, bildirim |
| `references/04-periyodik-bakim.md` | Otomatik bakım hatırlatmaları, arama notları, iş emrine dönüştürme, toplu SMS |
| `references/05-canli-takip.md` | Teknisyen konum haritası ve güzergâh |
| `references/06-projeler.md` | Proje kalem türleri, gelir/gider/kâr hesabı, tahsilat |
| `references/07-teklifler.md` | Teklif oluşturma, PDF, e-posta, durumlar |
| `references/08-magaza-satis.md` | Sepetli mağaza satışı, parçalı ödeme, montaj işi, iptal |
| `references/09-kiralama.md` | Kiralama sözleşmesi, taksit üretimi, tahsilat dağıtımı, uzatma/sona erdirme |
| `references/10-urunler-hizmetler-kur.md` | Ürün kartı, kategori/marka/birim, hizmet tanımı, TCMB dolar kuru |
| `references/11-stok-depolar.md` | Depo türleri, stok sahibi, hareketler, toplu giriş/sayım, eksi stok ve partner ödüncü |
| `references/12-fatura.md` | Faturalanacak işaretleme, taslak, e-Fatura/e-Arşiv kesme ve iptal, gelen fatura kabul/ret |
| `references/13-finans.md` | Kasa türleri, teslim/transfer/dönem kapatma, alacaklar, ödeme linki, kâr/zarar, gelir-gider, hakediş |
| `references/14-partnerler.md` | Partner modeli, para akışı, cari hesap, ödeşme, partner rolü ekranları |
| `references/15-santral-sms.md` | Bulut santral, arayan penceresi, tıkla-ara, çağrı merkezi listeleri, SMS ve otomatik SMS |
| `references/16-ayarlar.md` | Genel ayarlar, şubeler, kullanıcılar, menü, banka/POS, entegrasyonlar, işlem geçmişi, yedek, veri silme |
| `references/17-musteri-portali-kilavuz.md` | Müşteri portalı ve uygulama içi kılavuz / "Sisteme sor" |
| `references/18-potansiyel-gorevler-profil.md` | Potansiyel müşteri (dış arama), görevler, profil |
| `references/22-teknik-altyapi.md` | Gözlenen teknik altyapı (Next.js, sunucu tarafı render, service worker, push), önerilen yığın |
| `references/23-arayuz-kodu-bulgulari.md` | Arayüz kodundan birebir: 154 sunucu işlemi, form alan adları, enum anahtarları, API yolları, iş kuralları |

## Kurallar
- Bu bilgiler bir çıkarımdır. Bir alanın veya kuralın kaynağı belirsizse not dosyasındaki "Doğrulandı (canlı ekran)" bölümlerine ve `21-dogrulama-durumu.md`'ye bak; uydurma.
- Kopyalanan ürünün davranışı birebir korunur; müşteri "aynısı + ek özellik" istiyor. Ek özellikleri ayrı işaretle, mevcut kuralları değiştirme.
- Vendor kılavuz metnini birebir kopyalama; kendi cümlelerinle yaz.
- Repo herkese açık: müşteri verisi, telefon, e-posta, şifre, API anahtarı veya canlı site adresi ekleme.
- Para ve stok her zaman hareket kaydıyla değişir (kasa hareketi, stok hareketi); bakiye bu hareketlerin toplamıdır. Silme/iptal bu hareketleri geri alır.
