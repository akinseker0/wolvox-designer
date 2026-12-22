# Bir şey sor (soru-cevap modülü)

[Müşteri isteği 2026-12-22] Her sayfada sağ altta sohbet baloncuğu (2026-12-22 önce ana sayfada kutuydu, müşteri isteğiyle baloncuğa taşındı): "bugünün hasılatı ne", "kaç bekleyen servis var" gibi sorulara cevap verir.
Rakamları her zaman program hesaplar; yapay zeka yalnız hangi hazır sorgunun ve hangi tarihin istendiğini seçer.

## Nasıl çalışır

1. **Yerel eşleşme** (`cekirdek.ts`): soru Türkçe harfleri sadeleştirilip katalogdaki kelime gruplarıyla karşılaştırılır.
   Ekli hâller (alacak → alacaklarımız) ve küçük yazım hataları (hasılta → hasılat) tutar. Dönem sözcükleri ayrı okunur:
   bugün, dün, yarın, bu / geçen / gelecek hafta, ay, yıl, ay adı (+ yıl), "son 7 gün", tek tarih ya da iki tarih (01.12.2026 – 15.12.2026).
   Yapay zekaya gitmez, servisler kapalıyken de çalışır.
2. **Yapay zeka** (`yapay-zeka.ts`): eşleşmeyen soru, Ayarlar > Entegrasyonlar > Yapay zeka açıksa anahtarı girilmiş servislere gider
   (Gemini, Groq, OpenAI, Claude; düz HTTP, paket yok). Aynı anda iki servise sorulur, ilk geçerli cevap alınır; hata veren ya da
   süresi dolan (varsayılan 3,5 sn) beklenmez, hemen sıradaki başlar; hata veren servis 2 dakika sona alınır. Toplam en çok ~9 sn.
   Servise yalnız soru metni, sorgu listesi ve bugünün tarihi gider; firmanın rakamları ve kayıtları gitmez.
3. **Yedek**: hiçbiri yetişmezse "Bunu mu demek istediniz?" ile en yakın 3 hazır soru düğme olarak çıkar.

Herkes yalnız yetkisi olan soruları sorabilir (katalogdaki `yetki`). Her soru `AiQuestion` tablosuna yazılır
(soru, cevap, sorgu, kaynak: yerel | servis adı | yok | yetki, süre, hata): cevapsız kalan sorulara bakıp kataloğa yeni sorgu eklenir.

## Dosyalar

| Dosya | Projeye özgü mü | İçerik |
|---|---|---|
| `cekirdek.ts` | Hayır | Sadeleştirme, eşleştirme, öneri, dönem okuma, yapay zeka talimatı ve cevabını okuma (tarayıcıda da çalışır) |
| `yapay-zeka.ts` | Hayır | Servis çağrıları, yarış, süre, sağlık takibi |
| `katalog.ts` | Evet | Sorgu listesi: id, başlık, kelime grupları, örnek sorular, dönem türü, yetki |
| `sorgular.ts` | Evet | Her sorgunun hesabı (programın kendi ekranlarıyla aynı hesaplar) |
| `index.ts` | Kısmen | Akış (yerel → yapay zeka → öneri), yetki, kayıt; ayarlar `lib/integrationCfg.ts`'ten |

Ekran: `components/sor-kutusu.tsx` (SorBaloncuk, app/(app)/layout.tsx içinde), sunucu işlemi: `app/actions/sor.ts`, ayar: `lib/integrations.ts` (YAPAY_ZEKA).

## Başka projeye taşımak

`cekirdek.ts` ve `yapay-zeka.ts` aynen kopyalanır. `katalog.ts` o projenin sorularıyla, `sorgular.ts` o projenin hesaplarıyla yeniden yazılır;
`index.ts`'te yetki (`can`), ayar okuma ve kayıt tablosu o projeye uyarlanır.

## Doğrulanmadı

- Varsayılan model adları (gemini-2.5-flash, llama-3.1-8b-instant, gpt-4o-mini, claude-haiku-5-5) gerçek anahtarla denenmedi; servisin güncel adı ayarlardan değiştirilebilir.
- Ücretsiz kullanım sınırları servislerin kendi sayfasında yazar; burada denetlenmez.
