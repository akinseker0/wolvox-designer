// Sol menü (00-genel-iskelet.md). perms: biri yeterli. Boş = herkes.
export type MenuChild = { label: string; href: string; perms?: string[] };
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
  { key: "settings", label: "Ayarlar", href: "/ayarlar", perms: [], icon: "⚙" },
];

/** Açılır alt menüler (canlı sitede ok işaretli bölümler) */
const CHILDREN: Record<string, MenuChild[]> = {
  customers: [{ label: "Müşteriler", href: "/musteriler/sorgula", perms: ["customers.view"] }, { label: "Müşteri haritası", href: "/musteriler/harita", perms: ["customers.view"] }, { label: "Potansiyel müşteriler", href: "/musteriler/potansiyel", perms: ["leads.callOwn", "leads.manage"] }, { label: "Yeni müşteri", href: "/musteriler/yeni", perms: ["customers.edit"] }],
  workorders: [
    { label: "Tümü", href: "/is-emirleri/tum" }, { label: "Merkez", href: "/is-emirleri/merkez" }, { label: "Atanan", href: "/is-emirleri/atanan" },
    { label: "Yapıldı", href: "/is-emirleri/yapilan" }, { label: "Tamamlanan", href: "/is-emirleri/tamamlanan" }, { label: "Ertelenen", href: "/is-emirleri/ertelenen" }, { label: "İptal", href: "/is-emirleri/iptal" },
  ],
  catalog: [{ label: "Ürün listesi", href: "/urunler" }, { label: "Kategoriler", href: "/urunler/kategoriler" }, { label: "Markalar", href: "/urunler/markalar" }, { label: "Birimler", href: "/urunler/birimler" }, { label: "Hizmetler", href: "/urunler/hizmetler" }, { label: "Dolar kuru", href: "/urunler/doviz-kuru", perms: ["catalog.manage", "fx.manual"] }],
  stock: [{ label: "Stok durumu", href: "/stok", perms: ["stock.viewAll", "stock.ownVan", "stock.manage"] }, { label: "Depolar", href: "/stok/depolar", perms: ["stock.manage"] }, { label: "Toplu giriş / Excel", href: "/stok/toplu", perms: ["stock.manage"] }, { label: "Hareketler", href: "/stok/hareketler", perms: ["stock.viewAll", "stock.manage"] }, { label: "Partner stoğu", href: "/stok/partner", perms: ["stock.viewAll", "stock.manage"] }, { label: "Eksi stok / ödünç", href: "/stok/eksi", perms: ["stock.manage"] }],
  finance: [
    { label: "Özet", href: "/finans", perms: ["finance.summary", "finance.allCash", "finance.ownCash", "finance.receivables"] }, { label: "Alacaklar", href: "/finans/alacaklar", perms: ["finance.receivables"] }, { label: "Kasalar", href: "/finans/kasalar", perms: ["finance.allCash"] }, { label: "Günlük kasa", href: "/finans/gunluk-kasa", perms: ["finance.reports", "finance.allCash"] },
    { label: "Hakedişler", href: "/finans/hakedisler", perms: ["earnings.all", "earnings.own"] }, { label: "Partner özeti", href: "/finans/partner-ozet", perms: ["finance.reports"] }, { label: "Gelir / Gider", href: "/finans/gelir-gider", perms: ["finance.incomeExpense"] }, { label: "Kâr / Zarar", href: "/finans/kar", perms: ["finance.reports"] }, { label: "Teknisyen performansı", href: "/finans/teknisyen-performans", perms: ["finance.reports"] },
  ],
  pbx: [
    { label: "Özet ve canlı", href: "/santral", perms: ["pbx.recordings", "pbx.clickToCall", "pbx.dialAny", "pbx.maintenanceCalls", "pbx.satisfactionCalls", "sms.send"] }, { label: "Aramalar", href: "/santral/aramalar", perms: ["pbx.recordings"] }, { label: "Geri aranacak", href: "/santral/geri-ara", perms: ["pbx.recordings", "pbx.clickToCall"] }, { label: "Numara ile ara", href: "/santral/ara", perms: ["pbx.dialAny"] },
    { label: "Bakım aramaları", href: "/santral/bakim-aramalari", perms: ["pbx.maintenanceCalls"] }, { label: "Memnuniyet aramaları", href: "/santral/memnuniyet", perms: ["pbx.satisfactionCalls"] }, { label: "Raporlar", href: "/santral/raporlar", perms: ["pbx.recordings"] }, { label: "SMS", href: "/santral/sms", perms: ["sms.send"] },
  ],
  settings: [
    { label: "Genel", href: "/ayarlar/genel", perms: ["settings.general", "users.manage"] }, { label: "Şubeler", href: "/ayarlar/subeler", perms: ["settings.general"] }, { label: "Kullanıcılar", href: "/ayarlar/kullanicilar", perms: ["users.manage"] }, { label: "Roller", href: "/ayarlar/roller", perms: ["roles.manage"] },
    { label: "Menü düzeni", href: "/ayarlar/menu", perms: ["roles.manage"] }, { label: "Banka ve POS", href: "/ayarlar/odeme", perms: ["settings.bankPos"] }, { label: "Entegrasyonlar", href: "/ayarlar/entegrasyonlar", perms: ["settings.integrations"] }, { label: "İşlem geçmişi", href: "/ayarlar/islem-gecmisi", perms: ["audit.view"] },
    { label: "Yedekleme", href: "/ayarlar/yedekleme", perms: ["backup.create", "backup.restore"] }, { label: "Veri silme", href: "/ayarlar/veri-silme", perms: ["data.bulkDelete"] }, { label: "Profil", href: "/ayarlar/profil" },
  ],
};
for (const m of MENU) if (CHILDREN[m.key]) m.children = CHILDREN[m.key];

/** Ana sayfaya girmek için gereken yetki (alt menüsü süzülünce ana bağlantı ilk görünen alt sayfaya kayar). */
const SETTINGS_PERMS = ["settings.general", "users.manage", "roles.manage", "settings.bankPos", "settings.integrations", "audit.view", "backup.create", "backup.restore", "data.bulkDelete"];

/** Kullanıcının göreceği menü: üst menü ve alt bağlantılar yetkiye göre süzülür.
 *  Tek alt bağlantı kalırsa açılır menü yerine o bağlantı gösterilir (ör. teknisyende "Stok durumu", "Hakedişler"). */
export function menuFor(allowed: (perms: string[]) => boolean): MenuItem[] {
  const ok = (perms?: string[]) => !perms?.length || allowed(perms);
  const out: MenuItem[] = [];
  for (const m of MENU) {
    if (!ok(m.perms)) continue;
    if (!m.children) { out.push(m); continue; }
    const kids = m.children.filter((c) => ok(c.perms));
    if (!kids.length) continue;
    if (m.key === "settings" && !allowed(SETTINGS_PERMS)) { out.push({ ...m, href: "/ayarlar/profil", children: kids }); continue; }
    if (kids.length === 1 && m.children.length > 1) { out.push({ ...m, label: kids[0].label, href: kids[0].href, children: undefined }); continue; }
    const parentOk = kids.some((c) => c.href === m.href);
    out.push({ ...m, href: parentOk ? m.href : kids[0].href, children: kids });
  }
  return out;
}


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

/** Bir menünün alt bağlantıları sekme olarak (yalnız yetkili olunanlar). */
export function tabsFor(key: string, allowed: (perms: string[]) => boolean): [string, string][] {
  const m = MENU.find((x) => x.key === key);
  return (m?.children ?? []).filter((c) => !c.perms?.length || allowed(c.perms)).map((c) => [c.href, c.label]);
}
