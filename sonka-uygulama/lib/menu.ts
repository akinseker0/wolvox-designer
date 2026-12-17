// Sol menü (00-genel-iskelet.md). perms: biri yeterli. Boş = herkes.
import { FEATURES, routeOff } from "./features";
/** group: açılır menüde bu bağlantıdan önce küçük bir ara başlık (grup değişince gösterilir). */
export type MenuChild = { label: string; href: string; perms?: string[]; group?: string };
export type MenuItem = { key: string; label: string; href: string; perms: string[]; icon: string; children?: MenuChild[]; iconName?: string };

export const MENU: MenuItem[] = [
  { key: "home", label: "Ana sayfa", href: "/", perms: [], icon: "⌂" },
  { key: "saha", label: "Saha (internetsiz)", href: "/saha", perms: ["staff.technician"], icon: "⚑" },
  { key: "customers", label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view"], icon: "☺" },
  { key: "workorders", label: "İş Emirleri", href: "/is-emirleri/tum", perms: ["workorders.viewAll", "workorders.own"], icon: "✎" },
  { key: "quotes", label: "Teklif ve Sipariş", href: "/teklifler", perms: ["quotes.manage", "orders.manage"], icon: "❝" },
  { key: "waybills", label: "İrsaliye ve Sevkiyat", href: "/irsaliye", perms: ["waybills.manage"], icon: "⇄" },
  { key: "sales", label: "Satışlar", href: "/satis/yeni", perms: ["sales.pos"], icon: "🛒" },
  { key: "tasks", label: "Görevler ve Hatırlatmalar", href: "/gorevler", perms: ["tasks.own", "tasks.all"], icon: "☑" },
  { key: "pbx", label: "Santral", href: "/santral", perms: ["pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "pbx.recordings", "sms.send"], icon: "☎" },
  { key: "tracking", label: "Canlı Takip", href: "/canli-takip", perms: ["tracking.live"], icon: "◎" },
  { key: "projects", label: "Projeler", href: "/projeler", perms: ["projects.manage"], icon: "▦" },
  { key: "rentals", label: "Cihaz Kiralama", href: "/kiralama", perms: ["rentals.manage", "rentals.close"], icon: "⟳" },
  { key: "maintenance", label: "Teknik Servis ve Bakım", href: "/periyodik-bakim", perms: ["maintenance.manage"], icon: "⏲" },
  // 2026-12-17 revizesi: ürün ve hizmet kartları Stok menüsünde; fatura, finans ve hakedişler tek "Muhasebe" menüsünde.
  { key: "stock", label: "Stok", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage", "catalog.manage", "pricelists.manage", "fx.manual"], icon: "▣" },
  { key: "finance", label: "Muhasebe", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables", "cari.view", "ceksenet.view", "finance.reports", "finance.incomeExpense", "invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "purchase.manage"], icon: "₺" },
  { key: "hr", label: "Personel", href: "/personel", perms: ["hr.view", "hr.manage", "hr.salary", "earnings.all", "earnings.own"], icon: "♙" },
  { key: "partners", label: "Partner Firmalar", href: "/ayarlar/partnerler", perms: ["partners.manage"], icon: "⚭" },
  // Santral kaldırılınca SMS kendi menüsünde (sayfalar /santral/sms altında kalır)
  ...(FEATURES.santral ? [] : [{ key: "sms", label: "SMS", href: "/santral/sms", perms: ["sms.send", "settings.integrations"], icon: "✉" }]),
  { key: "settings", label: "Ayarlar", href: "/ayarlar", perms: [], icon: "⚙" },
];

/** Açılır alt menüler (canlı sitede ok işaretli bölümler) */
const CHILDREN: Record<string, MenuChild[]> = {
  customers: [{ label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view"] }, { label: "Müşteri haritası", href: "/musteriler/harita", perms: ["customers.view"] }, { label: "Cihaz ve garanti takibi", href: "/musteriler/cihazlar", perms: ["customers.view"] }, { label: "Potansiyel müşteriler", href: "/musteriler/potansiyel", perms: ["leads.callOwn", "leads.manage"] }, { label: "Yeni müşteri", href: "/musteriler/yeni", perms: ["customers.edit"] }],
  workorders: [
    { label: "Tümü", href: "/is-emirleri/tum" }, { label: "Merkez", href: "/is-emirleri/merkez" }, { label: "Atanan", href: "/is-emirleri/atanan" },
    { label: "Yapıldı", href: "/is-emirleri/yapilan" }, { label: "Tamamlanan", href: "/is-emirleri/tamamlanan" }, { label: "Ertelenen", href: "/is-emirleri/ertelenen" }, { label: "Geciken", href: "/is-emirleri/geciken" }, { label: "İptal", href: "/is-emirleri/iptal" },
    { label: "Atölye / dış servis", href: "/is-emirleri/atolye", perms: ["workorders.viewAll"] },
  ],
  quotes: [{ label: "Teklifler", href: "/teklifler", perms: ["quotes.manage"] }, { label: "Yeni teklif", href: "/teklifler/yeni", perms: ["quotes.manage"] }, { label: "Satış siparişleri", href: "/siparisler", perms: ["orders.manage"] }, { label: "Yeni sipariş", href: "/siparisler/yeni", perms: ["orders.manage"] }],
  waybills: [{ label: "İrsaliyeler", href: "/irsaliye" }, { label: "Sevk bekleyen siparişler", href: "/irsaliye?g=bekleyen" }, { label: "Faturalanmamış", href: "/irsaliye?g=faturasiz" }, { label: "Yeni satış irsaliyesi", href: "/irsaliye/yeni?tur=SATIS" }, { label: "Yeni alış irsaliyesi", href: "/irsaliye/yeni?tur=ALIS" }, { label: "Depolar arası sevk", href: "/irsaliye/yeni?tur=TRANSFER" }, { label: "Araçlar", href: "/irsaliye/araclar" }],
  sales: [{ label: "Yeni satış", href: "/satis/yeni" }, { label: "Satışlar", href: "/satis" }],
  hr: [{ label: "Personel listesi", href: "/personel", perms: ["hr.view", "hr.manage", "hr.salary"] }, { label: "Yeni personel", href: "/personel/yeni", perms: ["hr.manage"] }, { label: "İzinler", href: "/personel/izinler", perms: ["hr.view", "hr.manage", "hr.salary"] }, { label: "Maaş ve ödemeler", href: "/personel/odemeler", perms: ["hr.salary"] }, { label: "Personel raporu", href: "/personel/rapor", perms: ["hr.salary"] }, { label: "Departmanlar", href: "/personel/departmanlar", perms: ["hr.manage"] }, { label: "Hakedişler", href: "/finans/hakedisler", perms: ["earnings.all", "earnings.own"] }],
  projects: [{ label: "Projeler", href: "/projeler" }, { label: "Yeni proje", href: "/projeler/yeni", perms: ["projects.manage"] }, { label: "Proje raporu", href: "/projeler/rapor" }],
  maintenance: [{ label: "Bakım hatırlatmaları", href: "/periyodik-bakim" }, { label: "Bakım sözleşmeleri", href: "/periyodik-bakim/sozlesmeler" }, { label: "Yeni bakım sözleşmesi", href: "/periyodik-bakim/sozlesmeler/yeni" }],
  rentals: [{ label: "Sözleşmeler", href: "/kiralama" }, { label: "Taksitler", href: "/kiralama/taksitler" }, { label: "Yeni sözleşme", href: "/kiralama/yeni", perms: ["rentals.manage"] }],
  stock: [
    { label: "Stok durumu", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage"], group: "Stok ve depolar" }, { label: "Depolar", href: "/stok/depolar", perms: ["stock.manage"] }, { label: "Hareketler", href: "/stok/hareketler", perms: ["stock.viewAll", "stock.manage"] }, { label: "Toplu giriş / Excel", href: "/stok/toplu", perms: ["stock.manage"] }, { label: "Sayım", href: "/stok/sayim", perms: ["stock.manage"] }, { label: "Ayrılan stok", href: "/stok/rezervasyon", perms: ["stock.viewAll", "stock.manage"] }, { label: "Seri / lot", href: "/stok/seri", perms: ["stock.viewAll", "stock.manage"] }, { label: "Eksi stok / ödünç", href: "/stok/eksi", perms: ["stock.manage"] }, { label: "Partner stoğu", href: "/stok/partner", perms: ["stock.viewAll", "stock.manage"] },
    { label: "Ürün listesi", href: "/urunler", perms: ["catalog.manage"], group: "Ürün ve hizmet kartları" }, { label: "Hizmetler", href: "/urunler/hizmetler", perms: ["catalog.manage"] }, { label: "Kategoriler", href: "/urunler/kategoriler", perms: ["catalog.manage"] }, { label: "Markalar", href: "/urunler/markalar", perms: ["catalog.manage"] }, { label: "Birimler", href: "/urunler/birimler", perms: ["catalog.manage"] }, { label: "Fiyat listeleri", href: "/urunler/fiyat-listeleri", perms: ["pricelists.manage", "catalog.manage"] }, { label: "Dolar kuru", href: "/urunler/doviz-kuru", perms: ["catalog.manage", "fx.manual"] },
    { label: "Stok raporları", href: "/stok/raporlar", perms: ["stock.viewAll", "stock.manage"], group: "Rapor, maliyet ve üretim" }, { label: "Stok maliyeti", href: "/stok/maliyet", perms: ["stock.manage", "finance.reports"] }, { label: "Üretim / reçeteler", href: "/stok/uretim", perms: ["stock.manage"] },
  ],
  finance: [
    { label: "Özet", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables"], group: "Cari ve tahsilat" }, { label: "Alacaklar", href: "/finans/alacaklar", perms: ["finance.receivables"] }, { label: "Cari hesaplar", href: "/finans/cari", perms: ["cari.view"] }, { label: "Çek / senet", href: "/finans/cek-senet", perms: ["ceksenet.view", "ceksenet.manage"] },
    { label: "Kesilecek faturalar", href: "/fatura/kesilecek", perms: ["invoice.mark", "invoice.view", "invoice.draft", "invoice.issue"], group: "Faturalar" }, { label: "Taslaklar", href: "/fatura/taslaklar", perms: ["invoice.draft", "invoice.issue"] }, { label: "Giden", href: "/fatura/giden", perms: ["invoice.view", "invoice.issue"] },
    { label: "Gelen", href: "/fatura/gelen", perms: ["invoice.view", "invoice.issue"] }, { label: "e-Arşiv", href: "/fatura/e-arsiv", perms: ["invoice.view", "invoice.issue"] }, { label: "Diğer", href: "/fatura/diger", perms: ["invoice.view", "invoice.manual", "invoice.issue"] },
    { label: "Satış faturası", href: "/fatura/yeni", perms: ["invoice.draft", "invoice.issue"] }, { label: "Alış faturaları", href: "/fatura/alis", perms: ["purchase.manage"] }, { label: "Satın alma siparişleri", href: "/satin-alma", perms: ["purchase.manage"] },
    { label: "Kasalar", href: "/finans/kasalar", perms: ["finance.allCash"], group: "Kasa ve banka" }, { label: "Günlük kasa", href: "/finans/gunluk-kasa", perms: ["finance.reports", "finance.allCash"] }, { label: "Krediler", href: "/finans/krediler", perms: ["finance.allCash"] }, { label: "Kredi kartları", href: "/finans/kredi-kartlari", perms: ["finance.allCash"] }, { label: "POS raporu", href: "/finans/pos", perms: ["finance.allCash"] }, { label: "Banka masrafları", href: "/finans/banka-masraf", perms: ["finance.allCash"] },
    { label: "Gelir / Gider", href: "/finans/gelir-gider", perms: ["finance.incomeExpense"], group: "Gelir, gider ve raporlar" }, { label: "Gelir / gider raporu", href: "/finans/gelir-gider/rapor", perms: ["finance.incomeExpense"] }, { label: "Gider bütçesi", href: "/finans/gelir-gider/butce", perms: ["finance.incomeExpense"] }, { label: "Kâr / Zarar", href: "/finans/kar", perms: ["finance.reports"] },
    { label: "Teknisyen performansı", href: "/finans/teknisyen-performans", perms: ["finance.reports"] }, { label: "Partner özeti", href: "/finans/partner-ozet", perms: ["finance.reports"] },
  ],
  pbx: [
    { label: "Özet ve canlı", href: "/santral", perms: ["pbx.recordings", "pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "sms.send"] }, { label: "Aramalar", href: "/santral/aramalar", perms: ["pbx.recordings"] }, { label: "Geri aranacak", href: "/santral/geri-ara", perms: ["pbx.recordings", "pbx.clickToCall"] }, { label: "Numara ile ara", href: "/santral/ara", perms: ["pbx.dialAny"] },
    { label: "Bakım aramaları", href: "/santral/bakim-aramalari", perms: ["pbx.maintenanceCalls"] }, { label: "Memnuniyet aramaları", href: "/santral/memnuniyet", perms: ["pbx.satisfactionCalls"] }, { label: "Raporlar", href: "/santral/raporlar", perms: ["pbx.recordings"] }, { label: "SMS", href: "/santral/sms", perms: ["sms.send"] },
  ],
  sms: [{ label: "SMS gönder", href: "/santral/sms", perms: ["sms.send"] }, { label: "Hazır metinler", href: "/santral/sms/sablonlar", perms: ["sms.send"] }, { label: "Geçmiş", href: "/santral/sms/gecmis", perms: ["sms.send"] }, { label: "Otomatik SMS", href: "/santral/sms/otomatik", perms: ["settings.integrations"] }, { label: "SMS ayarları", href: "/santral/sms/ayarlar", perms: ["settings.integrations"] }],
  settings: [
    { label: "Genel", href: "/ayarlar/genel", perms: ["settings.general", "users.manage"] }, { label: "Şubeler", href: "/ayarlar/subeler", perms: ["settings.general"] }, { label: "Fatura tanımları", href: "/ayarlar/fatura-tanimlari", perms: ["settings.general"] }, { label: "Fatura tasarımı", href: "/ayarlar/fatura-tasarimi", perms: ["settings.general"] }, { label: "Kullanıcılar", href: "/ayarlar/kullanicilar", perms: ["users.manage"] }, { label: "Roller", href: "/ayarlar/roller", perms: ["roles.manage"] },
    { label: "Menü düzeni", href: "/ayarlar/menu", perms: ["roles.manage"] }, { label: "Banka ve POS", href: "/ayarlar/odeme", perms: ["settings.bankPos"] }, { label: "Entegrasyonlar", href: "/ayarlar/entegrasyonlar", perms: ["settings.integrations"] }, { label: "İşlem geçmişi", href: "/ayarlar/islem-gecmisi", perms: ["audit.view"] },
    { label: "Yedekleme", href: "/ayarlar/yedekleme", perms: ["backup.create", "backup.restore"] }, { label: "Veri silme", href: "/ayarlar/veri-silme", perms: ["data.bulkDelete"] }, { label: "Profil", href: "/ayarlar/profil" },
  ],
};
// Grup başı yetkiyle süzülse de başlık kalsın: her alt bağlantı kendi grubunu taşır
for (const kids of Object.values(CHILDREN)) { let g: string | undefined; for (const c of kids) { g = c.group ?? g; if (g) c.group = g; } }
for (const m of MENU) if (CHILDREN[m.key]) m.children = CHILDREN[m.key];

/** Ana sayfaya girmek için gereken yetki (alt menüsü süzülünce ana bağlantı ilk görünen alt sayfaya kayar). */
const SETTINGS_PERMS = ["settings.general", "users.manage", "roles.manage", "settings.bankPos", "settings.integrations", "audit.view", "backup.create", "backup.restore", "data.bulkDelete"];

/** Kullanıcının göreceği menü: üst menü ve alt bağlantılar yetkiye göre süzülür.
 *  Tek alt bağlantı kalırsa açılır menü yerine o bağlantı gösterilir (ör. teknisyende "Stok durumu", "Hakedişler"). */
export function menuFor(allowed: (perms: string[]) => boolean): MenuItem[] {
  const ok = (perms?: string[]) => !perms?.length || allowed(perms);
  const out: MenuItem[] = [];
  for (const m of MENU) {
    if (routeOff(m.href) || !ok(m.perms)) continue;
    if (!m.children) { out.push(m); continue; }
    // Kaldırılan modüllerin alt bağlantıları (ör. Partner stoğu, Partner özeti) gösterilmez
    const kids = m.children.filter((c) => !routeOff(c.href.split("?")[0]) && ok(c.perms));
    if (!kids.length) continue;
    if (m.key === "settings" && !allowed(SETTINGS_PERMS)) { out.push({ ...m, href: "/ayarlar/profil", children: kids }); continue; }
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
  finance: "Wallet", hr: "Users", earnings: "Star", partners: "Handshake", sms: "Phone", settings: "Settings",
};
const ICON_OK = new Set(MENU_ICONS.map(([n]) => n));
export const validIcon = (n: string | undefined) => !!n && ICON_OK.has(n);

/** Ayarlar > Menü düzeni: firma geneli üst yazım (Setting "menu.layout"). Görünürlüğü yine yetkiler belirler.
 *  icon: simge; parentKey: bu menü başka bir ana menünün altında alt menü olarak görünür; favOrder: favorilerin kendi sırası;
 *  kids: alt menülerin sırası, adı ve gizlenmesi (href ile eşlenir). */
export type MenuKidOverride = { href: string; label?: string; order: number; hidden?: boolean };
export type MenuOverride = { key: string; label?: string; order: number; hidden?: boolean; favorite?: boolean; favOrder?: number; icon?: string; parentKey?: string; kids?: MenuKidOverride[] };

function applyKids(kids: MenuChild[] | undefined, o: MenuKidOverride[] | undefined, full: MenuChild[] = []): MenuChild[] | undefined {
  if (!kids || !o?.length) return kids;
  const by = new Map(o.map((k) => [k.href, k]));
  // Firma alt menüleri yeniden sıraladıysa ara başlıklar anlamını yitirir; gösterilmez
  const pos = (h: string) => full.findIndex((c) => c.href === h);
  const saved = [...o].filter((k) => pos(k.href) >= 0).sort((a, b) => a.order - b.order);
  const reordered = saved.some((k, i) => i > 0 && pos(k.href) < pos(saved[i - 1].href));
  return kids
    .map((c) => (reordered ? { ...c, group: undefined } : c))
    .filter((c) => !by.get(c.href)?.hidden)
    .map((c, i) => ({ c: { ...c, label: by.get(c.href)?.label || c.label }, o: by.get(c.href)?.order ?? 1000 + i }))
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
const TABS: Record<string, MenuChild[]> = {
  finance: CHILDREN.finance.filter((c) => c.href.startsWith("/finans")),
};

/** Bir menünün alt bağlantıları sekme olarak (yalnız yetkili olunanlar). */
export function tabsFor(key: string, allowed: (perms: string[]) => boolean): [string, string][] {
  const m = MENU.find((x) => x.key === key);
  return (TABS[key] ?? m?.children ?? []).filter((c) => !routeOff(c.href.split("?")[0]) && (!c.perms?.length || allowed(c.perms))).map((c) => [c.href, c.label]);
}
