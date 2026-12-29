// Sol menü (00-genel-iskelet.md). perms: biri yeterli. Boş = herkes.
import { FEATURES, routeOff } from "./features";
/** group: açılır menüde bu bağlantıdan önce küçük bir ara başlık (grup değişince gösterilir). */
/** tabOnly: sol menüde görünmez; sayfanın sekmelerinde ve Menü düzeninde kalır (Menü düzeninde "Gizle" kaldırılınca menüye gelir). */
export type MenuChild = { label: string; href: string; perms?: string[]; group?: string; tabOnly?: boolean };
export type MenuItem = { key: string; label: string; href: string; perms: string[]; icon: string; children?: MenuChild[]; iconName?: string };

// 2026-12-17 sadeleştirmesi: 15 ana başlık 9'a indi. Teklif, sipariş, irsaliye ve mağaza satışı "Satış"ta; bakım, görevler ve
// canlı takip "Servisler"nde; SMS "Müşteriler"de. Az kullanılan alt sayfalar sol menüde değil, sayfaların sekmelerinde (tabOnly).
const WO = ["workorders.viewAll", "workorders.own"];
const T = true;
/** Hiçbir role verilemeyen sözde yetki: yalnız Süperadmin (her şeye yetkili) geçer. */
export const SUPER_ONLY = "yonetici.yalniz";
export const MENU: MenuItem[] = [
  { key: "home", label: "Ana sayfa", href: "/", perms: [], icon: "⌂" },
  // 2026-12-18 revizesi: borç, alacak, çek, bakım günü, servis randevusu, görev ve hatırlatmalar tek takvimde
  { key: "calendar", label: "Takvim", href: "/takvim", perms: [...WO, "maintenance.manage", "cari.view", "ceksenet.view", "ceksenet.manage", "finance.allCash", "tasks.own", "tasks.all"], icon: "▤" },
  { key: "workorders", label: "Teknik Servis", href: "/is-emirleri/tum", perms: [...WO, "workorders.create", "maintenance.manage", "tasks.own", "tasks.all", "tracking.live"], icon: "✎" },
  { key: "customers", label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view", "customers.edit", "leads.callOwn", "leads.manage", "sms.send", "settings.integrations"], icon: "☺" },
  { key: "sales", label: "Satış", href: "/satis/yeni", perms: ["sales.pos", "quotes.manage", "orders.manage", "waybills.manage", "reports.sales"], icon: "🛒" },
  { key: "pbx", label: "Santral", href: "/santral", perms: ["pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "pbx.recordings"], icon: "☎" },
  { key: "projects", label: "Projeler", href: "/projeler", perms: ["projects.manage"], icon: "▦" },
  { key: "rentals", label: "Cihaz Kiralama", href: "/kiralama", perms: ["rentals.manage", "rentals.close"], icon: "⟳" },
  // 2026-12-17 revizesi: ürün ve hizmet kartları Stok menüsünde; fatura, finans ve hakedişler tek "Muhasebe" menüsünde.
  { key: "stock", label: "Stok", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage", "catalog.manage", "pricelists.manage", "fx.manual"], icon: "▣" },
  { key: "finance", label: "Muhasebe", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables", "cari.view", "ceksenet.view", "finance.reports", "finance.incomeExpense", "invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "purchase.manage"], icon: "₺" },
  { key: "hr", label: "Personel", href: "/personel", perms: ["hr.view", "hr.manage", "hr.salary", "earnings.all", "earnings.own", "workorders.viewAll"], icon: "♙" },
  { key: "partners", label: "Partner Firmalar", href: "/ayarlar/partnerler", perms: ["partners.manage"], icon: "⚭" },
  { key: "settings", label: "Ayarlar", href: "/ayarlar", perms: [], icon: "⚙" },
];

/** Açılır alt menüler. tabOnly olanlar menüde görünmez; sekmelerde ve sayfa düğmelerinde kalır. */
const CHILDREN: Record<string, MenuChild[]> = {
  workorders: [
    { label: "Servis aç", href: "/is-emirleri/yeni", perms: ["workorders.create"] }, { label: "Servisler", href: "/is-emirleri/tum", perms: WO }, { label: "Acil servis işleri", href: "/is-emirleri/acil", perms: WO },
    { label: "Atanmamış", href: "/is-emirleri/merkez", perms: WO, tabOnly: T }, { label: "Atanan", href: "/is-emirleri/atanan", perms: WO, tabOnly: T }, { label: "Bitti", href: "/is-emirleri/yapilan", perms: WO, tabOnly: T },
    { label: "Kapandı", href: "/is-emirleri/tamamlanan", perms: WO, tabOnly: T }, { label: "Ertelenen", href: "/is-emirleri/ertelenen", perms: WO, tabOnly: T }, { label: "Geciken", href: "/is-emirleri/geciken", perms: WO, tabOnly: T },
    { label: "İptal", href: "/is-emirleri/iptal", perms: WO, tabOnly: T }, { label: "Atölye / dış servis", href: "/is-emirleri/atolye", perms: ["workorders.viewAll"], tabOnly: T },
    { label: "Periyodik servis", href: "/periyodik-bakim", perms: ["maintenance.manage"], group: "Bakım hizmeti" }, { label: "Bakım sözleşmeleri", href: "/periyodik-bakim/sozlesmeler", perms: ["maintenance.manage"] },
    { label: "Yeni bakım sözleşmesi", href: "/periyodik-bakim/sozlesmeler/yeni", perms: ["maintenance.manage"], tabOnly: T },
    { label: "Canlı takip", href: "/canli-takip", perms: ["tracking.live"] },
    // [MÜŞTERİ 2026-12-29] müşteri değerlendirmeleri tek listede
    { label: "Değerlendirmeler", href: "/is-emirleri/degerlendirmeler", perms: ["workorders.viewAll"] },
    // [MÜŞTERİ 2026-12-25] "raporları soldaki menülere dağıt hangi kategoriye aitse": her menüde raporlar en altta "Raporlar" başlığında
    { label: "Servis fişi raporu", href: "/is-emirleri/fis-raporu", perms: ["finance.reports", "invoice.view", "invoice.issue"], group: "Raporlar" },
  ],
  customers: [
    { label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view"] }, { label: "Yeni müşteri", href: "/musteriler/yeni", perms: ["customers.edit"] }, { label: FEATURES.cihazGaranti ? "Cihaz ve garanti takibi" : "Filtre değişim takibi", href: "/musteriler/cihazlar", perms: ["customers.view"] },
    { label: "Müşteri grupları", href: "/musteriler/gruplar", perms: ["customers.groups"] }, { label: "Potansiyel müşteriler", href: "/musteriler/potansiyel", perms: ["leads.callOwn", "leads.manage"] }, { label: "Müşteri haritası", href: "/musteriler/harita", perms: ["customers.view"], tabOnly: T },
    { label: "SMS gönder", href: "/santral/sms", perms: ["sms.send"] }, { label: "Hazır SMS metinleri", href: "/santral/sms/sablonlar", perms: ["sms.send"], tabOnly: T }, { label: "SMS geçmişi", href: "/santral/sms/gecmis", perms: ["sms.send"], tabOnly: T },
    { label: "Otomatik SMS", href: "/santral/sms/otomatik", perms: ["settings.integrations"], tabOnly: T }, { label: "SMS ayarları", href: "/santral/sms/ayarlar", perms: ["settings.integrations"], tabOnly: T },
  ],
  sales: [
    { label: "Yeni satış", href: "/satis/yeni", perms: ["sales.pos"] }, { label: "Satışlar", href: "/satis", perms: ["sales.pos"] }, { label: "Teklifler", href: "/teklifler", perms: ["quotes.manage"] },
    { label: "Yeni teklif", href: "/teklifler/yeni", perms: ["quotes.manage"], tabOnly: T }, { label: "Satış siparişleri", href: "/siparisler", perms: ["orders.manage"] }, { label: "Satış siparişi aç", href: "/siparisler/yeni", perms: ["orders.manage"], tabOnly: T },
    { label: "İrsaliyeler", href: "/irsaliye", perms: ["waybills.manage"] }, { label: "İrsaliye araçları", href: "/irsaliye/araclar", perms: ["waybills.manage"], tabOnly: T },
    { label: "Satış raporları", href: "/finans/satis-raporu", perms: ["reports.sales"], group: "Raporlar" }, { label: "Teklif raporu", href: "/teklifler/rapor", perms: ["quotes.manage"] },
    { label: "Sipariş raporu", href: "/siparisler/rapor", perms: ["orders.manage", "purchase.manage"] }, { label: "İrsaliye raporu", href: "/irsaliye/rapor", perms: ["waybills.manage"] },
  ],
  hr: [
    { label: "Personel listesi", href: "/personel", perms: ["hr.view", "hr.manage", "hr.salary"] }, { label: "Yeni personel", href: "/personel/yeni", perms: ["hr.manage"], tabOnly: T }, { label: "İzinler", href: "/personel/izinler", perms: ["hr.view", "hr.manage", "hr.salary"] },
    { label: "Maaş ve ödemeler", href: "/personel/odemeler", perms: ["hr.salary"] }, { label: "Personel hakedişleri", href: "/finans/hakedisler", perms: ["earnings.all", "earnings.own"] },
    // [MÜŞTERİ 2026-12-18] roller ve yetkiler Personel'de, yalnız yönetici (Süperadmin) görür
    { label: "Yetkiler", href: "/personel/yetkiler", perms: [SUPER_ONLY] },
    // [MÜŞTERİ 2026-12-21] personel başına iş sayıları
    { label: "İş yükü raporu", href: "/personel/is-yuku", perms: ["workorders.viewAll"], group: "Raporlar" }, { label: "Personel raporu", href: "/personel/rapor", perms: ["hr.salary"] },
  ],
  // Proje listesinde "Yeni proje" düğmesi var; proje raporu menüde
  projects: [{ label: "Projeler", href: "/projeler" }, { label: "Yeni proje", href: "/projeler/yeni", perms: ["projects.manage"], tabOnly: T }, { label: "Proje raporu", href: "/projeler/rapor", group: "Raporlar" }],
  rentals: [{ label: "Sözleşmeler", href: "/kiralama" }, { label: "Taksitler", href: "/kiralama/taksitler" }, { label: "Yeni sözleşme", href: "/kiralama/yeni", perms: ["rentals.manage"] }],
  stock: [
    { label: "Stok durumu", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage"], group: "Stok ve depolar" }, { label: "Stok hareketleri", href: "/stok/hareketler", perms: ["stock.viewAll", "stock.manage"] }, { label: "Depo hareketleri", href: "/stok/depo-hareketleri", perms: ["stock.viewAll", "stock.manage"] },
    { label: "Depolar", href: "/stok/depolar", perms: ["stock.manage"], tabOnly: T }, { label: "Toplu giriş / Excel", href: "/stok/toplu", perms: ["stock.manage"], tabOnly: T }, { label: "Sayım", href: "/stok/sayim", perms: ["stock.manage"], tabOnly: T },
    { label: "Ayrılan stok", href: "/stok/rezervasyon", perms: ["stock.viewAll", "stock.manage"], tabOnly: T }, { label: "Seri / lot", href: "/stok/seri", perms: ["stock.viewAll", "stock.manage"], tabOnly: T }, { label: FEATURES.partner ? "Eksi stok / ödünç" : "Eksi stok", href: "/stok/eksi", perms: ["stock.manage"], tabOnly: T },
    { label: "Partner stoğu", href: "/stok/partner", perms: ["stock.viewAll", "stock.manage"], tabOnly: T },
    { label: "Ürün listesi", href: "/urunler", perms: ["catalog.manage"], group: "Ürün ve hizmet kartları" }, { label: "Hizmetler", href: "/urunler/hizmetler", perms: ["catalog.manage"] }, { label: "Fiyat listeleri", href: "/urunler/fiyat-listeleri", perms: ["pricelists.manage", "catalog.manage"] },
    { label: "Kategoriler", href: "/urunler/kategoriler", perms: ["catalog.manage"], tabOnly: T }, { label: "Markalar", href: "/urunler/markalar", perms: ["catalog.manage"], tabOnly: T }, { label: "Birimler", href: "/urunler/birimler", perms: ["catalog.manage"], tabOnly: T },
    { label: "Dolar kuru", href: "/urunler/doviz-kuru", perms: ["catalog.manage", "fx.manual"], tabOnly: T },
    { label: "Üretim / reçeteler", href: "/stok/uretim", perms: ["stock.manage"], group: "Üretim" },
    { label: "Stok raporları", href: "/stok/raporlar", perms: ["stock.viewAll", "stock.manage"], group: "Raporlar" }, { label: "Stok maliyeti", href: "/stok/maliyet", perms: ["stock.manage", "finance.reports"], tabOnly: T },
  ],
  finance: [
    { label: "Özet", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables"], group: "Cari ve tahsilat" }, { label: "Fatura bekleyenler", href: "/finans/bekleyenler", perms: ["invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "finance.receivables", "workorders.collect"] },
    { label: "Müşteri borçları", href: "/finans/alacaklar", perms: ["finance.receivables"] }, { label: "Cari hesaplar", href: "/finans/cari", perms: ["cari.view"] }, { label: "Çek / senet", href: "/finans/cek-senet", perms: ["ceksenet.view", "ceksenet.manage"] },
    { label: "Satış faturası", href: "/fatura/yeni", perms: ["invoice.draft", "invoice.issue"], group: "Faturalar" }, { label: "Satış faturaları", href: "/fatura/satislar", perms: ["invoice.view", "invoice.issue"] }, { label: "e-Fatura ile gelenler", href: "/fatura/gelen", perms: ["invoice.view", "invoice.issue"], tabOnly: T },
    { label: "Alış faturaları", href: "/fatura/alis", perms: ["purchase.manage"] }, { label: "Taslaklar", href: "/fatura/taslaklar", perms: ["invoice.draft", "invoice.issue"], tabOnly: T }, { label: "e-Arşiv", href: "/fatura/e-arsiv", perms: ["invoice.view", "invoice.issue"], tabOnly: T },
    { label: "Elle girilenler", href: "/fatura/diger", perms: ["invoice.view", "invoice.manual", "invoice.issue"], tabOnly: T }, { label: "Satın alma siparişleri", href: "/satin-alma", perms: ["purchase.manage"], tabOnly: T },
    { label: "Kasalar", href: "/finans/kasalar", perms: ["finance.allCash", "settings.bankPos"], group: "Kasa, gelir ve gider" }, { label: "Bankalar", href: "/finans/bankalar", perms: ["finance.allCash", "settings.bankPos"] }, { label: "Gelir / Gider", href: "/finans/gelir-gider", perms: ["finance.incomeExpense"] }, { label: "Günlük kasa", href: "/finans/gunluk-kasa", perms: ["finance.reports", "finance.allCash"], tabOnly: T },
    { label: "Krediler", href: "/finans/krediler", perms: ["finance.allCash"], tabOnly: T }, { label: "Kredi kartları", href: "/finans/kredi-kartlari", perms: ["finance.allCash"], tabOnly: T },
    { label: "Banka masrafları", href: "/finans/banka-masraf", perms: ["finance.allCash"], tabOnly: T }, { label: "Kasa tanımları", href: "/finans/kasalar/tanimlar", perms: ["settings.bankPos"], tabOnly: T }, { label: "Gider bütçesi", href: "/finans/gelir-gider/butce", perms: ["finance.incomeExpense"], tabOnly: T },
    { label: "Fatura raporu", href: "/fatura/rapor", perms: ["invoice.view", "invoice.issue", "finance.reports", "purchase.manage"], group: "Raporlar" }, { label: "KDV raporu", href: "/fatura/kdv-raporu", perms: ["invoice.view", "invoice.issue", "finance.reports"] }, { label: "Çek / senet raporu", href: "/finans/cek-senet/rapor", perms: ["ceksenet.view", "ceksenet.manage"] },
    { label: "Gelir / gider raporu", href: "/finans/gelir-gider/rapor", perms: ["finance.incomeExpense"] }, { label: "Kâr / Zarar", href: "/finans/kar", perms: ["finance.reports"] }, { label: "POS raporu", href: "/finans/pos", perms: ["finance.allCash"] }, { label: "Partner özeti", href: "/finans/partner-ozet", perms: ["finance.reports"], tabOnly: T },
  ],
  pbx: [
    { label: "Özet ve canlı", href: "/santral", perms: ["pbx.recordings", "pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "sms.send"] }, { label: "Aramalar", href: "/santral/aramalar", perms: ["pbx.recordings"] }, { label: "Geri aranacak", href: "/santral/geri-ara", perms: ["pbx.recordings", "pbx.clickToCall"] }, { label: "Numara ile ara", href: "/santral/ara", perms: ["pbx.dialAny"] },
    { label: "Bakım aramaları", href: "/santral/bakim-aramalari", perms: ["pbx.maintenanceCalls"] }, { label: "Memnuniyet aramaları", href: "/santral/memnuniyet", perms: ["pbx.satisfactionCalls"] }, { label: "Raporlar", href: "/santral/raporlar", perms: ["pbx.recordings"], group: "Raporlar" },
  ],
  // Ayarlar sayfası her bölümü kart olarak listeler; menüde tek bağlantı
  settings: [
    { label: "Genel", href: "/ayarlar/genel", perms: ["settings.general", "users.manage"], tabOnly: T }, { label: "Şubeler", href: "/ayarlar/subeler", perms: ["settings.general"], tabOnly: T }, { label: "Fatura tanımları", href: "/ayarlar/fatura-tanimlari", perms: ["settings.general"], tabOnly: T },
    { label: "Fatura tasarımı", href: "/ayarlar/fatura-tasarimi", perms: ["settings.general"], tabOnly: T }, { label: "Personel girişleri", href: "/ayarlar/kullanicilar", perms: ["users.manage"], tabOnly: T },
    { label: "Menü düzeni", href: "/ayarlar/menu", perms: ["roles.manage"], tabOnly: T }, { label: "Entegrasyonlar", href: "/ayarlar/entegrasyonlar", perms: ["settings.integrations"], tabOnly: T },
    { label: "İşlem geçmişi", href: "/ayarlar/islem-gecmisi", perms: ["audit.view"], tabOnly: T }, { label: "Veritabanı ve yedek", href: "/ayarlar/yedekleme", perms: ["backup.create", "backup.restore"], tabOnly: T },
    { label: "Profil", href: "/ayarlar/profil", tabOnly: T },
  ],
};
// Grup başı yetkiyle süzülse de başlık kalsın: her alt bağlantı kendi grubunu taşır
for (const kids of Object.values(CHILDREN)) { let g: string | undefined; for (const c of kids) { g = c.group ?? g; if (g) c.group = g; } }
for (const m of MENU) if (CHILDREN[m.key]) m.children = CHILDREN[m.key];

/** Ana sayfaya girmek için gereken yetki (alt menüsü süzülünce ana bağlantı ilk görünen alt sayfaya kayar). */
const SETTINGS_PERMS = ["settings.general", "users.manage", "roles.manage", "settings.integrations", "audit.view", "backup.create", "backup.restore"];

/** Kullanıcının göreceği menü: üst menü ve alt bağlantılar yetkiye göre süzülür.
 *  Tek alt bağlantı kalırsa açılır menü yerine o bağlantı gösterilir (ör. teknisyende "Stok durumu", "Personel hakedişleri"). */
export function menuFor(allowed: (perms: string[]) => boolean, layout?: MenuOverride[] | null): MenuItem[] {
  const ok = (perms?: string[]) => !perms?.length || allowed(perms);
  // Menü düzeninde "Gizle" işareti kaldırılan sekme bağlantıları menüde de görünür
  const shown = new Set((layout ?? []).flatMap((o) => (o.kids ?? []).filter((k) => k.hidden === false).map((k) => `${o.key} ${k.href}`)));
  const out: MenuItem[] = [];
  for (const m of MENU) {
    if (routeOff(m.href) || !ok(m.perms)) continue;
    if (!m.children) { out.push(m); continue; }
    // Kaldırılan modüllerin alt bağlantıları (ör. Partner stoğu, Partner özeti) gösterilmez
    const all = m.children.filter((c) => !routeOff(c.href.split("?")[0]) && ok(c.perms));
    if (!all.length) continue;
    if (m.key === "settings" && !allowed(SETTINGS_PERMS)) { out.push({ ...m, href: "/ayarlar/profil", children: undefined }); continue; }
    const kids = all.filter((c) => !c.tabOnly || shown.has(`${m.key} ${c.href}`));
    // Alt bağlantıların hepsi sekmede: menüde tek bağlantı (ör. Ayarlar, Projeler)
    if (!kids.length) { out.push({ ...m, href: all.some((c) => c.href === m.href) || m.key === "settings" ? m.href : all[0].href, children: undefined }); continue; }
    if (kids.length === 1 && m.children.length > 1) { out.push({ ...m, label: kids[0].label, href: kids[0].href, children: undefined }); continue; }
    const parentOk = kids.some((c) => c.href === m.href);
    out.push({ ...m, href: parentOk ? m.href : kids[0].href, children: kids });
  }
  return out;
}


/** Menü düzeninde seçilebilen simgeler (16-ayarlar.md satır 31: 19 simge). Ad -> ekrandaki adı; çizimi components/sidenav.tsx'te. */
export const MENU_ICONS: [string, string][] = [
  ["LayoutGrid", "Pano"], ["MapPin", "Konum"], ["Users", "Kişiler"], ["ClipboardList", "Liste"], ["FileText", "Belge"], ["ShoppingCart", "Sepet"], ["ListChecks", "Görevler"],
  ["Phone", "Telefon"], ["Crosshair", "Hedef"], ["FolderKanban", "Klasör"], ["KeyRound", "Anahtar"], ["CalendarClock", "Takvim"], ["Package", "Paket"], ["Warehouse", "Depo"],
  ["Receipt", "Fiş"], ["Wallet", "Cüzdan"], ["Handshake", "Anlaşma"], ["Settings", "Ayarlar"], ["Star", "Yıldız"],
];
/** Her menünün varsayılan simgesi (sidenav ile aynı) */
export const DEFAULT_ICON: Record<string, string> = {
  home: "LayoutGrid", saha: "MapPin", customers: "Users", workorders: "ClipboardList", quotes: "FileText", sales: "ShoppingCart", tasks: "ListChecks", pbx: "Phone",
  tracking: "Crosshair", projects: "FolderKanban", rentals: "KeyRound", maintenance: "CalendarClock", catalog: "Package", stock: "Warehouse", invoice: "Receipt",
  finance: "Wallet", hr: "Users", calendar: "CalendarClock", earnings: "Star", partners: "Handshake", sms: "Phone", settings: "Settings",
};
const ICON_OK = new Set(MENU_ICONS.map(([n]) => n));
export const validIcon = (n: string | undefined) => !!n && ICON_OK.has(n);

/** Ayarlar > Menü düzeni: firma geneli üst yazım (Setting "menu.layout"). Görünürlüğü yine yetkiler belirler.
 *  icon: simge; parentKey: bu menü başka bir ana menünün altında alt menü olarak görünür; favOrder: favorilerin kendi sırası;
 *  kids: alt menülerin sırası, adı ve gizlenmesi (href ile eşlenir). */
export type MenuKidOverride = { href: string; label?: string; order: number; hidden?: boolean };
export type MenuOverride = { key: string; label?: string; order: number; hidden?: boolean; favorite?: boolean; favOrder?: number; icon?: string; parentKey?: string; kids?: MenuKidOverride[] };

function newKidOrder(arr: MenuChild[], i: number, by: Map<string, MenuKidOverride>): number {
  for (let j = i - 1; j >= 0; j--) { const o = by.get(arr[j].href); if (o) return o.order + (i - j) / 1000; }
  return 1000 + i;
}

export const REPORTS_GROUP = "Raporlar";
function applyKids(kids: MenuChild[] | undefined, o: MenuKidOverride[] | undefined, full: MenuChild[] = []): MenuChild[] | undefined {
  if (!kids || !o?.length) return kids;
  // [MÜŞTERİ 2026-12-25] raporlar kayıtlı menü düzeninde de menünün en altında, "Raporlar" başlığıyla kalır (ad ve gizleme yine uygulanır)
  const reps = kids.filter((c) => c.group === REPORTS_GROUP);
  if (reps.length) {
    const by = new Map(o.map((k) => [k.href, k]));
    const rest = applyKids(kids.filter((c) => c.group !== REPORTS_GROUP), o, full.filter((c) => c.group !== REPORTS_GROUP)) ?? [];
    return [...rest, ...reps.filter((c) => !by.get(c.href)?.hidden).map((c) => ({ ...c, label: by.get(c.href)?.label || c.label }))];
  }
  const by = new Map(o.map((k) => [k.href, k]));
  // Firma alt menüleri yeniden sıraladıysa ara başlıklar anlamını yitirir; gösterilmez
  const pos = (h: string) => full.findIndex((c) => c.href === h);
  const saved = [...o].filter((k) => pos(k.href) >= 0).sort((a, b) => a.order - b.order);
  const reordered = saved.some((k, i) => i > 0 && pos(k.href) < pos(saved[i - 1].href));
  return kids
    .map((c) => (reordered ? { ...c, group: undefined } : c))
    .filter((c) => !by.get(c.href)?.hidden)
    // kayıtlı düzende olmayan yeni bağlantı (ör. Bankalar) varsayılan sırasındaki önceki bağlantının hemen arkasına gelir
    .map((c, i, arr) => ({ c: { ...c, label: by.get(c.href)?.label || c.label }, o: by.get(c.href)?.order ?? newKidOrder(arr, i, by) }))
    .sort((a, b) => a.o - b.o)
    .map((x) => x.c);
}

export function applyMenuLayout(items: MenuItem[], layout: MenuOverride[] | null | undefined): (MenuItem & { favorite?: boolean })[] {
  if (!layout?.length) return items;
  const by = new Map(layout.map((o) => [o.key, o]));
  let list = items
    .filter((m) => !by.get(m.key)?.hidden)
    .map((m, i) => {
      const o = by.get(m.key);
      return { ...m, label: o?.label || m.label, iconName: validIcon(o?.icon) ? o!.icon : DEFAULT_ICON[m.key], children: applyKids(m.children, o?.kids, CHILDREN[m.key]), favorite: !!o?.favorite, _o: o?.order ?? 1000 + i, _f: o?.favOrder ?? o?.order ?? 1000 + i };
    });
  // "Altına taşı": görünür bir ana menünün altına alt bağlantı olarak eklenir (ana menü görünmüyorsa yerinde kalır)
  for (const m of [...list]) {
    const pk = by.get(m.key)?.parentKey;
    if (!pk || pk === m.key || m.key === "settings") continue;
    const parent = list.find((x) => x.key === pk && !by.get(x.key)?.parentKey);
    if (!parent) continue;
    const kids = parent.children ?? [{ label: parent.label, href: parent.href }];
    parent.children = [...kids, { label: m.label, href: m.href }];
    list = list.filter((x) => x !== m);
  }
  return list
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || (a.favorite && b.favorite ? a._f - b._f : a._o - b._o))
    .map(({ _o, _f, ...m }) => { void _o; void _f; return m; });
}

/** Sekme olarak gösterilen alt bağlantılar menüden farklı olduğunda (Muhasebe menüsü faturaları da kapsar; finans sayfalarının sekmeleri yalnız finans). */
/** Muhasebe sekmeleri iki kademede: üstte grup, altında grubun sekmeleri (müşteri revizesi 2026-12-21).
 *  Burada olmayan bir sekme son gruba (Raporlar) düşer; yetkiye göre boş kalan grup gösterilmez. */
export const FIN_TAB_GROUPS: { label: string; hrefs: string[] }[] = [
  { label: "Genel", hrefs: ["/finans", "/finans/bekleyenler"] },
  { label: "Cari ve tahsilat", hrefs: ["/finans/alacaklar", "/finans/cari", "/finans/cek-senet"] },
  { label: "Kasa ve banka", hrefs: ["/finans/kasalar", "/finans/bankalar", "/finans/gunluk-kasa", "/finans/krediler", "/finans/kredi-kartlari", "/finans/banka-masraf", "/finans/kasalar/tanimlar"] },
  { label: "Gelir ve gider", hrefs: ["/finans/gelir-gider"] }, // bütçe Gelir / Gider sayfasının "Bütçe" düğmesinde
  { label: "Raporlar", hrefs: ["/finans/cek-senet/rapor", "/finans/gelir-gider/rapor", "/finans/kar", "/finans/pos", "/finans/partner-ozet"] },
];

const TABS: Record<string, MenuChild[]> = {
  finance: CHILDREN.finance.filter((c) => c.href.startsWith("/finans")),
};

/** Bir menünün alt bağlantıları sekme olarak (yalnız yetkili olunanlar). */
export function tabsFor(key: string, allowed: (perms: string[]) => boolean, onlyTabOnly = false): [string, string][] {
  const m = MENU.find((x) => x.key === key);
  return (TABS[key] ?? m?.children ?? []).filter((c) => (!onlyTabOnly || c.tabOnly) && !routeOff(c.href.split("?")[0]) && (!c.perms?.length || allowed(c.perms))).map((c) => [c.href, c.label]);
}
