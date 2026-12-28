import { FEATURES } from "./features";
// Entegrasyon tanımları (16-ayarlar.md "Canlı doğrulama"). Gizli alanlar kaydedildikten sonra ekrana geri yazılmaz.
export type IntField = { k: string; label: string; secret?: boolean; type?: "text" | "number" | "select" | "bank"; options?: [string, string][]; def?: string; hint?: string;
  /** Yalnız e-Fatura ekranı: alanın durduğu bölüm ve "Gelişmiş" altında kapalı durup durmadığı. */
  sec?: "genel" | "BIRFATURA" | "EDM" | "irs" | "irs-EDM"; adv?: boolean };
export type IntDef = { key: string; slug: string; label: string; group: string; desc: string; fields: IntField[]; testMode?: string; payment?: boolean; note?: string; pos?: boolean };

const BANK: IntField = { k: "bankAccountId", label: "Tahsilatın yazılacağı banka hesabı", type: "bank" };
const smsFields: IntField[] = [
  { k: "username", label: "Kullanıcı adı" },
  { k: "password", label: "Şifre", secret: true },
  { k: "header", label: "Gönderici başlığı (SMS başlığı)" },
];
// Belgesine ulaşılamayan sağlayıcılar: gönderim adresi sağlayıcının API belgesinden şablon olarak girilir.
const tplFields: IntField[] = [
  ...smsFields,
  { k: "sendUrl", label: "Gönderim adresi şablonu", secret: true, hint: "Sağlayıcının HTTP API belgesindeki tam adres; yerine konanlar: {kullanici} {sifre} {baslik} {numaralar} {numaralar90} {mesaj}" },
  { k: "okPattern", label: "Başarılı yanıt kalıbı", hint: "Başarılı gönderimde yanıtta geçen metin ya da düzenli ifade (belgeden)" },
];

