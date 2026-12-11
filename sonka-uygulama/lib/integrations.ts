// Entegrasyon tanımları (16-ayarlar.md "Canlı doğrulama"). Gizli alanlar kaydedildikten sonra ekrana geri yazılmaz.
export type IntField = { k: string; label: string; secret?: boolean; type?: "text" | "number" | "select" | "bank"; options?: [string, string][]; def?: string; hint?: string };
export type IntDef = { key: string; slug: string; label: string; group: string; desc: string; fields: IntField[]; testMode?: string; payment?: boolean; note?: string };

const BANK: IntField = { k: "bankAccountId", label: "Tahsilatın yazılacağı banka hesabı", type: "bank" };
const smsFields: IntField[] = [
  { k: "username", label: "Kullanıcı adı" },
  { k: "password", label: "Şifre", secret: true },
  { k: "header", label: "Gönderici başlığı (SMS başlığı)" },
];

export const INTEGRATIONS: IntDef[] = [
  { key: "OZTEKCELL", slug: "oztek", label: "Öztekcell SMS", group: "SMS", desc: "Tek kişiye, toplu ve periyodik bakım SMS'leri. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: smsFields },
  { key: "NETGSM", slug: "netgsm", label: "NetGSM SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: smsFields },
  { key: "VERIMOR", slug: "verimor", label: "Verimor SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: smsFields },
  { key: "POSTAGUVERCINI", slug: "postaguvercini", label: "Posta Güvercini SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: smsFields },
  { key: "ILETIMERKEZI", slug: "iletimerkezi", label: "İleti Merkezi SMS", group: "SMS", desc: "SMS gönderimi. Aynı anda tek SMS sağlayıcısı aktif olur.", fields: smsFields },
  { key: "TURKCELL_EFATURA", slug: "turkcell", label: "Turkcell e-Fatura", group: "Fatura", desc: "GİB listesine göre e-Fatura / e-Arşiv otomatik seçilir; kesilen faturadaki ürünler stoktan düşer.", testMode: "Test ortamı",
    fields: [{ k: "testApiKey", label: "Test API anahtarı", secret: true }, { k: "liveApiKey", label: "Canlı API anahtarı", secret: true }, { k: "lowCreditThreshold", label: "Kontör uyarı sınırı", type: "number", def: "50" }] },
  { key: "ODEAL_EFATURA", slug: "odeal", label: "Ödeal e-Fatura", group: "Fatura", desc: "Tamamlanan iş Ödeal POS'a sepet olarak gider; cihazda onaylanınca fatura kesilir, fatura no iş emrine işlenir.",
    note: "Kapalıyken iş emirlerinden Ödeal'a gönderilemez; fatura no elle girilebilir.",
    fields: [{ k: "apiUrl", label: "API adresi" }, { k: "deviceCode", label: "Cihaz kodu", hint: "Ödeal POS uygulamasında cihaza verilen kod, ör. OFIS-POS" }, { k: "merchantKey", label: "İş yeri anahtarı (merchant key)", secret: true }, { k: "secretKey", label: "Gizli anahtar (secret key)", secret: true }] },
  { key: "ODEAL_PAY", slug: "odeal-tahsilat", label: "Ödeal online tahsilat", group: "Online tahsilat", payment: true, testMode: "Test (sandbox)",
    desc: "Müşteriye ödeme linki; ödeme doğrulanınca iş emri alacağından düşer ve seçilen banka hesabına yazılır.",
    fields: [BANK, { k: "clientId", label: "Client ID" }, { k: "clientSecret", label: "Client Secret", secret: true }, { k: "linkValidityDays", label: "Link geçerlilik süresi (gün)", type: "number", def: "15" }] },
  { key: "PAYTR", slug: "paytr", label: "PayTR online tahsilat", group: "Online tahsilat", payment: true, testMode: "Test modu (gerçek para çekilmez)",
    desc: "Ödeme linki; doğrulama PayTR bildirimi ile. PayTR panelinde bildirim adresine sitenin /api/odeme/paytr/bildirim yolu yazılır.",
    fields: [{ k: "merchantId", label: "Mağaza no (merchant_id)" }, BANK, { k: "merchantKey", label: "Mağaza parola (merchant_key)", secret: true }, { k: "merchantSalt", label: "Mağaza gizli anahtar (merchant_salt)", secret: true }] },
  { key: "IYZICO", slug: "iyzico", label: "iyzico online tahsilat", group: "Online tahsilat", payment: true, testMode: "Sandbox (deneme ortamı)",
    desc: "Ödeme linki; sonuç iyzico'ya sorularak doğrulanır, alacak kendiliğinden düşer.",
    fields: [{ k: "apiKey", label: "API anahtarı" }, { k: "secretKey", label: "Güvenlik anahtarı (secret key)", secret: true }, BANK] },
  { key: "SMTP", slug: "eposta", label: "E-posta (SMTP)", group: "Diğer", desc: "Teklif ve servis formu e-postaları buradan gider.",
    note: "Kurumsal posta genelde 465 / SSL; Gmail'de uygulama şifresi gerekir.",
    fields: [{ k: "host", label: "SMTP sunucusu" }, { k: "port", label: "Port", type: "number", def: "465" }, { k: "security", label: "Güvenlik", type: "select", options: [["SSL", "SSL (port 465)"], ["STARTTLS", "STARTTLS (port 587)"]], def: "SSL" },
      { k: "username", label: "Kullanıcı adı" }, { k: "password", label: "Şifre", secret: true }, { k: "fromName", label: "Gönderen adı" }, { k: "fromEmail", label: "Gönderen e-posta", hint: "Boşsa kullanıcı adı kullanılır" }] },
  { key: "GOOGLE_MAPS", slug: "google-haritalar", label: "Google Haritalar", group: "Diğer", desc: "Adres önerisi ve otomatik konum. Kapalıyken adresler elle yazılır, konum OpenStreetMap ile bulunur.",
    fields: [{ k: "browserKey", label: "Tarayıcı anahtarı (Maps JavaScript + Places)", secret: true }, { k: "serverKey", label: "Sunucu anahtarı (Geocoding, isteğe bağlı)", secret: true }] },
  { key: "AI", slug: "yapay-zeka", label: "Yapay zeka yardımcısı", group: "Diğer", desc: "Kılavuzdaki \"Sisteme sor\" kutusu. Yalnız kılavuz bölümleri ve soru gönderilir; hiçbir kayıt gönderilmez, işlem yapamaz.",
    fields: [{ k: "apiKey", label: "API anahtarı", secret: true }, { k: "model", label: "Model", type: "select", options: [["fast", "Hızlı ve ucuz (önerilen)"], ["smart", "Daha akıllı (yaklaşık 20 kat pahalı)"]], def: "fast" },
      { k: "dailyLimitPerUser", label: "Kullanıcı başına günlük soru sınırı", type: "number", def: "30" }, { k: "monthlyBudgetUsd", label: "Aylık harcama sınırı (dolar)", type: "number", def: "10" }] },
];

export const SMS_KEYS = INTEGRATIONS.filter((i) => i.group === "SMS").map((i) => i.key);
export const PAY_KEYS = INTEGRATIONS.filter((i) => i.payment).map((i) => i.key);
export const intBySlug = (slug: string) => INTEGRATIONS.find((i) => i.slug === slug);
