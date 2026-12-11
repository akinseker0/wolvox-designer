// Sol menü (00-genel-iskelet.md). perms: biri yeterli. Boş = herkes.
export type MenuChild = { label: string; href: string };
export type MenuItem = { key: string; label: string; href: string; perms: string[]; icon: string; children?: MenuChild[] };

export const MENU: MenuItem[] = [
  { key: "home", label: "Ana sayfa", href: "/", perms: [], icon: "⌂" },
  { key: "saha", label: "Saha (internetsiz)", href: "/saha", perms: ["staff.technician"], icon: "⚑" },
  { key: "customers", label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view"], icon: "☺" },
  { key: "workorders", label: "İş Emirleri", href: "/is-emirleri/tum", perms: ["workorders.viewAll", "workorders.own"], icon: "✎" },
  { key: "quotes", label: "Teklifler", href: "/teklifler", perms: ["quotes.manage"], icon: "❝" },
  { key: "sales", label: "Satışlar", href: "/satis/yeni", perms: ["sales.pos"], icon: "🛒" },
  { key: "tasks", label: "Görevlerim", href: "/gorevler", perms: ["tasks.own", "tasks.all"], icon: "☑" },
  { key: "pbx", label: "Santral", href: "/santral", perms: ["pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "pbx.recordings", "sms.send"], icon: "☎" },
  { key: "tracking", label: "Canlı Takip", href: "/canli-takip", perms: ["tracking.live"], icon: "◎" },
  { key: "projects", label: "Projeler", href: "/projeler", perms: ["projects.manage"], icon: "▦" },
  { key: "rentals", label: "Cihaz Kiralama", href: "/kiralama", perms: ["rentals.manage", "rentals.close"], icon: "⟳" },
  { key: "maintenance", label: "Periyodik Bakım", href: "/periyodik-bakim", perms: ["maintenance.manage"], icon: "⏲" },
  { key: "catalog", label: "Ürünler ve Hizmetler", href: "/urunler", perms: ["catalog.manage"], icon: "▤" },
  { key: "stock", label: "Stok ve Depolar", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage"], icon: "▣" },
  { key: "invoice", label: "Fatura", href: "/fatura/kesilecek", perms: ["invoice.mark", "invoice.view", "invoice.draft", "invoice.issue"], icon: "⎙" },
  { key: "finance", label: "Finans", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables", "finance.reports", "finance.incomeExpense", "earnings.all", "earnings.own"], icon: "₺" },
  { key: "partners", label: "Partner Firmalar", href: "/ayarlar/partnerler", perms: ["partners.manage"], icon: "⚭" },
  { key: "settings", label: "Ayarlar", href: "/ayarlar", perms: ["settings.general", "users.manage", "roles.manage", "settings.bankPos", "settings.integrations", "audit.view", "backup.create", "data.bulkDelete"], icon: "⚙" },
];

/** Açılır alt menüler (canlı sitede ok işaretli bölümler) */
const CHILDREN: Record<string, MenuChild[]> = {
  customers: [{ label: "Müşteriler", href: "/musteriler/sorgula" }, { label: "Müşteri haritası", href: "/musteriler/harita" }, { label: "Potansiyel müşteriler", href: "/musteriler/potansiyel" }, { label: "Yeni müşteri", href: "/musteriler/yeni" }],
  workorders: [
    { label: "Tümü", href: "/is-emirleri/tum" }, { label: "Merkez", href: "/is-emirleri/merkez" }, { label: "Atanan", href: "/is-emirleri/atanan" },
    { label: "Yapıldı", href: "/is-emirleri/yapilan" }, { label: "Tamamlanan", href: "/is-emirleri/tamamlanan" }, { label: "Ertelenen", href: "/is-emirleri/ertelenen" }, { label: "İptal", href: "/is-emirleri/iptal" },
  ],
  catalog: [{ label: "Ürün listesi", href: "/urunler" }, { label: "Kategoriler", href: "/urunler/kategoriler" }, { label: "Markalar", href: "/urunler/markalar" }, { label: "Birimler", href: "/urunler/birimler" }, { label: "Hizmetler", href: "/urunler/hizmetler" }, { label: "Dolar kuru", href: "/urunler/doviz-kuru" }],
  stock: [{ label: "Stok durumu", href: "/stok" }, { label: "Depolar", href: "/stok/depolar" }, { label: "Toplu giriş / Excel", href: "/stok/toplu" }, { label: "Hareketler", href: "/stok/hareketler" }, { label: "Partner stoğu", href: "/stok/partner" }, { label: "Eksi stok / ödünç", href: "/stok/eksi" }],
  finance: [
    { label: "Özet", href: "/finans" }, { label: "Alacaklar", href: "/finans/alacaklar" }, { label: "Kasalar", href: "/finans/kasalar" }, { label: "Günlük kasa", href: "/finans/gunluk-kasa" },
    { label: "Hakedişler", href: "/finans/hakedisler" }, { label: "Partner özeti", href: "/finans/partner-ozet" }, { label: "Gelir / Gider", href: "/finans/gelir-gider" }, { label: "Kâr / Zarar", href: "/finans/kar" }, { label: "Teknisyen performansı", href: "/finans/teknisyen-performans" },
  ],
  pbx: [
    { label: "Özet ve canlı", href: "/santral" }, { label: "Aramalar", href: "/santral/aramalar" }, { label: "Geri aranacak", href: "/santral/geri-ara" }, { label: "Numara ile ara", href: "/santral/ara" },
    { label: "Bakım aramaları", href: "/santral/bakim-aramalari" }, { label: "Memnuniyet aramaları", href: "/santral/memnuniyet" }, { label: "Raporlar", href: "/santral/raporlar" }, { label: "SMS", href: "/santral/sms" },
  ],
  settings: [
    { label: "Genel", href: "/ayarlar/genel" }, { label: "Şubeler", href: "/ayarlar/subeler" }, { label: "Kullanıcılar", href: "/ayarlar/kullanicilar" }, { label: "Roller", href: "/ayarlar/roller" },
    { label: "Menü düzeni", href: "/ayarlar/menu" }, { label: "Banka ve POS", href: "/ayarlar/odeme" }, { label: "Entegrasyonlar", href: "/ayarlar/entegrasyonlar" }, { label: "İşlem geçmişi", href: "/ayarlar/islem-gecmisi" },
    { label: "Yedekleme", href: "/ayarlar/yedekleme" }, { label: "Veri silme", href: "/ayarlar/veri-silme" },
  ],
};
for (const m of MENU) if (CHILDREN[m.key]) m.children = CHILDREN[m.key];


/** Ayarlar > Menü düzeni: firma geneli üst yazım (Setting "menu.layout"). Görünürlüğü yine yetkiler belirler. */
export type MenuOverride = { key: string; label?: string; order: number; hidden?: boolean; favorite?: boolean };
export function applyMenuLayout(items: MenuItem[], layout: MenuOverride[] | null | undefined): (MenuItem & { favorite?: boolean })[] {
  if (!layout?.length) return items;
  const by = new Map(layout.map((o) => [o.key, o]));
  return items
    .filter((m) => !by.get(m.key)?.hidden)
    .map((m, i) => ({ ...m, label: by.get(m.key)?.label || m.label, favorite: !!by.get(m.key)?.favorite, _o: by.get(m.key)?.order ?? 1000 + i }))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a._o - b._o)
    .map(({ _o, ...m }) => { void _o; return m; });
}
