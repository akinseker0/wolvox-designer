// Sol menü (00-genel-iskelet.md). perms: biri yeterli. Boş = herkes.
export type MenuItem = { key: string; label: string; href: string; perms: string[]; icon: string };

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
