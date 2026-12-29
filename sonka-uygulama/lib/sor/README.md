# Bir şey sor (soru-cevap modülü)

[Müşteri isteği 2026-12-22, 2026-12-29] Her sayfada sağ altta sohbet baloncuğu. Yapay zeka gerekmez: üç tür soruyu programın kendisi cevaplar.

1. **İsimle sorma:** "Ahmet'in borcu ne", "membran stokta kaç tane", "Mehmet bugün nereye gidiyor"
2. **Nasıl yapılır:** "fatura nasıl kesilir" → kılavuzdaki adımlar ve sayfa bağlantısı
3. **Rapor soruları:** "geçen ay ne kadar tahsilat oldu", "stokta azalan ürünler"

Rakamları her zaman program hesaplar, kendi sayfalarıyla aynı kaynaktan.

## Ana kural

Sorudaki her sözcük açıklanmalı: konunun sözcüğü, dönem, genel soru sözcüğü ya da kayıtlardaki bir isim. Açıklanamayan sözcük kalırsa cevap verilmez,
öneri gösterilir. Yanlış konuya güvenle cevap vermek, "anlayamadım, şunu mu demek istediniz" demekten kötüdür.

## Nasıl çalışır (`index.ts` > `sor`)

1. `cekirdek.ts` soruyu Türkçe harfsiz sözcüklere ayırır. Ekler, küçük yazım hataları ve konuşma dili ("edicem", "bitiyo") tutar. Dönem ayrı okunur:
   bugün, dün, bu / geçen / gelecek hafta, ay, yıl, gün adı, ay adı, yıl, çeyrek, "son 7 gün", "3 gün önce", tek tarih ya da iki tarih. Yılı söylenmeyen ay,
   konu ileriye bakıyorsa (vade, program: `ileri`) gelecek ay, bakmıyorsa geçmiş ay sayılır.
2. Genel konu (`katalog.ts` > `KATALOG`) ya da nasıl yapılır (`nasil/`) aranır. En çok sözcüğü açıklayan konu kazanır, eşitlikte "Hangisini soruyorsunuz?" denir.
3. İsimle sorulan konu (`katalog.ts` > `ISIMLI`): kalan sözcükler kayıtlarda aranır (`varlik.ts`). Tek kesin eşleşme cevaplanır, birden çoksa düğmelerle seçtirilir.
   Yalnız yazım hatasıyla tutan cari ya da personel adı önce sorulur ("Bunu mu demek istediniz?"). Ürünlerde uyanların hepsi listelenir (`coklu`).
   İsim yazılmadan sorulan ikinci soruda ("peki telefonu") son konuşulan kayıt kullanılır.
4. Ayarlar > Entegrasyonlar > Yapay zeka açıksa ve buraya kadar cevap çıkmadıysa servise yalnız soru metni ve konu listesi gider; o da yalnız konu ve tarih seçer.
5. Hiçbiri olmazsa en yakın sorular düğme olarak çıkar.

**Yetki:** Konunun yetkisi (`yetki`: biri yeter, `yetkiHepsi`: hepsi gerekir) isim aranmadan önce bakılır; yetkisi olmayan "Bu bilgiyi görme yetkiniz yok." cevabını alır,
kaydın var olup olmadığını öğrenmez. Müşterilerin hepsini göremeyen kişi (teknisyen) yalnız kendi açık servislerinin müşterilerinde arar; ötekiler "bulamadım" ile aynıdır.
Fiyat görme yetkisi (`prices.view`) olmayana hiçbir cevapta tutar yazılmaz. Düğmeyle gelen kayıt sunucuda yeniden denetlenir.

**Hız:** İsimler saklanmaz, her soruda veritabanından okunur; önce ilk üç harfle süzülür. 20.000 cari ile isim araması saniyenin altında (deneme sunucusunda).
Bütün carilerin açık kalemlerini toplayan sorular (vadesi geçmiş borçlar gibi) aynı sayfalar kadar sürer.

Her soru `AiQuestion` tablosuna yazılır (soru, cevabın ilk satırı, konu, kaynak: yerel | isim | servis adı | yok | yetki, süre, hata). Cevapsız kalanlara bakıp yeni sözcük eklenir.

## Dosyalar

| Dosya | Projeye özgü mü | İçerik |
|---|---|---|
| `cekirdek.ts` | Hayır | Sözcükler, ekler, yazım hatası, dönem, konu eşleştirme, yazarken öneri, yapay zeka talimatı (tarayıcıda da çalışır) |
| `isim.ts` | Hayır | Sorudaki ismi kayıt adlarıyla karşılaştırma |
| `yapay-zeka.ts` | Hayır | Servis çağrıları, süre, sağlık takibi |
| `katalog.ts` | Evet | Genel ve isimle sorulan konular: sözcükler, örnekler, dönem türü, yetki |
| `nasil/` | Evet | Nasıl yapılır soruları; adımlar yazılmaz, `konu: "sayfa#bölüm"` ile `lib/kilavuz.ts`'ten okunur |
| `sorgular.ts` | Evet | Genel konuların hesabı |
| `isimli.ts` | Evet | İsimle sorulan konuların hesabı |
| `varlik.ts` | Evet | Kaydı bulma ve kişinin görebildiği kapsam |
| `index.ts` | Kısmen | Akış, yetki, kayıt |

Ekran: `components/sor-kutusu.tsx`, sunucu işlemi: `app/actions/sor.ts`, ayar: `lib/integrations.ts` (YAPAY_ZEKA).

## Uzun sorular (`sadelestir`)

Soru anlaşılamazsa soruyu değiştirmeyen sözcükler (`atilir`: dolgu sözleri, programın bilmediği fiiller) atılıp bir kez daha denenir; olmazsa cümle parçaları tek tek denenir ve yalnız biri cevap veriyorsa o gösterilir. İsim olabilecek, olumsuz ya da sınırlayan ("hariç", "göre") sözcük atılmaz.

## Yeni soru eklemek

- Var olan konu başka sözcükle soruluyorsa `katalog.ts` ya da `nasil/` içinde o konunun `gruplar` / `ek` listesine sözcüğü ekleyin (küçük harf, Türkçe harfsiz).
  `kes*` her devamla, `=acil` yalnız aynen, `zaman+aldik` araya sözcük girse de tutar. `degil` içindeki sözcük geçerse konu elenir.
- Yeni konuda `katalog.ts`'e satır, `sorgular.ts` ya da `isimli.ts`'e aynı id ile hesap yazılır; sayı ilgili sayfayla aynı kaynaktan alınır.
- Ekranı değişen iş için yalnız `lib/kilavuz.ts` düzeltilir; "nasıl yapılır" cevabı oradan okunur.

## Bilinen sınırlar

- Karşılaştırma ("geçen aya göre arttı mı"), tahmin, hariç tutma ("Ahmet hariç") ve iki kaydı birlikte sorma cevaplanmaz, öneri gösterilir.
- Kasa, stok, bakiye gibi anlık bilgiler geçmiş bir gün için söylenmez.

## Doğrulanmadı

- Yapay zeka katmanı gerçek anahtarla denenmedi; varsayılan model adları ayarlardan değiştirilebilir.
