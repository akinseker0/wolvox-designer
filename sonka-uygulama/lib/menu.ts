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
  customers: [{ label: "Müşteriler", href: "/musteriler/sorgula" }, { label: "Müşteri haritası", href: "/musteriler/harita" }, { label: "Yeni müşteri", href: "/musteriler/yeni" }],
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
};
for (const m of MENU) if (CHILDREN[m.key]) m.children = CHILDREN[m.key];

