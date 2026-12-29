// Kılavuz metinleri (17-musteri-portali-kilavuz.md): konu listesi, arama, konu sayfaları.
// perms: biri yeterli, boş = herkes. routes: bu konunun anlattığı sayfaların yol önekleri (kitap simgesi ?sayfa= ile eşler).
// Satır biçimi: "- " madde, "1. " adım, gerisi paragraf.
import { FEATURES, routeOff } from "./features";
export type GuideSection = { id: string; title: string; text: string[] };
export type GuideTopic = { slug: string; title: string; summary: string; perms: string[]; routes: string[]; sections: GuideSection[] };

export const GUIDE: GuideTopic[] = [
  {
    slug: "baslangic", title: "Başlarken", summary: "Giriş, üst çubuk, arama, sekmeler ve görünüm", perms: [], routes: ["/ara"],
    sections: [
      { id: "giris", title: "Giriş ve çıkış", text: [
        "Sisteme e-posta ve şifrenizle girersiniz. Yönetici açtıysa ikinci adımda doğrulama uygulamasındaki ya da SMS ile gelen kodu yazarsınız.",
        "Şifreyi 15 dakikada çok kez yanlış yazarsanız bir süre giriş yapılamaz; bekleyip yeniden deneyin.",
        "Çıkış düğmesi sağ üstte, adınızın yanındadır.",
      ] },
      { id: "arama", title: "Genel arama", text: [
        "Üst çubuktaki arama kutusu ya da Ctrl K ile açılan pencere müşteri, servis ve sayfa bulur.",
        "- Telefonu 0532, 0532 12 ya da +90 532 gibi parça parça yazabilirsiniz.",
        "- Ok tuşlarıyla seçip Enter'a basın; Esc pencereyi kapatır.",
        "- Daha çok sonuç için \"Detaylı arama\" /ara sayfasını açar.",
      ] },
      { id: "sekmeler", title: "Açık sayfa sekmeleri ve görünüm", text: [
        "Açtığınız sayfalar üstte sekme olarak kalır (en çok 15). Sekmeler tarayıcınızda saklanır.",
        "Üst çubuktaki görünüm seçiciyle Açık, Karanlık ya da Renkli görünüme geçebilirsiniz.",
        "Kitap simgesi açık olan sayfanın kılavuz bölümünü açar; oradan \"Sayfaya dön\" ile geri gelirsiniz.",
      ] },
      { id: "yetki", title: "Neden bazı menüleri görmüyorum?", text: [
        "Menüler ve düğmeler rolünüzün yetkilerine göre görünür. Bir bölüme ihtiyacınız varsa yöneticinizden rolünüze o yetkiyi eklemesini isteyin.",
        "Bu kılavuzda da yalnız yetkili olduğunuz ekranların konuları listelenir.",
      ] },
    ],
  },
  {
    slug: "ana-sayfa", title: "Ana sayfa", summary: "Operasyon merkezi, personel kartları ve günün özeti", perms: [], routes: ["/"],
    sections: [
      { id: "operasyon", title: "Operasyon merkezi", text: [
        "Finans özeti yetkisi olanlar ana sayfada kısayolları, sayaçları, müşteri borçları listesini, son servisleri, bir ay içinde gelecek bakımları, kasa özetini ve bugünkü görevleri görür.",
        "Son servisler satırında personeli doğrudan atayabilirsiniz.",
      ] },
      { id: "teknisyen", title: "Personel ana sayfası", text: [
        "Saha personeli kendi açık işlerini kart olarak görür: Ara, WhatsApp ile \"yola çıktım\" mesajı, Yol tarifi ve alınacak tutar.",
        "İnternetin olmadığı yerlerde de aynı ekranlar açılır (bkz. İnternetsiz çalışma).",
      ] },
    ],
  },
  {
    slug: "musteriler", title: "Müşteriler", summary: "Müşteri arama, kayıt, kart, adresler, cihazlar ve harita", perms: ["customers.view"], routes: ["/musteriler", "/musteriler/cihazlar"],
    sections: [
      { id: "arama", title: "Müşteri bulma", text: [
        "Müşteriler > Müşteriler sayfasında ad, telefon ya da adresle arayın; süzgeçlerle daraltın. Sonuçları Excel'e aktarabilirsiniz.",
      ] },
      { id: "yeni", title: "Yeni müşteri", text: [
        "1. Müşteriler > Yeni müşteri sayfasını açın.",
        "2. Ad soyad ve telefonu yazın. Aynı telefonla kayıtlı müşteri varsa uyarı çıkar; yine de kaydetmek için \"Aynı telefonla kaydet\"i seçin.",
        "3. Adresi il, ilçe ve mahalle listelerinden seçin. Google Haritalar açıksa \"Adres ara (Google)\" kutusuna yazıp öneriden seçebilirsiniz; alanlar kendiliğinden dolar.",
        "4. Kaydet'e basın. Konum adresten arka planda bulunur.",
      ] },
      { id: "kart", title: "Müşteri kartı", text: [
        "Kartta notlar, servisler, periyodik bakım kutusu, görevler, cihazlar ve adresler bulunur.",
        "- Not ekle ile görüşme notu bırakın; not işlem geçmişine de düşer.",
        "- Adreslerden birini \"Ana adres\" yapabilir, haritada iğneyi elle düzeltebilirsiniz. \"Adresten bul\" konumu yeniden arar.",
        "- Cihaz eklerken seri no boş bırakılırsa otomatik verilir.",
      ] },
      { id: "cihaz", title: "Cihaz kartı ve filtre takibi", text: [
        "Müşteri kartındaki Cihazlar kutusundan cihaz eklenir: tür (cihaz ya da su arıtma sistemi), marka, model, seri no, kurulum tarihi ve garanti süresi. 'Kartı aç' işaretliyse kayıttan sonra cihaz kartı açılır.",
        "Cihaz kartında kapasite, özellikler, devreye alma tarihi, garanti başlangıcı ve bitişi, bakım periyodu, kurulu olduğu adres ve belgeler tutulur. Servis ve arıza geçmişi, bakım hatırlatmaları ve sözleşmeler kartta listelenir.",
        "Parçalar (filtreler): her parçanın değişim periyodu ve son değişim tarihi girilir, sonraki değişim tarihi hesaplanır. 'Bugün değiştirildi' ile tarih ilerler. Stok kartında 'Kaç ayda bir değişir (ay)' dolu olan parçalar, cihazın ürün reçetesindeyse cihaz satılınca, müşteri kartından eklenince ya da kurulum işi bitince kendiliğinden eklenir; son değişim kurulum tarihidir. Elle parça eklerken periyot boşsa stok kartından gelir. 'Ürün reçetesindeki parçaları ekle' eksikleri tek seferde ekler. Serviste o parçanın ürünü kullanılınca değişim tarihi kendiliğinden güncellenir.",
        "Müşteriler > Cihaz ve garanti takibi: garantisi bitecek (ya da bitmiş) cihazlar ve değişimi yaklaşan filtreler, gün aralığıyla. Excel'e aktarılabilir.",
      ] },
      { id: "harita", title: "Müşteri haritası", text: [
        "Müşteriler > Müşteri haritası konumu bulunan müşterileri OpenStreetMap haritasında gösterir.",
      ] },
      { id: "toplu", title: "Toplu müşteri ekleme", text: [
        "Excel (.xlsx) ya da CSV dosyası yükleyerek çok müşteri ekleyebilirsiniz. Kayıtlı telefonlar atlanır. Son dört sütun (Grup, Özel kod 1-3) isteğe bağlıdır; grup, tanımdaki adla ya da \"Bayi › İstanbul\" yoluyla yazılır.",
      ] },
      { id: "gruplar", title: "Müşteri grupları ve özel kodlar", text: [
        "Müşteriler > Müşteri grupları sayfasında grup, ara grup ve alt grup tanımlanır (ör. Ev, İşyeri › Restoran / kafe, Bayi › İstanbul). Kullanılan ya da altında grup olan grup silinmez; adı değişince bütün kartlarda değişir.",
        "Müşteri formundaki \"Grup ve özel kodlar\" bölümünde grup seçilir; üç özel kod serbest yazılır (bölge, kaynak, temsilci gibi), daha önce yazılanlar öneri olarak gelir.",
        "Müşteri listesinde grup ve özel kodla süzülür; üst grup seçilince altındaki gruplardaki müşteriler de gelir. Süzgeç varken \"Süzülen müşterilere grup / özel kod ver\" ile hepsine tek seferde grup ya da kod verilir (Müşteri grup tanımları yetkisi gerekir).",
        "Toplu SMS'te ve Satış raporlarında da müşteri grubu ve özel kodla süzülür.",
      ] },
      { id: "cari", title: "Cari hareketler", text: [
        "Cari hesap yetkisi olanlar müşteri kartında \"Cari hareketler\" kutusunda borç, alacak, bakiye ve son 10 hareketi yürüyen bakiyeyle görür; Excel ve PDF düğmeleri ekstrenin tamamını indirir.",
        "\"Ekstrenin tamamı\" tarih aralığıyla süzme, açık / kapalı hareketler, tahsilat ve dekont sayfasını açar.",
      ] },
      { id: "silme", title: "Müşteri silme", text: [
        "Servisi ya da satışı olan müşteri silinemez; önce bağlı kayıtları kontrol edin.",
      ] },
    ],
  },
  {
    slug: "potansiyel", title: "Potansiyel müşteriler", summary: "Arama listeleri, sonuç kaydı, randevu ve müşteriye çevirme", perms: ["leads.callOwn", "leads.manage"], routes: ["/musteriler/potansiyel"],
    sections: [
      { id: "liste", title: "Aranacaklar", text: [
        "Müşteriler > Potansiyel müşteriler sayfasında sekmeler aranacak, ulaşılamayan, tekrar aranacak ve sonuçlanmış firmaları ayırır.",
        "Aranacaklar sekmesine dünden kalan ulaşılamayanlar ve tekrar arama saati gelenler de girer.",
      ] },
      { id: "sonuc", title: "Arama sonucunu kaydetme", text: [
        "1. Firmayı açın, " + (FEATURES.santral ? "telefondan ya da santralden arayın." : "telefondan arayın."),
        "2. Sonucu seçin: Ulaşılamadı, Tekrar ara (tarih), Randevu oluştur (tarih), Müşteri olarak kaydet, İlgilenmiyor ya da Yanlış numara.",
        "3. Görüşme notunu yazıp \"Kaydet ve sıradakine geç\"e basın.",
      ] },
      { id: "yukle", title: "Liste yükleme", text: [
        "Yönetici dosyayı yükler, liste adını ve arayacak kişileri seçer; firmalar kişiler arasında eşit bölünür. Geçersiz ve tekrarlanan numaralar atlanır.",
      ] },
    ],
  },
  {
    slug: "is-emirleri", title: "Servisler", summary: "Servis açma, atama, kalemler, servisi bitirme ve kapatma, tahsilat ve atölye servisi", perms: ["workorders.viewAll", "workorders.own"], routes: ["/is-emirleri"],
    sections: [
      { id: "durumlar", title: "Durumlar", text: [
        "Atanmamış: henüz personele atanmamış servis. Atanan: personelde. Bitti: personel servisi bitirdi. Kapandı: ofis Servisi kapat ile kapattı, hakediş yazıldı. Ertelenen ve İptal ayrı listelerdedir.",
      ] },
      { id: "yeni", title: "Servis aç", text: [
        "1. Teknik Servis > Servis aç sayfasını açın ve müşteriyi arayın.",
        "2. Adresi seçin ya da yeni adres yazın, cihazı ve hizmeti seçin.",
        "3. İsterseniz personeli ve satıcıyı seçin; plan tarihi için Bugün, Yarın ya da Öbür gün düğmelerini kullanabilirsiniz.",
        "4. Kaydet. Personel seçilmediyse servis Atanmamış listesine düşer.",
        "Satıcı listesinde yalnız rolünde satış temsilcisi işaretli aktif kişiler, personel listesinde yalnız saha personeli çıkar.",
      ] },
      { id: "atama", title: "Atama ve toplu işlemler", text: [
        "Listede satırdan plan tarihi ve personel atanır. Birden çok servis seçip toplu atayabilir ya da merkeze alabilirsiniz. Atanan personele telefonuna bildirim gider.",
      ] },
      { id: "servis", title: "Talep türü, öncelik, saat ve garanti", text: [
        "Yeni serviste planlanan tarihin yanında saat girilmesi zorunludur; aynı gün birden fazla işi olan personel hangisine saat kaçta gideceğini görür. Listelerde, ana sayfada ve takvimde aynı günün işleri saat sırasıyla, saatiyle görünür. Satıştan, bakım sözleşmesinden ve bakım hatırlatmasından servis açarken ve ertelerken de saat istenir; tarih değişince saat korunur. Saati olmadan açılmış eski servisler normal açılır, düzenlenirken saat istenir.",
        "Servis bitince müşteri değerlendirmesi: servis sayfasındaki \"Müşteri değerlendirmesi\" kutusundan bağlantı WhatsApp ile gönderilir ya da kopyalanır; otomatik SMS'te İşlem tamamlandığında metnine {degerlendirme} yazılırsa bağlantı SMS ile gider. Müşteri giriş yapmadan 1-5 yıldız ve isteğe bağlı yorum bırakır; sonuç aynı kutuda görünür. Ayarlar > Genel'de Google yorum bağlantısı girilirse değerlendirmenin sonunda herkese \"Google'da da yorum yaz\" düğmesi çıkar.",
        "Teknik Servis > Değerlendirmeler: bütün değerlendirmeler tarih, müşteri, teknisyen, yıldız ve yorumla tek listede; teknisyene göre süzülür, satıra basınca servis açılır. Bütün servisleri gören personel görür.",
        "Talep türü (servis talebi, arıza, şikâyet, bakım, kurulum), öncelik (formun en üstünde Normal / Acil; Acil seçilince kırmızı olur), isteğe bağlı bitiş saati, bakım sözleşmesi ve garanti \"Diğer bilgiler\"dedir.",
        "Acil servis işleri Teknik Servis > Acil servis işleri sekmesinde toplanır; ana sayfadaki \"Acil servis işleri\" kutusu da tarihine bakmadan tüm acil servisleri gösterir. Açık bir servis listede, ana sayfadaki servis listelerinde ya da servis sayfasında \"Acil yap\" ile acil yapılır, \"Acil değil\" ile geri alınır.",
        "Cihaz seçilince garantisi devam ediyorsa yanında 'garantili' yazar. Müşteri kartından ya da cihaz kartından 'Arıza kaydı aç' / 'Bakım servisi aç' ile cihaz ve tür dolu gelir.",
        "Teknik Servis > Geciken: planlanan günü ya da randevusu geçmiş, açık servisler.",
        "İşi bitirirken 'Tespit' kutusuna arızanın teşhisi yazılır, servis fişinde çıkar.",
      ] },
      { id: "imza", title: "Servis fişi", text: [
        "Biten serviste 'Servis fişi' kutusundan fiş açılır, PDF indirilir, müşteriye WhatsApp ile 30 gün geçerli bağlantı gönderilir. 'Fişi faturalandır' fişi faturaya aktarır (taslak varsa onu açar); fatura kesilince fatura no orada görünür. Başka programda kesilen faturanın no'su Düzenle'den yazılır.",
        "Kalemler türüne göre (parça, işçilik, ulaşım, diğer) ara toplamla gösterilir. Hizmetin türü Stok > Hizmetler'de seçilir; hazır 'İşçilik' ve 'Ulaşım' hizmetleri vardır.",
        ...(FEATURES.cihazGaranti ? ["Garantili: kalemin yanındaki düğmeyle kalem garanti kapsamına alınır, müşteriye 0 TL yazılır, liste fiyatı saklanır; maliyeti Kâr / Zarar'da gider olarak düşülür."] : []),
        "Servis başına en çok fotoğraf sayısı (önce / sonra) Ayarlar > Genel'den değiştirilir.",
      ] },
      { id: "kalemler", title: "Kalemler ve stok", text: [
        "Servise eklenen ürün depodan düşer: personelin şubesinin deposu, yoksa merkez depo. Kişiye ait depo yoktur. Kalem silinirse ürün aynı depoya geri girer.",
      ] },
      { id: "bitir", title: "Servisi bitirme (personel)", text: [
        "İŞİ BİTİR'de kullanılan ürün ve hizmetler (miktarıyla), tespit, not ve isteğe bağlı fotoğraf girilir. Fiyat stok kartından gelir; personel fiyat girmez.",
        "Ödeme ve hakediş servis bittikten sonra ofiste girilir: Müşteriden alınacak ve Servisi kapat. O zamana kadar tutar müşterinin açık borcu olarak görünür.",
      ] },
      { id: "tamamla", title: "Servisi kapatma ve hakediş", text: [
        "Bitti durumundaki serviste personel hakedişi (hizmet satırları)" + (FEATURES.partner ? " ve partner servisinde partner payı" : "") + " yazılır, Servisi kapat ile servis Kapandı olur. Bitti personelin işi bitirdiği, Kapandı ofisin kapattığı servistir. Hizmette bakım periyodu varsa müşteriye bakım hatırlatması açılır.",
      ] },
      { id: "tahsilat", title: "Tahsilat ve ödeme sözü", text: [
        "Nakit kasaya, kart ve havale seçilen banka hesabına yazılır. Borcu olan serviste ödeme sözü tarihi girilebilir; " + (FEATURES.sanalPos ? "online tahsilat açıksa ödeme linki gönderilebilir." : "banka dekontları elle girilir."),
      ] },
      ...(FEATURES.atolye ? [{ id: "atolye", title: "Atölye servisi ve dış servis", text: [
        "Cihaz servise getirildiyse servisin Atölye servisi bölümünden geliş tarihi, getiren kişi, müşterinin bildirdiği arıza, ek parçalar ve garanti kaydedilir; servis fişinde da görünür.",
        "Dış servise gönder ile cihaz başka bir firmaya (tedarikçi cari) gönderilir. Dönüşte ücreti ve müşteriye yansıtılacak tutar girilir: ücret firmanın carisine alacak yazılır, yansıtılacak tutar servise \"Dış servis\" kalemi olarak eklenir.",
        "Cihaz dış servisten dönmeden müşteriye teslim edilemez. Teslim tarihi ve teslim alan kişi kaydedilir; gerekirse teslim geri alınır.",
        "Teknik Servis > Atölye / dış servis sayfası serviste bekleyen, dış serviste olan ve teslim edilen cihazları gösterir. Dış servis kaydı olan servis silinemez.",
      ] }] : []),
      { id: "duzeltme", title: "Yeniden açma ve silme", text: [
        "Yeniden açınca tahsilatlar ters kayıtla geri alınır, ödenmemiş hakediş silinir. Ödenmiş hakedişi olan servis açılamaz. Yapılmış servis silinemez.",
      ] },
    ],
  },
  {
    slug: "internetsiz", title: "İnternetsiz çalışma", summary: "İnternet yokken servis, tahsilat, müşteri ve görev işlemleri", perms: [], routes: ["/cevrimdisi"],
    sections: [
      { id: "nasil", title: "Nasıl çalışır?", text: [
        "Program bir kez internetle açıldıktan sonra servisler, müşteriler, görevler ve stok bilgisi telefona kaydedilir.",
        "İnternet yokken menüden servisler, servis detayı, müşteriler, müşteri kartı, görevler, stok, satış ve yeni servis telefondaki son bilgilerle açılır. Üstte \"Telefondaki veriler\" saatini görürsünüz.",
        "Servisi bitirme (kullanılan kalemler, tespit, fotoğraf), tahsilat, yeni müşteri, not, görev tamamlama ve satış telefonda sıraya girer; internet gelince sırayla kendiliğinden gönderilir. Kayıt, işlemi telefonda yaptığınız saatle yazılır.",
        "Raporlar, muhasebe toplamları ve kasa bakiyeleri güncel bilgi istediği için internetsiz açılmaz; \"Bu ekran internet ister\" yazar.",
      ] },
      { id: "sira", title: "Bekleyen işlemler", text: [
        "Üstte \"İnternet yok\", \"N bekliyor\" veya \"N gönderilemedi\" yazısına basınca Bekleyen işlemler ekranı açılır.",
        "- \"Gönderilemedi\": sebebi yazar; \"Düzelt\" ile formu açıp düzeltin ya da \"Tekrar dene\"ye basın. \"Sil\" kaydı telefondan siler.",
        "- Yetki ve stok kontrolleri gönderim anında sunucuda yapılır.",
        "- Oturumunuz kapandıysa yeniden giriş yapın; bekleyen işlemler kaybolmaz.",
      ] },
    ],
  },
  {
    slug: "teklifler", title: "Teklif ve sipariş", summary: "Teklif, revizyon, fiyat listesi, satış siparişi, avans ve faturaya aktarma", perms: ["quotes.manage", "orders.manage", "pricelists.manage"], routes: ["/teklifler", "/siparisler", "/urunler/fiyat-listeleri"],
    sections: [
      { id: "yeni", title: "Teklif hazırlama", text: [
        "1. Satış > Teklifler > Yeni teklif. Kayıtlı müşteriyi arayın ya da bilgileri elle yazın. Kayıtlı bir şablonla ya da eski bir teklifin kopyasıyla da başlayabilirsiniz.",
        "2. Para birimini (TL, USD, EUR, GBP), geçerlilik tarihini, ödeme, teslim ve garanti şartlarını girin. Şartların varsayılanı Ayarlar > Genel'den gelir.",
        "3. Ürün eklerken fiyat müşterinin fiyat listesinden gelir; liste yoksa ürün kartındaki fiyat ve satış iskontosu kullanılır.",
        "4. Kaydedin. PDF'te istenirse ürün resimleri de görünür.",
      ] },
      { id: "durum", title: "Durumlar ve revizyon", text: [
        "Taslak, Gönderildi, Kabul edildi, Reddedildi. Reddedilen teklifte red nedeni yazılır. Teklif fiyatı ürün kartını değiştirmez.",
        "Revizyon oluştur: aynı teklif numarasıyla R1, R2 diye yeni sürüm açılır; eski sürüm salt okunur kalır ve listede 'Eski revizyonlar' seçeneğiyle görünür.",
        "Liste görünümleri: Açık, Süresi geçmiş, Onaylı, Reddedilen, Onaylı ama siparişe dönmemiş.",
      ] },
      { id: "gonder", title: "Gönderme", text: [
        "WhatsApp ile gönder: telefon ve mesaj yazılır, belgenin indirme bağlantısıyla WhatsApp açılır, gönderim kaydı tutulur.",
        "E-posta gönderimi için e-posta entegrasyonu gerekir; tanımlı değilse gönderilmez ve kayıt düşülür.",
      ] },
      { id: "fiyat-listesi", title: "Fiyat listeleri", text: [
        "Stok > Fiyat listeleri. Liste genel, bir müşteri grubuna" + (FEATURES.partner ? " (partnere)" : "") + ", müşteriye atanabilir ya da tek bir müşteriye özel olabilir. Başlangıç ve bitiş tarihi verilebilir.",
        "Toplu doldur: kategori seçip ürün kartı fiyatına yüzde artış ya da indirim uygulanır.",
        "Öncelik: müşteriye özel liste, müşteriye atanan liste, grup listesi, genel liste, ürün kartı.",
        "Tedarikçi fiyat listeleri: Fiyat listeleri > Tedarikçi fiyat listeleri sekmesi. Cari kartında Tedarikçi işaretli firma seçilir. Ürün tek tek eklenir ya da kart alış fiyatından yüzdeyle doldurulur. Tedarikçinin gönderdiği PDF ya da Excel listesi Dosyalar kutusuna eklenir. Bu listeler satış fiyatını etkilemez.",
        "Alış faturası ve satın alma siparişinde o tedarikçinin bugün geçerli listesindeki ürünler, liste fiyatı ve iskontosuyla kendiliğinden gelir. Fiyatı satırda değiştirebilirsiniz. Listede olmayan ürünlerde kartın alış fiyatı gelir.",
        "Her listenin sayfasında Excel'e aktar ve PDF düğmeleri vardır; PDF yazdırılabilir ya da gönderilebilir.",
      ] },
      { id: "siparis", title: "Satış siparişi", text: [
        "1. Kabul edilen teklifte 'Siparişe dönüştür' ya da Satış > Satış siparişleri > Satış siparişi aç.",
        "2. Teslim tarihi, depo ve sevk adresi girilir. Stok sevk edilince ya da fatura kesilince düşer.",
        "3. Avans: sipariş ekranından tahsilat girilir, müşterinin carisine sipariş bağlantısıyla işlenir.",
        "4. Fatura oluştur: kalan miktarlar faturaya gelir, parça parça faturalanabilir. Fatura kesilince sipariş Kısmi ya da Tamamlandı olur; fatura iptal edilirse miktarlar geri döner.",
        "5. Üret: reçetesi olan satırdan üretim emri açılır ve siparişe bağlanır.",
        "6. Kalan miktar satır bazında ya da tümüyle nedenle iptal edilebilir. Geciken siparişler ayrı sekmede listelenir.",
        "7. İrsaliye kes: malı önce irsaliyeyle göndermek isterseniz sipariş ekranındaki düğmeyi kullanın. İrsaliyeyle giden miktarın faturası sonra irsaliyeden kesilir.",
      ] },
    ],
  },
  {
    slug: "irsaliye", title: "İrsaliye ve sevkiyat", summary: "Satış, alış, iade ve depolar arası irsaliye, kısmi sevk, teslim kaydı, irsaliyeden fatura", perms: ["waybills.manage"], routes: ["/irsaliye", "/irsaliye/araclar"],
    sections: [
      { id: "kes", title: "İrsaliye kesme", text: [
        "1. Satış > İrsaliyeler > Satış irsaliyesi (ya da alış, iade, depolar arası sevk). Cariyi seçin, depoyu ve satırları girin.",
        "2. Siparişten: Sevk bekleyen siparişler sekmesinde 'İrsaliye kes'. Satırlar siparişin sevk edilmemiş kalanıyla gelir; göndermeyeceğiniz satırı 0 yapın. Kısmi sevk böyle yapılır.",
        "3. Projeden: proje ekranında 'Sevk irsaliyesi'. Projede kullanılan ürünler belge olarak listelenir; stok projede düştüğü için irsaliye stoğa dokunmaz.",
        "4. Kesince stok hemen hareket eder: satış ve alış iadesi depodan düşer, alış ve satış iadesi depoya girer, depolar arası sevk bir depodan çıkıp ötekine girer. Seri ya da lot takipli üründe numaralar yazılır.",
        "5. Kesilen irsaliyenin satırları değişmez. Yanlışsa nedeniyle iptal edin; stok ve sipariş miktarları geri döner, sonra yeniden kesin.",
      ] },
      { id: "sevk", title: "Sevk bilgisi ve teslim", text: [
        "Teslimat türü (kendi aracımız, kargo, nakliyeci, müşteri teslim aldı), plaka, dorse, sürücü, kargo firması ve takip numarası girilir. Kayıtlı araç seçilirse plaka ve sürücü araçtan dolar; araçlar Satış > İrsaliyeler > Araçlar'da tutulur.",
        "Teslim edildi: teslim tarihi ve teslim alan kişi yazılır, imzalı irsaliyenin fotoğrafı eklenebilir. Teslim bekleyenler ve teslim edilenler ayrı sekmelerdedir.",
        "WhatsApp ile bildir: müşteriye malın yola çıktığı, kargo takip numarası ya da araç bilgisiyle yazılır.",
      ] },
      { id: "fatura", title: "İrsaliyeden fatura", text: [
        "İrsaliye ekranında 'Fatura oluştur' ya da Faturalanmamış sekmesinde aynı carinin aynı türden irsaliyelerini işaretleyip 'Seçilenlerden fatura'.",
        "Satış irsaliyesi satış faturasına, satış iadesi iade faturasına, alış irsaliyesi alış faturasına, alış iadesi alış iade faturasına aktarılır. Faturalanmış miktar irsaliyede görünür; parça parça faturalanabilir.",
        "İrsaliyeden gelen satırlar stoğu tekrar hareket ettirmez. Faturası kesilmiş irsaliye iptal edilmez; önce faturayı iptal edin.",
      ] },
      { id: "e-irsaliye", title: "e-İrsaliye", text: [
        "e-İrsaliye alanları hazırdır. Canlı gönderim entegratör hesabı bağlanınca açılacak; şimdilik 'e-İrsaliye (deneme)' resmi olmayan bir deneme numarası verir.",
      ] },
    ],
  },
  {
    slug: "satislar", title: "Mağaza satışı", summary: "Barkodla satış, ödeme, fiş, montaj servisi ve iptal", perms: ["sales.pos"], routes: ["/satis"],
    sections: [
      { id: "satis", title: "Satış yapma", text: [
        "1. Satışlar > Yeni satış. Müşteriyi arayın; kart açmadan peşin satışta müşteri seçmeden de devam edebilirsiniz.",
        "2. Barkodu okutun ya da ürün / hizmet adını yazın.",
        "3. Ödemeyi girin: nakit merkez kasaya, kart ve havale seçilen banka hesabına. Ödenmeyen kısım müşteri borcu olur; müşteri seçilmeden borç bırakılamaz.",
      ] },
      { id: "sonra", title: "Satıştan sonra", text: [
        "Satış sayfasında fiş yazdırabilir, montaj servis açabilir ve kalan bakiyeyi tahsil edebilirsiniz. İptal için neden yazmak zorunludur; montaj servisi varsa önce o iptal edilir.",
      ] },
    ],
  },
  {
    slug: "gorevler", title: "Görevler ve hatırlatmalar", summary: "Görev açma, erteleme, görüşme kaydı, bitirme ve hatırlatmalar", perms: ["tasks.own", "tasks.all"], routes: ["/takvim"],
    sections: [
      { id: "liste", title: "Görev listesi", text: [
        "Görev ve hatırlatmalar yalnız Takvim'den eklenir ve orada görünür: güne tıklayıp \"Bu güne ekle\" ile Hatırlatma ya da Görev seçilir, saat girilir. Toplantı gibi müşteriye ya da servise bağlı olmayan kayıtlar da böyle eklenir. Göreve tıklayınca görüşme kaydı, erteleme ve bitirme sayfası açılır. Takvim'deki sayı bugünkü ve geciken açık görevlerinizle zamanı gelmiş hatırlatmalarınızı gösterir.",
      ] },
      { id: "hatirlatma", title: "Hatırlatmalar", text: [
        "Takvim'de \"Bu güne ekle\" ile ne hatırlatılacağı ve saat girilir; herkesin görevlerini yöneten kişi başkasına görev verebilir ve verdiği görevleri de takvimde görür.",
        "Zamanı gelince uygulama açıksa ekranın sağ üstünde uyarı çıkar; tarayıcı bildirimine izin verildiyse bildirim de gelir. Telefon bildirimi açık olan cihazlara, zamanlayıcı çalışıyorsa bildirim gönderilir.",
        "Uyarıdaki \"Tamam\" hatırlatmayı kapatır; 10 dakika, 1 saat ya da yarın için ertelenebilir.",
      ] },
      { id: "zil", title: "Bildirim zili", text: [
        "Sağ üstteki zil, yetkinize göre şunları listeler: bakım zamanı 7 gün içinde gelen ya da geçen müşteriler ve bakım sözleşmeleri, bugün vadesi gelen borç ve alacaklar, bugün vadeli çek / senetler, vadesi geçmiş borç, alacak ve evrakların toplamı, son ödemesi 3 gün içinde olan kredi kartları, bugünkü ve geciken görevleriniz, zamanı gelen hatırlatmalarınız ve açık acil servisler.",
        "Zilin üstündeki sayı yeni bildirimleri gösterir; zili açınca sıfırlanır. Kayıt kapanana kadar (bakım yapılınca, tahsilat alınınca, görev bitince) bildirim listede kalır. Bir bildirime tıklayınca ilgili sayfa açılır.",
      ] },
      { id: "takvim", title: "Takvim", text: [
        "Sol menüdeki Takvim; servis randevularını ve planlanan servisleri, bakım günlerini, borç (B) ve alacak (A) vadelerini, alınacak (yeşil) ve ödenecek (kırmızı) çek / senetleri, kredi kartı son ödeme günlerini, görevlerinizi ve hatırlatmalarınızı ay, hafta ya da gün olarak gösterir. Her kişi yalnız yetkisi olan kayıtları görür.",
        "Üstteki renkli düğmelerle bir türü gizleyip açabilirsiniz; seçim bu cihazda hatırlanır. Ay ve yıl seçilebilir, \"Bugün\" bu güne döner.",
        "Bir güne tıklayınca o günün kayıtları açılır; kayda tıklayınca ilgili sayfaya gidilir. Oradan \"Bu güne ekle\" ile o güne hatırlatma ya da görev eklenir, açık hatırlatma \"Tamamlandı\" ile kapatılır. Açık hatırlatma başka bir güne sürüklenerek (telefonda \"Taşı\" ile) taşınır; saati aynı kalır.",
      ] },
      { id: "yeni", title: "Yeni görev", text: [
        "Görevi müşteri arayarak ya da müşterisiz açabilirsiniz. Görev kendinize ya da bir satış temsilcisine verilebilir.",
      ] },
      { id: "islem", title: "Görüşme, erteleme, bitirme", text: [
        "Görüşmeyi kaydedin, Yarın / 2 gün / 1 hafta ile erteleyin ya da bitirin. Silinen görevler Silinen sekmesinde durur ve yeniden açılabilir.",
        "Bakım görevinde seçtiğiniz sonuç bakım kaydına da işlenir.",
      ] },
    ],
  },
  {
    slug: "santral", title: "Santral ve SMS", summary: "Aramalar, geri arama, bakım ve memnuniyet aramaları, SMS", perms: ["pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "pbx.recordings", "sms.send"], routes: ["/santral"],
    sections: [
      { id: "aramalar", title: "Aramalar ve geri arama", text: [
        "Santral > Özet bugünün gelen, cevapsız ve giden aramalarını; Aramalar sayfası tarih, yön, durum ve personel süzgeçlerini gösterir. Cevapsız aramalar Geri aranacak listesine düşer.",
      ] },
      { id: "bakim", title: "Bakım aramaları", text: [
        "Bakım tarihine 7 gün kalan ve geçmiş müşteriler sıraya girer. \"Sıradakini ara\" ile arayıp sonucu seçin: Randevu verildi (servis açılır), Tekrar ara, Ulaşılamadı ya da İstemiyor (neden zorunlu).",
      ] },
      { id: "memnuniyet", title: "Memnuniyet aramaları", text: [
        "Biten servisler ertesi gün listeye düşer. Memnun (1–5 puan), Sorun var (not zorunlu), Ulaşılamadı ya da Görüşmek istemedi seçilir.",
      ] },
      { id: "sms", title: "SMS gönderme", text: [
        "Santral > SMS sayfasında tek kişiye, seçilen gruba ya da tüm müşterilere SMS gönderilir. Hazır metin ve değişken düğmeleri vardır; sayaç karakter ve SMS sayısını gösterir. Toplu gönderimde onay kutusu işaretlenmelidir.",
        "Otomatik mesajlar (servis olaylarında) Santral > SMS > Otomatik sayfasından açılır.",
      ] },
    ],
  },
  {
    slug: "canli-takip", title: "Canlı takip", summary: "Personel konumları ve günlük güzergâh", perms: ["tracking.live"], routes: ["/canli-takip"],
    sections: [
      { id: "harita", title: "Harita ve liste", text: [
        "Solda saha personeli ve son konum zamanı, sağda harita bulunur. Yeşil nokta son 10 dakikada, turuncu son 1 saatte konum geldiğini gösterir.",
        "Personel seçilince bugünkü güzergâhı ve servisleri görünür.",
      ] },
      { id: "konum", title: "Konum ne zaman gelir?", text: [
        "Personel uygulamayı açık tuttuğunda telefon konumu dakikada bir, hareket hâlinde daha sık gönderilir. Sekme gizliyken gönderilmez.",
      ] },
    ],
  },
  {
    slug: "projeler", title: "Projeler", summary: "Malzeme, masraf, satış, tahsilat ve kâr", perms: ["projects.manage"], routes: ["/projeler"],
    sections: [
      { id: "yeni", title: "Proje açma", text: [
        "Projeler > Yeni proje: müşteri, proje adı, başlangıç tarihi ve isteğe bağlı sözleşme bedeli girilir. Proje kodu (boşsa sıradaki PRJ numarası), sorumlu, bitiş tarihi ve detaylar \"Diğer bilgiler\" altındadır.",
      ] },
      { id: "sayfa", title: "Proje sayfası", text: [
        "Üstte tek satır özet: gelir, maliyet, kâr, tahsil edilen ve kalan borç. Kâr = gelir − maliyet; kalan borç = gelir − tahsilat.",
        "Altında üç bölüm: Malzeme ve masraf, Satış, Tahsilat. Proje hakedişleri, proje bilgileri ve bağlı belgeler en altta kapalı durur; başlığa basınca açılır.",
      ] },
      { id: "kalem", title: "Malzeme ve masraf", text: [
        "- Malzeme çıkışı: projede kullanılan malzeme. Depo, ürün ve miktar seçilir; malzeme o depodan düşer ve ortalama alış maliyetiyle (KDV hariç) hemen projenin maliyeti olur. Üstteki \"Malzeme çıkışı\" düğmesi bu formu açar.",
        "- İade: artan malzeme, satırdaki İade ile seçilen depoya geri döner; iade edilen miktar maliyetten düşer.",
        "- Masraf: türü (işçilik, montaj, nakliye, malzeme, diğer) seçilir. İşçilik ve dışarıya yaptırılan servis de masraf olarak girilir.",
        "Projeye bağlı alış faturası ve satın alma bu bölümün düğmeleriyle açılır.",
      ] },
      { id: "servis", title: "Projeye bağlı servis", text: [
        "Servis açarken müşterinin devam eden projesi varsa Proje seçilir. \"Proje bedeline dahil\" serviste müşteriye ayrıca borç ve fatura yazılmaz; \"Ayrıca ücretli\" serviste servis bedeli projenin geliri olur.",
        "Servise eklenen ürün önce projede bekleyen maldan düşer. Kullanılan malzeme ve personel hakedişi projenin gideridir. Bağlı servisler Bağlı belgelerde birer satır görünür; Kâr / Zarar sayfasında servis satırı olarak değil, Proje kârı satırında sayılır.",
      ] },
      { id: "bekleyen", title: "Projede bekleyen malzeme", text: [
        "Projeye bağlı alış faturasıyla alınan mal, projeye üretilen ürün ve eski aktarımlarla projeye ayrılmış mal projede bekler; maliyet sayılmaz. Yalnız böyle mal varken Malzeme ve masraf bölümünde görünür.",
        "Bu mal kullanılınca Malzeme çıkışında depo olarak \"Projede bekleyen malzeme\" seçilir. Artanı \"Depoya iade\" ile geri döner; proje bitince kalanın hepsi tek düğmeyle kullanıldı sayılabilir.",
      ] },
      { id: "satis", title: "Satış ve önerilen fiyat", text: [
        "Satış bölümünde satılan ürün eklenir: ürün seçilen depodan düşer, gelir yazılır. Ürün seçilince birim maliyeti ve hedef kâr oranı girildiyse önerilen satış fiyatı (KDV dahil) hemen altında görünür; \"Önerilen fiyatı yaz\" fiyatı kutuya yazar. Fiyat boş kalırsa ürünün satış fiyatı alınır.",
        "Hedef kâr oranı (maliyetin üstüne %) aynı bölümde kaydedilir.",
      ] },
      { id: "proje-uretim", title: "Projede üretim", text: [
        "Birkaç malzemeden tek ürün yapılıp yalnız o ürün faturalanacaksa: önce Stok > Üretim > Reçeteler'de ürünün reçetesi açılır.",
        "Satış bölümündeki \"Projede üret\" ile reçete ve miktar seçilir. Malzemeler depodan (projede bekliyorsa oradan) çıkar, ürün toplam maliyetle projede bekler. Malzemeler ayrıca maliyet sayılmaz; ürün satılınca maliyeti sayılır.",
        "Üretim satırında önerilen birim fiyat çıkar; \"Satılan ürün olarak ekle\" ürünü ve bu fiyatı satış formuna getirir. Faturaya yalnız üretilen ürün yazılır.",
      ] },
      { id: "hakedis", title: "Tahsilat, avans ve hakediş", text: [
        "Tahsilat bölümünde ödeme ya da avans girilir; mahsup edilmemiş avans bölüm başlığında görünür.",
        "Proje hakedişleri büyük işlerde parça parça fatura kesmek içindir ve en altta kapalı durur. Hakedişte dönemde yapılan iş, avans mahsubu, teminat ve diğer kesinti girilir; onaylanınca faturası kesilebilir. Hakediş cariye yazmaz.",
      ] },
      { id: "belge", title: "Fatura ve bağlı belgeler", text: [
        "\"Fatura kes\" faturalanmamış satılan ürünleri satış faturasına getirir. Bu satırlar cariye ikinci kez yazılmaz ve stoğu tekrar düşmez. Faturalanmış kalem silinemez.",
        "Teklif, satış siparişi, irsaliye, üretim fişi, satın alma ve masraf faturaları en alttaki \"Bağlı belgeler\"de listelenir. Projeye bağlanan masraf faturaları ve gelir-gider defterindeki proje giderleri maliyete eklenir.",
      ] },
      { id: "rapor", title: "Proje raporu", text: [
        "Projeler > Proje raporu: her projenin gider türüne göre maliyeti, geliri, kârı, tahsilatı, kalan borcu ve avans bakiyesi. Excel düğmesiyle indirilir.",
      ] },
    ],
  },
  {
    slug: "kiralama", title: "Cihaz kiralama", summary: "Sözleşme, taksitler, tahsilat ve bakım", perms: ["rentals.manage", "rentals.close"], routes: ["/kiralama"],
    sections: [
      { id: "yeni", title: "Sözleşme açma", text: [
        "1. Cihaz Kiralama > Yeni sözleşme. Müşteriyi seçin.",
        "2. Kiralanan ürünleri, seri no ve adedi girin.",
        "3. Başlangıç, süre, ödeme günü, aylık kira, depozito ve bakım aralığını girin; sağdaki özet taksitleri gösterir.",
      ] },
      { id: "tahsilat", title: "Taksit tahsilatı", text: [
        "Tahsilat önce seçilen taksite, artanı en eski ödenmemiş taksitlerden başlayarak yazılır. Silinen tahsilat taksitlerden geri düşülür.",
      ] },
      { id: "bitis", title: "Uzatma ve sona erdirme", text: [
        "\"Süreyi uzat\" aynı tutarla yeni taksitler ekler. \"Sona erdir\" ya da \"İptal et\" ile sözleşme kapanır.",
      ] },
    ],
  },
  {
    slug: "periyodik-bakim", title: "Periyodik servis bakım", summary: "Periyodik servis bakım, bakım sözleşmeleri, arama ve servise çevirme", perms: ["maintenance.manage"], routes: ["/periyodik-bakim", "/periyodik-bakim/sozlesmeler"],
    sections: [
      { id: "liste", title: "Bakım listesi", text: [
        "Teknik Servis > Periyodik servis bakım sayfasında gelen ve geçmiş bakımlar listelenir. Satırda tarihi değiştirebilir, WhatsApp bakım mesajı gönderebilirsiniz.",
      ] },
      { id: "islem", title: "Bakımı sonuçlandırma", text: [
        "Müşteri kartındaki bakım kutusundan görüşme notu, \"Tekrar ara\" görevi, servise dönüştürme (servis Atanmamış listesine düşer) ya da kapatma yapılır.",
        "Listeye SMS göndermeden önce alıcıları ad, telefon ve bakım tarihiyle gösterir; işareti kaldırılan kişiye gitmez. Kapatılan ya da servise dönüşen hatırlatmaya, cep telefonu olmayana ve aynı numaraya ikinci kez gitmez; bunlar nedeniyle ayrıca listelenir.",
      ] },
      { id: "sozlesme", title: "Bakım sözleşmeleri", text: [
        "Teknik Servis > Bakım sözleşmeleri > Yeni: müşteri, başlangıç ve bitiş, bakım periyodu (ay), sözleşme bedeli, hizmet, sorumlu ve personel, adres ve kapsadığı cihazlar girilir. Numara BS ile başlar.",
        "Sözleşme bedeli başlangıç tarihinde müşterinin carisine borç yazılır; iptal edilirse cari hareketi kalkar.",
        "Sözleşme, sonraki bakım tarihi için bakım hatırlatması açar. 'Bakım servisi aç' ile servis açılır (açık servisi varken ikincisi açılmaz). Servis bitince sonraki bakım tarihi periyot kadar ilerler, bitiş tarihini geçerse durur.",
        "Durum: aktif, askıda, bitti, iptal (iptal için neden yazılır). Servis açılmamış sözleşme silinebilir. Müşteri kartında Bakım sözleşmeleri kutusunda listelenir.",
      ] },
    ],
  },
  {
    slug: "urunler", title: "Ürünler ve hizmetler", summary: "Ürün kartı, barkod, kategori, marka, birim, hizmet ve kur", perms: ["catalog.manage"], routes: ["/urunler"],
    sections: [
      { id: "urun", title: "Ürün kartı", text: [
        "Yeni ürün açarken kod ve barkod tekrarı kontrol edilir; \"Barkod üret\" EAN-13 barkod verir. Dolar alış fiyatı girilirse TL fiyat kurla hesaplanır.",
        "Stoğu olan ürün silinemez; kullanılmış ürün pasife alınır.",
      ] },
      { id: "tanimlar", title: "Kategori, marka, birim, hizmet", text: [
        "Bu tanımlar aynı sayfada satır içinde düzenlenir. Kullanılmış hizmet silinmez, pasife alınır.",
      ] },
      { id: "kur", title: "Dolar kuru", text: [
        "Kur her gün 10:00 ve 16:00'da TCMB'den alınır; elle de girilebilir.",
      ] },
    ],
  },
  {
    slug: "stok", title: "Stok ve depolar", summary: "Giriş, çıkış, transfer, " + (FEATURES.partner ? "partner malı, " : "") + "eksi stok, stok maliyeti ve üretim", perms: ["stock.viewAll", "stock.ownVan", "stock.manage"], routes: ["/stok"],
    sections: [
      { id: "hareket", title: "Giriş, çıkış ve transfer", text: [
        "Stok her zaman bir hareketle değişir. Giriş, çıkış ve depolar arası transfer Stok sayfasından yapılır; aynı depoya transfer yapılamaz.",
        "Elle yapılan hareket Hareketler sayfasından silinebilir; transferin iki ayağı birlikte silinir.",
      ] },
      { id: "toplu", title: "Toplu giriş ve açılış stoğu", text: [
        "Toplu giriş / Excel sayfasında tabloyu doldurun ya da dosya yükleyin. Örnek dosyayı indirip kullanabilirsiniz.",
        "Yanlış girilmiş bir miktar Stok durumundaki 'Düzelt' ile düzeltilir; fark stok hareketi olarak yazılır.",
      ] },
      ...(FEATURES.partner ? [{ id: "partner", title: "Partner malı ve emanet", text: [
        "Partner servisinde önce depodaki partner malı kullanılır. Eksik kalırsa açık emanet oluşur; Partner stoğu sayfasından kapatılır.",
      ] }] : []),
      { id: "eksi", title: "Eksi stok", text: [
        "Eksi stok sayfasında giriş, başka depodan alma, emanet ya da sıfırlama ile giderilir; açıklama zorunludur.",
      ] },
      { id: "maliyet", title: "Stok maliyeti", text: [
        "Alış faturası ve alış iadesi stok hareketine birim maliyet ve tutar yazar. Elle stok girişinde de isterseniz KDV hariç birim maliyet girebilirsiniz.",
        "Stok > Maliyet sayfası firma stoğunun miktarını, son alış fiyatını, ağırlıklı ortalama maliyetini ve stok değerini gösterir; Tarihe kadar ile geçmiş bir günün durumuna bakılır. Satış ve servis çıkışları ortalamayı değiştirmez.",
      ] },
      { id: "uretim", title: "Reçete ve üretim", text: [
        "Stok > Üretim > Reçeteler'de bir mamul için reçete açılır: üretim kodu, reçete miktarı (satırların kaç mamul için yazıldığı), diğer maliyetler (enerji, ambalaj gibi) ve depo. Her mamulün tek reçetesi olur.",
        "Reçeteye malzeme (stoktaki ürün) ve hizmet (işçilik) satırları eklenir. Malzemede miktar, fire ve çıkış deposu; hizmette birim bedel yazılır. Sabit miktarlı satır üretim miktarı ne olursa olsun aynı kalır.",
        "Yeni üretim'de reçete, üretim miktarı, mamul firesi, depo ve tarih seçilir; Maliyeti hesapla gerekli malzemeyi, depodaki miktarı ve maliyeti gösterir. Malzemenin birim maliyeti o günkü ortalama maliyettir, yoksa ürün kartındaki alış fiyatı.",
        "Üretimi oluştur ile malzemeler depodan çıkar, fire düşüldükten sonraki net mamul birim maliyetiyle depoya girer ve ortalama maliyetine katılır. Malzeme yetmiyorsa üretim durur; kutu işaretlenirse stok eksiye düşebilir.",
        "Üretim fişi silinmez; İptal stok hareketlerini aynı maliyetle ters yazar. Üretim yapılmış reçete silinemez, kullanımdan kaldırılır.",
      ] },
      { id: "teknisyen", title: "Depolar ve personel", text: [
        "Kişiye (personele, çalışana) ait depo yoktur; yalnız depolar ve proje depoları vardır. Stok yönetimi yetkisi olmayan personel depoların stoğunu salt okunur görür.",
      ] },
    ],
  },
  {
    slug: "fatura", title: "Fatura", summary: "Bekleyenler (faturası kesilmeyen, tahsilatı bekleyen), e-Fatura / e-Arşiv taslakları, alış ve masraf faturaları", perms: ["invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "purchase.manage"], routes: ["/fatura", "/finans/bekleyenler"],
    sections: [
      { id: "kesilecek", title: "Fatura bekleyenler", text: [
        "Muhasebe > Bekleyenler iki sekmedir. \"Faturası kesilmeyenler\": tutarı olan her biten servis ve müşterisi seçili her mağaza satışı kendiliğinden buraya düşer. Satırdan \"Fatura kes\" ya da \"Faturalanmayacak\" seçilir; aynı müşterinin servisleri seçilip tek faturada birleştirilebilir.",
        "Biten servisin sayfasında üstteki \"Fatura kes\" düğmesi fatura taslağını doğrudan açar; taslak varsa onu açar. Mağaza satışında da \"Fatura kes\" doğrudan taslağı açar.",
        "\"Tahsilatı bekleyenler\": kalanı olan servisler ve satışlar. \"Parayı kim alacak\" ile personel seçilir; seçilen personel servisi ana sayfasındaki \"Tahsilat bekleyenler\"de görür ve internet yokken de tahsilatı kaydedebilir. Aynı seçim servis sayfasındaki \"Müşteriden alınacak\" kartında da vardır. \"Tahsilat al\" servis sayfasındaki tahsilat formuna gider.",
      ] },
      { id: "taslak", title: "Taslak ve kesim", text: [
        "Taslakta alıcı bilgilerini ve tutarları kontrol edin, onay kutusunu işaretleyip faturayı kesin.",
        "e-Fatura bağlantısı henüz kurulmadı; test ortamında kesim yalnız taklit edilir.",
      ] },
      { id: "alis", title: "Alış ve masraf faturaları", text: [
        "Tedarikçiden gelen alış, alış iade ve masraf faturaları Muhasebe > Alış faturaları sayfasından elle girilir. Önce cari seçilir, sonra satırlar yazılır ve Kaydet'e basılır; belge kaydedilir ve hemen işlenir. Bir sorun çıkarsa (ör. seri no eksik) hiçbir şey yazılmaz, hata formda görünür.",
        "Kaydet ile belge no Ayarlar > Belge numaraları'ndaki AF / AI / MF sayacından verilir. Önceden kalan taslaklar açılıp Kaydet ya da İşle ile işlenebilir, silinebilir; e-Fatura ile gelen alış da önce taslak olarak açılır. Alış faturası stoklu ürünleri seçilen depoya sokar ve carinin hesabına alacak yazar; alış iade depodan çıkarır ve borç yazar; masraf faturası stoğa dokunmaz.",
        "Alış faturasında isterseniz ürün kartındaki alış fiyatı faturadaki indirimli fiyatla güncellenir. İptal, stok hareketlerini ters kayıtla geri alır ve cari satırını siler.",
      ] },
      { id: "satinalma", title: "Satın alma siparişi", text: [
        "Muhasebe > Satın alma siparişleri > Yeni: tedarikçi, depo, teslim tarihi, isterseniz proje ve satırlar (KDV hariç birim fiyat) girilir; SAS sayacından numara alır. Sipariş stoğa ve cariye dokunmaz.",
        "Gelen mal için sipariş sayfasında \"Gelen malın alış faturası\" açılır; faturada kalan miktarlar gelir. Fatura işlenince siparişin teslim alınan miktarı artar, durum Kısmi ya da Tamamlandı olur; fatura iptal edilirse geri düşer.",
        "Hiç mal gelmemiş sipariş düzenlenebilir ya da iptal edilebilir; kısmen gelmiş sipariş \"Kapat\" ile kalanı beklemeden tamamlanır.",
      ] },
      { id: "tasarim", title: "Fatura tasarımı", text: [
        "Ayarlar > Fatura tasarımı'nda şablon (klasik, çizgili tablo, sade), yazı boyutu, renk, logonun yeri ve boyutu, başlık ve firma bilgisinin altına not seçilir. Sağdaki önizleme kaydetmeden yenilenir; örnek, dövizli örnek ya da son kesilen faturayla bakılabilir.",
        "Tablodaki sıra no, ürün kodu, indirim, KDV oranı ve KDV tutarı sütunları; belge no, tip, ETTN, döviz kuru, son ödeme tarihi, \"Yalnız …\" satırı, not, banka hesapları ve teslim eden / teslim alan imza alanı ayrı ayrı açılıp kapanır. Tasarım faturanın PDF'ine ve yazdırma görünümüne uygulanır.",
        "Resmi e-Fatura / e-Arşiv belgesini alıcı entegratörün şablonuyla görür. Aynı tasarımı resmi faturada kullanmak için XSLT dosyasını indirip entegratör portalına yükleyin ya da \"Kesilen faturaya bu tasarımı göm\" kutusunu işaretleyin. Bu yol entegratörle denenmedi; ilk faturayı test ortamında kesin.",
        "Sayfanın üstündeki sekmelerle Fatura, e-Arşiv, e-İrsaliye ve Servis fişi ayrı ayrı tasarlanır; her birinin kendi XSLT tasarımları ve \"... kullan\" seçimi vardır. e-Arşivde tasarım seçilmezse faturada kullanılan tasarım geçerlidir.",
        "Kod ekranında \"Logo ekle\" seçilen resmi koda gömer; \"Firma logosunu ekle\" Ayarlar > Genel'deki logoyu kullanır, logo değişince tasarımlar da güncellenir. Dış adresten resim ya da stil yüklenemez.",
        "Servis fişinde XSLT tasarımı kullanılıyorsa servisteki \"Fişi aç\", \"PDF indir\" ve WhatsApp ile paylaşılan bağlantı formu o tasarımla verir (tasarım sunucuda çizilir, kodu tarayıcıya gitmez). Sunucuda PDF üretilemezse aynı tasarımla yazdırma sayfası açılır; orada \"Yazdır / PDF kaydet\" ile yazdırma penceresinden \"PDF olarak kaydet\" seçilir. \"Hazır görünümle aç\" ve \"Hazır şablonla PDF indir\" hazır şablonu verir.",
      ] },
    ],
  },
  {
    slug: "finans", title: "Muhasebe", summary: "Kasalar, müşteri borçları, faturalar, çek / senet, gelir / gider", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables", "finance.reports", "finance.incomeExpense", "earnings.all", "earnings.own"], routes: ["/finans"],
    sections: [
      { id: "kasa", title: "Kasalar", text: [
        "Para her zaman bir kasa hareketiyle değişir; bakiye hareketlerin toplamıdır. Kasalar sayfasında dönem seçip hareketleri görür, kasalar arasında transfer yaparsınız.",
        "Personel kasası \"Merkeze teslim\" ile boşaltılır. Kasa kapatma geri alınabilir. Merkez kasa ve masraf merkezi tanımları Kasalar sayfasının altındadır.",
      ] },
      { id: "banka", title: "Bankalar", text: [
        "Banka hesapları Muhasebe > Bankalar'da tanımlanır; liste, bakiye ve hareketler de oradadır. Kartla ödemede de havalede de banka hesabı seçilir; ayrı POS tanımı yoktur.",
        "Formda hesap adı, banka, tür, IBAN ve para birimi görünür; kredi kartı, KMH, kredi ve vadeli hesabın alanları tür seçilince gelir. Kart komisyonu ve kart parasının yatma günü (valör) \"Diğer seçenekler\" altındadır; boşsa komisyon 0, valör 0 gündür. Yatma günü cumartesi, pazar ya da resmî tatile denk gelirse sonraki iş gününe kayar (arefe ve 28 Ekim iş günü sayılır).",
      ] },
      { id: "alacak", title: "Müşteri borçları", text: [
        "Müşteri ve servis bazında borçlar listelenir. Buradan tahsil edebilir, ödeme sözü girebilir, WhatsApp hatırlatması" + (FEATURES.sanalPos ? " ya da ödeme linki" : "") + " gönderebilirsiniz.",
      ] },
      { id: "hakedis", title: "Personel hakedişleri", text: [
        "Ay, durum ve personele göre süzülür. Toplu ödeme yalnız ekranda listelenen bekleyen hakedişleri öder.",
        "Satış faturasına elle hakediş: fatura sayfasındaki \"Personel hakedişi\" kutusunda personel ve tutar girilir; hakediş o kişinin listesinde \"Satış primi\" olarak bekler. Taslak silinir ya da fatura iptal edilirse bekleyen hakediş de silinir; ödenmiş olan kalır.",
      ] },
      ...(FEATURES.sanalPos ? [{ id: "online", title: "Online tahsilat", text: [
        "Ödeme sağlayıcısı açıksa ödeme linki oluşturulur; kopyalanabilir, SMS ya da WhatsApp ile gönderilebilir. Müşteri linkte tutarı görüp kartla öder.",
      ] }] : [{ id: "dekont", title: "Banka dekontları", text: [
        "Banka ve sanal POS bağlantısı yoktur. Havale / EFT dekontu tahsilatta \"Havale\" seçilip banka hesabıyla elle girilir; diğer banka hareketleri Bankalar'da hesabın sayfasındaki banka fişiyle ya da internet şubesinden alınan ekstrenin aktarımıyla yazılır.",
      ] }]),
      { id: "gelirgider", title: "Gelir / gider", text: [
        "Kira, elektrik, yakıt, maaş gibi servis dışı giderler ve kira, faiz gibi diğer gelirler aylık listeye girilir. Kategori seçilmezse kalem adından tahmin edilir (örn. \"Ofis kirası\" Kira'ya düşer).",
        "Her kalemde harcama tarihi, masraf merkezi, proje, şube, personel ve gider için araç seçilebilir. \"Her ay tekrarlanır\" kalemler ay başında yeni aya kendiliğinden açılır (Kategoriler sayfasından kapatılabilir) ya da \"Bu aya aktar\" ile elle aktarılır.",
        "Kalem adına tıklayınca fiş / belge görseli eklenir ve gider bir ya da birkaç projeye oranla dağıtılır; her proje kendi payını maliyetinde görür. Toplam %100'ü geçemez.",
      ] },
      { id: "kategori", title: "Gelir / gider kategorileri", text: [
        "Gelir / gider > Kategoriler: hazır gelir ve gider kategorileri gelir; ad, sıra ve etkinlik değiştirilir, yenisi eklenir. Kullanılan kategori silinmez, pasife alınır.",
        "Masraf faturasındaki \"Gider kalemi\" bu kategorilerden seçilir; böylece masraf faturaları da raporda doğru kategoride görünür. Masraf merkezleri Ayarlar > Ödeme'de tanımlanır.",
      ] },
      { id: "butce", title: "Gider bütçesi", text: [
        "Her gider kategorisine aylık bütçe girilir; yanında gerçekleşen, kalan ve kullanım yüzdesi görünür. \"Önceki aydan kopyala\" ya da \"yıl sonuna kadarki aylar\" seçeneğiyle hızlı doldurulur.",
      ] },
      { id: "rapor", title: "Raporlar", text: [
        "Gelir / gider raporu: günlük (ayın günleri), aylık (yılın ayları) ya da yıllık (son 5 yıl). Kalemler yazıldığı gibi, işlenmiş masraf faturaları KDV hariç sayılır (Kâr / Zarar ile aynı); personel kartlarındaki maaş tahakkuku, prim, fazla mesai, personel masrafı ve SGK da Personel kategorisinde gider olarak gelir.",
        "Banka / kasa fişiyle girilen gider, banka masrafı, komisyon ve faiz, POS komisyonu, kredi faizi ve kredi kartı faiz / masrafı da rapora kendiliğinden girer. Aynı gideri gelir-gider listesine ayrıca yazmayın: aynı ay aynı tutarda başka kayıt varsa kayıt sırasında uyarı çıkar, gerçekten ayrı bir giderse \"Ayrı bir gider, yine de kaydet\" işaretlenir. Raporda ve ay sayfasında \"Olası çift kayıt\" uyarısı görünür.",
        "Alt tablolar kategoriye ya da masraf merkezine göre kırılır; seçilen dönem önceki dönemle (önceki ay / önceki yıl) ve gider bütçesiyle yan yana gösterilir. Excel düğmesiyle indirilir.",
        "Kâr / Zarar sayfası yukarıdan aşağı tek akıştır (Wolvox'taki gibi, KDV hariç): satış − iadeler − ürün maliyeti = Ürün kârı; sonra işçilik ve hizmet geliri eklenir, dış servis, personel hakedişi ve satıcı primi düşülür, proje kârı ve diğer gelirler eklenir, buradaki giderler (masraf faturaları KDV hariç) düşülür = Net kâr. KDV dahil satış tutarı yalnız satış satırında küçük yazar.",
      ] },
      { id: "satis-raporu", title: "Satış raporları", text: [
        "Muhasebe > Satış raporları, Wolvox'taki gibi yalnız kesilen satış faturalarından hesaplanır; iade faturaları düşülür. Faturası kesilmemiş servis, mağaza satışı ve proje kalemi rapora girmez (onlar Muhasebe > Bekleyenler'de görünür).",
        "Sekmeler: Özet (fatura satırının kaynağı: servisten, mağaza satışından, projeden ya da doğrudan fatura), Ürün ve hizmet, Kategori, Marka, Müşteri, Müşteri grubu (grup, ara grup ya da alt grup), Aylık analiz (ürün, müşteri, grup ya da kategori satırlarıyla, en çok 24 ay) ve Satırlar. Bir satıra tıklayınca o ürünün ya da müşterinin fatura satırları açılır.",
        "Tutarlar faturadaki KDV hariç tutardır (fatura geneli iskonto düşülmüş); KDV dahil tutar yanında yazar.",
        "Maliyet, brüt kâr ve kâr oranı yalnız \"Satış raporlarında maliyet ve kâr\" yetkisi olanlara görünür. Maliyet alış maliyetidir (KDV hariç): servisten ya da satıştan aktarılan satırda o belgedeki alış fiyatı, diğerlerinde ürünün ortalama maliyeti. Brüt kâra hakediş, prim ve işletme giderleri dahil değildir.",
        "Excel ve PDF düğmeleri ekrandaki sekmeyi ve süzgeçleri indirir (Finans raporlarını Excel'e aktar yetkisi gerekir).",
      ] },
      { id: "cari-hareket", title: "Cari hareket raporu", text: [
        "Muhasebe > Cari hesaplar > Hareketler: bütün carilerin hareketleri tarih aralığı, cari türü, işlem türü, borç / alacak, müşteri grubu, özel kod, cari adı ve belge numarasıyla süzülür; işlem türüne göre toplam da görünür.",
        "Aylık analiz sekmesi cari başına ay ay borç, alacak ya da net hareketi verir. İkisi de Excel ve PDF olarak indirilir.",
      ] },
    ],
  },
  {
    slug: "personel", title: "Personel", summary: "Personel kartı, maaş, avans, izin, zimmet ve personel raporu", perms: ["hr.view", "hr.manage", "hr.salary"], routes: ["/personel"],
    sections: [
      { id: "kart", title: "Personel kartı", text: [
        "Personel > Yeni personel: ad, soyad, sicil no, görev, şube, iletişim, acil durum kişisi, işe giriş ve çıkış tarihi, banka ve IBAN, yıllık izin hakkı.",
        "Personel sisteme giren bir kullanıcıysa kartta kullanıcı seçilir; o zaman servis ve satış hakedişleri de kartta ve personel raporunda görünür.",
        "İşten çıkış tarihi girilip \"Çalışıyor\" işareti kaldırılınca personel listede ayrıldı olarak görünür; geçmiş kayıtları silinmez.",
        "Özlük belgeleri (sözleşme, kimlik fotokopisi, sağlık raporu) kartın altındaki dosyalar bölümüne eklenir.",
      ] },
      { id: "maas", title: "Maaş, prim ve fazla mesai", text: [
        "Maaş bölümüne net ya da brüt maaş ve geçerlilik tarihi girilir; zam yapılınca yeni tarihli satır eklenir, eskisi geçmişte kalır. Maaşın üstüne binen SGK işveren payı ve diğer işveren maliyeti aylık tutar olarak girilirse tahakkukta ayrı bir SGK satırı yazılır.",
        "Personel > Maaş ve ödemeler > \"maaşlarını tahakkuk et\": seçilen ay için çalışan tüm personelin alacağına maaş yazılır; o ay tahakkuku olanlar atlanır.",
        "Prim, ek ödeme, personel masrafı kartta \"Hak ekle\" ile; fazla mesai saat ve saat ücretiyle girilir, tutar kendiliğinden hesaplanır.",
      ] },
      { id: "odeme", title: "Ödeme ve avans", text: [
        "Ödeme ve avans kasadan ya da bankadan çıkar ve kasa hareketine personel adıyla yazılır. Kart üstündeki \"ödenecek\" maaş + hak − ödeme, \"açık avans\" verilen avans − mahsup edilen avanstır.",
        "Avans mahsubu, verilen avansı ödenecek tutardan düşer; açık avanstan fazla mahsup yapılamaz.",
        "Yanlış girilen ödeme ya da avans silinince kasa hareketi düzeltme kaydıyla geri alınır.",
      ] },
      { id: "izin", title: "İzin takibi", text: [
        "Kartta İzinler bölümünden yıllık, mazeret, raporlu ya da ücretsiz izin girilir. Gün boş bırakılırsa hafta içi günleri sayılır.",
        "Yıllık izin, hak + devreden izinden fazla girilemez. Personel > İzinler sayfası yıl bazında hak, kullanılan ve kalanı ve bugün izinde olanları gösterir; her kişinin yıllık izin hakkı orada satırdaki Düzenle ile değiştirilir (sınır yok, yazılan gün kaydedilir) (devreden izin personel kartında).",
      ] },
      { id: "zimmet", title: "Zimmet", text: [
        "Kartta Zimmet bölümüne personele verilen araç, telefon, alet ya da cihaz seri no ile yazılır; aynı seri no başka personelde açıkken tekrar verilemez. Geri alınınca \"İade al\" düğmesine basılır.",
      ] },
      { id: "rapor", title: "Personel raporu", text: [
        "Personel > Personel raporu: seçilen ayın personel başına maaş, prim, fazla mesai, masraf, SGK ve hakediş toplamı ile bugünkü açık avans ve ödenecek bakiyeleri. Excel ile indirilir.",
        "Maaş ve ödemeler sayfası ayın tüm personel hareketlerini (ödeme geçmişi) personel ve türe göre süzer, Excel ile indirir.",
        "Personel maliyeti gelir / gider raporuna kendiliğinden girer; maaşı ayrıca gelir-gider listesine yazmayın, iki kez sayılır.",
      ] },
    ],
  },
  {
    slug: "partnerler", title: "Partner firmalar", summary: "Partner ekleme, cari, kasa ve depo", perms: ["partners.manage"], routes: ["/ayarlar/partnerler", "/finans/partner-ozet"],
    sections: [
      { id: "ekle", title: "Partner ekleme", text: [
        "Partner eklenince kendine ait kasa ve depo kendiliğinden açılır.",
      ] },
      { id: "cari", title: "Partner cari", text: [
        "Partner özeti, bizim yaptığımız tahsilatları, firma hakedişini ve ödeşmeleri gösterir. Partner servisinde kart ve havale partner kasasına \"partner tahsil etti\" olarak yazılır.",
      ] },
    ],
  },
  {
    slug: "ayarlar-genel", title: "Genel ayarlar ve şubeler", summary: "Firma bilgileri, logo, giriş güvenliği ve şubeler", perms: ["settings.general"], routes: ["/ayarlar/genel", "/ayarlar/subeler"],
    sections: [
      { id: "firma", title: "Firma bilgileri", text: [
        "Firma adı, logo, telefonlar, e-postalar, adres ve teklif bilgileri Genel ayarlar sayfasından girilir. Logo teklif ve servis formlarında çıkar.",
      ] },
      { id: "subeler", title: "Şubeler", text: [
        "Şube ekleyip düzenleyebilirsiniz. Ana şube ve kullanıcısı olan şube silinmez.",
      ] },
    ],
  },
  {
    slug: "kullanicilar", title: "Kullanıcılar, roller ve menü", summary: "Kullanıcı açma, rol yetkileri, kişiye özel yetki, yetki tablosu ve menü düzeni", perms: ["users.manage", "roles.manage"], routes: ["/ayarlar/kullanicilar", "/personel/yetkiler", "/ayarlar/menu"],
    sections: [
      { id: "kullanici", title: "Kullanıcı açma", text: [
        "Kullanıcılar sayfasında ad, e-posta, rol, şube ve şifre girilir. Pasif kullanıcı giriş yapamaz; kaydı olan kullanıcı silinmez, pasife alınır.",
      ] },
      { id: "rol", title: "Roller ve yetki tablosu", text: [
        "Personel > Yetkiler sayfasında (yalnız yönetici görür) her rolün yetkileri seçilir. Yetki tablosunda tüm rolleri yan yana işaretleyip \"Yetkileri kaydet\" ile tek seferde kaydedebilirsiniz.",
        (FEATURES.partner ? "Süperadmin ve Partner rolleri kilitlidir." : "Süperadmin rolü kilitlidir.") + " Kendi rolünüzün yetkilerini değiştirirken uyarı çıkar.",
        "Rolde \"Satış temsilcisi\" işaretli kişiler satıcı ve görev listelerinde, \"Saha personeli\" işaretli kişiler personel listelerinde çıkar.",
      ] },
      { id: "kisi-yetki", title: "Kişiye özel yetki", text: [
        "Personel > kişinin kartını açın > Yetkiler (yalnız yönetici görür). Yetkiler önce rolden gelir; bir kişiye rolünde olmayan yetkiyi \"Ver\", rolünde olanı \"Al\" ile değiştirebilirsiniz. Aynı roldeki diğer kişiler etkilenmez.",
        "Her satırda yetkinin açık mı kapalı mı olduğu ve rolden mi, kişiye özel mi geldiği görünür. Modül başlığına tıklayınca o modülün yetkileri açılır.",
        "Yalnız yönetici (Süperadmin) görür ve değiştirir; kendi yetkilerinizi değiştiremezsiniz. Süperadmin her yetkiye sahiptir, ona kişiye özel yetki uygulanmaz. Her değişiklik işlem geçmişine yazılır.",
      ] },
      { id: "menu", title: "Menü düzeni", text: [
        "Sol menünün sırası, adları, favorileri ve gizlenenleri firma geneli için ayarlanır. Görünürlüğü yine yetkiler belirler.",
        "Menü sade tutulur: teklif, sipariş, irsaliye ve mağaza satışı Satış'ta; bakım, görevler ve canlı takip Teknik Servis menüsünde; SMS Müşteriler'dedir. Az kullanılan alt sayfalar (ör. Krediler, Sayım, Kategoriler) menüde değil, sayfanın üstündeki sekmelerdedir; Menü düzeninde \"(sekmede)\" yazan alt menünün \"Gizle\" işareti kaldırılırsa menüde de görünür.",
      ] },
    ],
  },
  {
    slug: "odeme-entegrasyon", title: "Entegrasyonlar", summary: "SMS, e-Fatura, e-posta ve haritalar", perms: ["settings.integrations"], routes: ["/ayarlar/entegrasyonlar"],
    sections: [
      { id: "entegrasyon", title: "Entegrasyonlar", text: [
        "SMS sağlayıcıları, e-Fatura, e-posta ve Google Haritalar Entegrasyonlar sayfasından açılır. Şifre ve anahtar alanları kaydedildikten sonra gösterilmez; değiştirmek için yeniden yazın.",
        "Google Haritalar açıksa adres formlarında Google adres önerisi çıkar; harita görünümü OpenStreetMap olarak kalır.",
      ] },
    ],
  },
  {
    slug: "islem-gecmisi", title: "İşlem geçmişi", summary: "Kim, ne zaman, neyi değiştirdi", perms: ["audit.view"], routes: ["/ayarlar/islem-gecmisi"],
    sections: [
      { id: "kayit", title: "Neler kaydedilir?", text: [
        "Her ekleme, değişiklik ve silme kendiliğinden kaydedilir: kim yaptı, ne zaman, hangi kayıtta, hangi alan neyden neye değişti. Gizli alanlar yalnız \"kayıtlı\" olarak görünür.",
      ] },
      { id: "arama", title: "Süzme", text: [
        "Kişi, işlem türü, kayıt türü ve tarih aralığıyla süzebilirsiniz.",
      ] },
    ],
  },
  {
    slug: "yedekleme", title: "Veritabanı ve yedek", summary: "Otomatik yedek, dışa ve içe aktarma", perms: ["backup.create", "backup.restore"], routes: ["/ayarlar/yedekleme"],
    sections: [
      { id: "yedek", title: "Yedek alma", text: [
        "Ayarlar > Veritabanı ve yedek. Şifre sorulmaz.",
        "Otomatik yedek her gece kendiliğinden alınır ve sunucuda saklanır. \"Şimdi yedek al\" ile istediğiniz an bir yedek daha alınır.",
        "\"Dışa aktar\" şu anki hâli fotoğraf ve belgelerle tek dosya olarak bilgisayarınıza indirir. Dosya bu sistemin anahtarıyla şifrelidir; bu sistemde şifresiz açılır.",
      ] },
      { id: "geri", title: "İçe aktarma (yedekten geri dönme)", text: [
        "Seçilen yedek şimdiki verilerin yerine geçer; yedekten sonra girilen her şey silinir. Yetki: Yedekten geri yükleme.",
        "1. İçe aktar bölümünde sunucudaki bir yedeği seçin ya da bilgisayardan .sonkayedek dosyasını seçin.",
        "2. \"İçe aktar\"a basın ve \"Emin misiniz?\" sorusuna Tamam deyin.",
        "Yüklemeden önce şimdiki hâlin yedeği kendiliğinden alınır (listede \"İçe aktarmadan önce\"). Yükleme tek işlemde yapılır: hata olursa veritabanı değişmez.",
        "Eskiden elle şifreyle alınmış bir dosyada şifre sorulur. Uygulamanın eski bir sürümünden alınmış yedek uygulamadan yüklenmez; sunucuda README adımlarıyla yüklenir.",
      ] },
    ],
  },
  {
    slug: "profil", title: "Profil ve bildirimler", summary: "Şifre değiştirme ve telefon bildirimleri", perms: [], routes: ["/ayarlar/profil"],
    sections: [
      { id: "sifre", title: "Şifre değiştirme", text: [
        "Ayarlar > Profil sayfasında mevcut şifrenizi ve yeni şifreyi iki kez yazın. Şifre alanları boş bırakılırsa şifre değişmez.",
        ...(FEATURES.santral ? ["Telefon alanına cep numaranızı yazarsanız santralden tıklayarak arama bu numaraya gelir."] : []),
      ] },
      { id: "bildirim", title: "Telefon bildirimleri", text: [
        "\"Bildirimleri aç\" ile bu cihaz bildirim alır; her cihaz ayrı açılır. iPhone'da önce siteyi ana ekrana ekleyin.",
      ] },
    ],
  },
];

const trLower = (s: string) => s.toLocaleLowerCase("tr-TR");

/** Kullanıcının görebileceği konular (sıra korunur). */
export function visibleTopics(canAny: (perms: string[]) => boolean): GuideTopic[] {
  return GUIDE.filter((t) => !t.routes.some((r) => routeOff(r)) && (!t.perms.length || canAny(t.perms)));
}

/** Açık sayfanın yoluna en uzun önekle eşleşen konu. */
export function topicForPath(topics: GuideTopic[], path: string): GuideTopic | undefined {
  let best: { t: GuideTopic; len: number } | undefined;
  for (const t of topics) for (const r of t.routes) {
    const ok = r === "/" ? path === "/" : path === r || path.startsWith(r + "/");
    if (ok && (!best || r.length > best.len)) best = { t, len: r.length };
  }
  return best?.t;
}

/** Arama: her kelime başlıkta ya da metinde geçen bölümler. */
export function searchGuide(topics: GuideTopic[], q: string) {
  const words = trLower(q).split(/\s+/).filter((w) => w.length >= 2);
  if (!words.length) return [];
  const hits: { topic: GuideTopic; section: GuideSection; snippet: string }[] = [];
  for (const topic of topics) for (const section of topic.sections) {
    const hay = trLower([topic.title, section.title, ...section.text].join(" "));
    if (words.every((w) => hay.includes(w))) {
      const line = section.text.find((l) => words.some((w) => trLower(l).includes(w))) ?? section.text[0] ?? "";
      hits.push({ topic, section, snippet: line.replace(/^(- |\d+\. )/, "") });
    }
  }
  return hits;
}

/** ?sayfa= değeri: yalnız sitedeki bir yol. */
export function safeReturnPath(v: string | undefined): string | null {
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.includes("\\") || v.length > 300) return null;
  return v;
}