const ALL_INTEGRATIONS: IntDef[] = [
  { key: "OZTEKCELL", slug: "oztek", label: "Öztekcell SMS", group: "SMS", desc: "Tek kişiye, toplu ve periyodik bakım SMS'leri. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: tplFields },
  { key: "NETGSM", slug: "netgsm", label: "NetGSM SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.",
    fields: [{ k: "username", label: "Kullanıcı adı (abone no)", hint: "NetGSM panelindeki API kullanıcısı; panelde API erişimi ve sunucu IP izni açık olmalı" }, { k: "password", label: "API şifresi", secret: true }, { k: "header", label: "Gönderici başlığı (SMS başlığı)", hint: "Hesapta onaylı 3–11 karakter" }] },
  { key: "VERIMOR", slug: "verimor", label: "Verimor SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.",
    fields: [{ k: "username", label: "Hesap numarası", hint: "90 ile başlayan 12 haneli numara (ör. 90850…)" }, { k: "password", label: "API şifresi", secret: true, hint: "Verimor panelinde API için belirlenen şifre; sunucu IP'sine izin verilmeli" }, { k: "header", label: "Gönderici başlığı (boşsa hesaptaki ilk başlık)" }] },
  { key: "POSTAGUVERCINI", slug: "postaguvercini", label: "Posta Güvercini SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: tplFields },
  { key: "ILETIMERKEZI", slug: "iletimerkezi", label: "İleti Merkezi SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.",
    fields: [{ k: "apiKey", label: "API anahtarı (key)", hint: "Panel → Ayarlar → Güvenlik → API erişimi" }, { k: "apiHash", label: "API hash", secret: true }, { k: "header", label: "Gönderici başlığı (SMS başlığı)" },
      { k: "iys", label: "İYS", type: "select", options: [["0", "Bilgilendirme (İYS yok)"], ["1", "Ticari ileti (İYS kontrollü)"]], def: "0" }, { k: "iysList", label: "İYS alıcı tipi", type: "select", options: [["BIREYSEL", "Bireysel"], ["TACIR", "Tacir"]], def: "BIREYSEL" }] },
  // [KADİR] e-Fatura / e-Arşiv: entegratör BirFatura (REST) ya da EDM (SOAP). Kapalıyken fatura kesilmez; "Deneme" yerel kesim yapar (resmi değil);
  // "Entegratöre gönder" seçili entegratöre yollar, "test ortamı" işaretliyse entegratörün test sunucusuna. Ayrıntı: lib/einvoice/.
  { key: "EFATURA", slug: "e-fatura", label: "e-Fatura / e-Arşiv", group: "Fatura", testMode: "Entegratörün test ortamı (resmi değil)",
    desc: "BirFatura ya da EDM üzerinden. Alıcı e-Fatura mükellefiyse e-Fatura, değilse e-Arşiv kesilir; kesilen faturadaki ürünler stoktan düşer.",
    note: "Firma bilgileri (unvan, VKN, vergi dairesi, adres) Ayarlar > Genel sayfasından alınır. Gönderim hatası faturayı geri almaz; hata faturada yazar, \"Yeniden gönder\" ile denenir.",
    fields: [
      { k: "mode", label: "Kesim", type: "select", options: [["PASIF", "Deneme: Sonka'da kesilir, entegratöre gitmez (resmi değil)"], ["AKTIF", "Entegratöre gönder"]], def: "PASIF", sec: "genel" },
      { k: "provider", label: "Entegratör", type: "select", options: [["BIRFATURA", "BirFatura"], ["EDM", "EDM Bilişim"]], def: "BIRFATURA", sec: "genel" },
      { k: "scenario", label: "e-Fatura senaryosu", type: "select", options: [["TEMEL", "Temel fatura"], ["TICARI", "Ticari fatura (alıcı kabul / red verebilir)"]], def: "TEMEL", sec: "genel" },
      { k: "zeroVatCode", label: "KDV %0 satırlarda istisna kodu", def: "351", hint: "GİB KDV muafiyet kodu; 351 = İstisna olmayan diğer (doğrulanmadı: muhasebecinize sorun)", sec: "genel" },
      { k: "lowCreditThreshold", label: "Kontör uyarı sınırı", type: "number", def: "50", sec: "genel" },
      { k: "bfApiKey", label: "BirFatura: API anahtarı (X-Api-Key)", secret: true, sec: "BIRFATURA" },
      { k: "bfSecretKey", label: "BirFatura: gizli anahtar (X-Secret-Key)", secret: true, sec: "BIRFATURA" },
      { k: "bfIntegrationKey", label: "BirFatura: entegrasyon anahtarı (X-Integration-Key)", secret: true, hint: "BirFatura panelinde Entegrasyonlar bölümünden alınır", sec: "BIRFATURA" },
      { k: "bfLiveUrl", label: "BirFatura: canlı adres", def: "https://uygulama.edonustur.com", sec: "BIRFATURA", adv: true },
      { k: "bfTestUrl", label: "BirFatura: test adresi", def: "", hint: "BirFatura'nın verdiği test adresi. Boşsa test ortamında gönderim yapılmaz", sec: "BIRFATURA", adv: true },
      { k: "bfPortalUrl", label: "BirFatura: portal adresi", def: "https://uygulama.edonustur.com", hint: "e-Arşiv iptali portaldan yapılır", sec: "BIRFATURA", adv: true },
      { k: "edmUsername", label: "EDM: kullanıcı adı", sec: "EDM" },
      { k: "edmPassword", label: "EDM: şifre", secret: true, sec: "EDM" },
      { k: "edmSenderAlias", label: "EDM: gönderici etiketi (GB)", hint: "Ör. urn:mail:defaultgb@firmaniz.com.tr; e-Fatura için gerekir", sec: "EDM" },
      { k: "edmLiveUrl", label: "EDM: canlı servis adresi", def: "https://portal2.edmbilisim.com.tr/EFaturaEDM/EFaturaEDM.svc", sec: "EDM", adv: true },
      { k: "edmTestUrl", label: "EDM: test servis adresi", def: "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EFaturaEDM.svc", sec: "EDM", adv: true },
      { k: "edmSoapAction", label: "EDM: SOAPAction öneki", def: "http://tempuri.org/EFaturaEDMPort/", hint: "Doğrulanmadı; EDM'nin WSDL'indeki soapAction değerlerinin başı", sec: "EDM", adv: true },
      { k: "edmPortalUrl", label: "EDM: portal adresi", def: "https://portal2.edmbilisim.com.tr", hint: "e-Arşiv iptali portaldan yapılır", sec: "EDM", adv: true },
      { k: "despatchUse", label: "e-İrsaliye", type: "select", options: [["EVET", "Kullan: satış ve alış iade irsaliyeleri e-İrsaliye olarak gönderilebilir"], ["HAYIR", "Kullanma"]], def: "EVET", hint: "Kesim \"Deneme\" ise e-İrsaliye de yalnız Sonka'da deneme kaydı olur. BirFatura'da aynı anahtarlar kullanılır", sec: "irs" },
      { k: "edmDespatchSenderAlias", label: "EDM: e-İrsaliye gönderici etiketi (GB)", hint: "Ör. urn:mail:irsaliyegb@firmaniz.com.tr; e-Fatura etiketinden ayrıdır", sec: "irs-EDM" },
      { k: "edmDespatchLiveUrl", label: "EDM: e-İrsaliye canlı servis adresi", def: "https://portal2.edmbilisim.com.tr/EFaturaEDM/EIrsaliyeEDM.svc", sec: "irs-EDM", adv: true },
      { k: "edmDespatchTestUrl", label: "EDM: e-İrsaliye test servis adresi", def: "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EIrsaliyeEDM.svc", hint: "Doğrulanmadı; EDM'nin verdiği test adresiyle değiştirin", sec: "irs-EDM", adv: true },
      { k: "edmDespatchSoapAction", label: "EDM: e-İrsaliye SOAPAction öneki", def: "http://tempuri.org/EIrsaliyeEDMPort/", hint: "Doğrulanmadı; EDM'nin e-İrsaliye WSDL'indeki soapAction değerlerinin başı", sec: "irs-EDM", adv: true },
    ] },
  { key: "ODEAL_EFATURA", slug: "odeal", label: "Ödeal e-Fatura", group: "Fatura", pos: true, desc: "Tamamlanan servis Ödeal POS'a sepet olarak gider; cihazda onaylanınca fatura kesilir, fatura no servise işlenir.",
    note: "Kapalıyken servislerden Ödeal'a gönderilemez; fatura no elle girilebilir.",
    fields: [{ k: "apiUrl", label: "API adresi" }, { k: "deviceCode", label: "Cihaz kodu", hint: "Ödeal POS uygulamasında cihaza verilen kod, ör. OFIS-POS" }, { k: "merchantKey", label: "İş yeri anahtarı (merchant key)", secret: true }, { k: "secretKey", label: "Gizli anahtar (secret key)", secret: true }] },
  { key: "ODEAL_PAY", slug: "odeal-tahsilat", label: "Ödeal online tahsilat", group: "Online tahsilat", payment: true, testMode: "Test (sandbox)",
    desc: "Ödeal ÖdeLink ile ödeme; sonuç Ödeal'a sorularak doğrulanır, müşterinin borcu kendiliğinden düşer ve seçilen banka hesabına yazılır.",
    note: "Ödeal panelinde webhook adresine sitenin /api/odeal/odelink yolunu yazın (ör. https://alanadiniz.com/api/odeal/odelink) ve verilen whsec_ ile başlayan anahtarı aşağıya girin.",
    fields: [BANK, { k: "clientId", label: "Client ID" }, { k: "clientSecret", label: "Client Secret", secret: true }, { k: "merchantNo", label: "Üye işyeri no (X-External-Merchant-Id)" },
      { k: "webhookSecret", label: "Webhook imza anahtarı (whsec_…)", secret: true, hint: "Boşsa sonuç yalnız müşteri sayfaya dönünce ve \"Ödeme durumunu sorgula\" ile doğrulanır" }, { k: "linkValidityDays", label: "Link geçerlilik süresi (gün)", type: "number", def: "15" }] },
  { key: "PAYTR", slug: "paytr", label: "PayTR online tahsilat", group: "Online tahsilat", payment: true, testMode: "Test modu (gerçek para çekilmez)",
    desc: "Ödeme linki; kart formu PayTR çerçevesinde açılır, sonuç PayTR'nin imzalı bildirimiyle doğrulanır.",
    note: "PayTR Mağaza Paneli → Destek & Kurulum → Ayarlar → Bildirim URL alanına sitenin /api/odeme/paytr/bildirim yolunu yazın (ör. https://alanadiniz.com/api/odeme/paytr/bildirim). Bu adres yazılmazsa ödemeler kaydedilmez.",
    fields: [{ k: "merchantId", label: "Mağaza no (merchant_id)" }, BANK, { k: "merchantKey", label: "Mağaza parola (merchant_key)", secret: true }, { k: "merchantSalt", label: "Mağaza gizli anahtar (merchant_salt)", secret: true }, { k: "linkValidityDays", label: "Link geçerlilik süresi (gün)", type: "number", def: "15" }] },
  { key: "IYZICO", slug: "iyzico", label: "iyzico online tahsilat", group: "Online tahsilat", payment: true, testMode: "Sandbox (deneme ortamı)",
    desc: "Ödeme linki; sonuç iyzico'ya sorularak doğrulanır, müşterinin borcu kendiliğinden düşer.",
    fields: [{ k: "apiKey", label: "API anahtarı" }, { k: "secretKey", label: "Güvenlik anahtarı (secret key)", secret: true }, BANK, { k: "linkValidityDays", label: "Link geçerlilik süresi (gün)", type: "number", def: "15" }] },
  { key: "SMTP", slug: "eposta", label: "E-posta (SMTP)", group: "Diğer", desc: "Teklifler PDF ekiyle buradan e-postayla gider.",
    note: "Kurumsal posta genelde 465 / SSL; Gmail'de uygulama şifresi gerekir.",
    fields: [{ k: "host", label: "SMTP sunucusu" }, { k: "port", label: "Port", type: "number", def: "465" }, { k: "security", label: "Güvenlik", type: "select", options: [["SSL", "SSL (port 465)"], ["STARTTLS", "STARTTLS (port 587)"]], def: "SSL" },
      { k: "username", label: "Kullanıcı adı" }, { k: "password", label: "Şifre", secret: true }, { k: "fromName", label: "Gönderen adı" }, { k: "fromEmail", label: "Gönderen e-posta", hint: "Boşsa kullanıcı adı kullanılır" }] },
  { key: "WHATSAPP", slug: "whatsapp", label: "WhatsApp Business API", group: "Diğer",
    desc: "Teklif, sipariş ve ekstre gibi belgeleri PDF ekiyle otomatik göndermek için. Henüz bir sağlayıcıya bağlı değil: açık olsa da mesaj WhatsApp'ta hazır metin ve belge bağlantısıyla açılır, gönderim kaydedilir.",
    note: "Otomatik gönderim için Meta onaylı bir sağlayıcı hesabı ve onaylı mesaj şablonu gerekir (mesaj başına ücretli olabilir).",
    fields: [{ k: "provider", label: "Sağlayıcı", type: "select", options: [["META", "Meta WhatsApp Cloud API"], ["DIGER", "Diğer sağlayıcı"]], def: "META" }, { k: "phoneNumberId", label: "Telefon numarası kimliği" },
      { k: "token", label: "Erişim anahtarı (token)", secret: true }, { k: "template", label: "Onaylı mesaj şablonu adı" }] },
  // [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor" kutusunun yapay zeka katmanı (lib/sor/). Kapalıyken kutu yalnız hazır eşleşmeyle cevap verir.
  { key: "YAPAY_ZEKA", slug: "yapay-zeka", label: "Yapay zeka (Bir şey sor)", group: "Yapay zeka",
    desc: "Sağ alttaki \"Bir şey sor\" baloncuğunun anlayamadığı soruyu yapay zekaya sorgu seçtirir. Rakamları her zaman program hesaplar; yapay zekaya yalnız soru metni ve sorgu listesi gider, firmanın rakamları ve kayıtları gitmez.",
    note: "Birden çok servisin anahtarını girin: soru aynı anda iki servise gider, önce cevap veren kullanılır; cevap vermeyen atlanır. Gemini ve Groq'un ücretsiz kullanım hakkı vardır (sınırları servisin kendi sayfasında yazar). Model adları değişebilir, servisin güncel adını yazın.",
    fields: [
      { k: "geminiKey", label: "Google Gemini: API anahtarı", secret: true, hint: "Google AI Studio'dan alınır" },
      { k: "geminiModel", label: "Gemini: model", def: "gemini-2.5-flash", hint: "Doğrulanmadı: güncel hızlı model adını yazın" },
      { k: "groqKey", label: "Groq: API anahtarı", secret: true, hint: "console.groq.com'dan alınır" },
      { k: "groqModel", label: "Groq: model", def: "llama-3.1-8b-instant", hint: "Doğrulanmadı: güncel hızlı model adını yazın" },
      { k: "openaiKey", label: "OpenAI: API anahtarı", secret: true, hint: "Ücretli" },
      { k: "openaiModel", label: "OpenAI: model", def: "gpt-4o-mini", hint: "Doğrulanmadı: güncel hızlı model adını yazın" },
      { k: "claudeKey", label: "Claude (Anthropic): API anahtarı", secret: true, hint: "Ücretli" },
      { k: "claudeModel", label: "Claude: model", def: "claude-haiku-5-5" },
      { k: "timeoutMs", label: "Bir servisi bekleme süresi (milisaniye)", type: "number", def: "3500", hint: "Bu sürede cevap vermeyen servis beklenmez, sıradaki denenir" },
    ] },
  { key: "GOOGLE_MAPS", slug: "google-haritalar", label: "Google Haritalar", group: "Diğer", desc: "Adres önerisi ve otomatik konum. Kapalıyken adresler elle yazılır, konum OpenStreetMap ile bulunur.",
    fields: [{ k: "browserKey", label: "Tarayıcı anahtarı (Maps JavaScript + Places)", secret: true }, { k: "serverKey", label: "Sunucu anahtarı (Geocoding, isteğe bağlı)", secret: true }] },
];

/** Kapalı bağlantılar listede görünmez, açılamaz (sanal POS / online tahsilat ve Ödeal POS: FEATURES.sanalPos). Eski ayar kayıtları silinmez. */
export const INTEGRATIONS: IntDef[] = ALL_INTEGRATIONS.filter((i) => FEATURES.sanalPos || !(i.payment || i.pos));

export const SMS_KEYS = INTEGRATIONS.filter((i) => i.group === "SMS").map((i) => i.key);
export const PAY_KEYS = INTEGRATIONS.filter((i) => i.payment).map((i) => i.key);
export const intBySlug = (slug: string) => INTEGRATIONS.find((i) => i.slug === slug);
