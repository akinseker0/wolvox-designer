// 19-yetki-matrisi.md'deki 2 personel türü + 72 yetki. S = Satış, T = Teknisyen varsayılanında açık.
import type { Prisma } from "@prisma/client";
import { FEATURES, permOff } from "./features";
export type PermDef = { key: string; label: string; desc?: string; S?: boolean; T?: boolean };
export type PermGroup = { title: string; perms: PermDef[] };

export const PERM_GROUPS: PermGroup[] = [
  { title: "Personel türü", perms: [
    { key: "staff.technician", label: "Saha personeli (teknisyen)", desc: "Servis atanabilir; kasası açılır; canlı takipte ve teknisyen listelerinde görünür", T: true },
    { key: "staff.sales", label: "Satış temsilcisi", desc: "Serviste satıcı, görev sorumlusu ve potansiyel müşteri dağıtımında seçilebilir", S: true },
  ]},
  { title: "Müşteriler", perms: [
    { key: "customers.view", label: "Müşterileri görüntüle", desc: "Liste, arama, müşteri kartı, harita", S: true },
    { key: "customers.edit", label: "Müşteri ekle / düzenle", desc: "Adres ve cihaz ekleme dahil", S: true },
    { key: "customers.delete", label: "Müşteri sil" },
    { key: "customers.deleteSub", label: "Müşterinin cihazını / ek adresini sil" },
    { key: "customers.export", label: "Müşteri listesini Excel'e aktar" },
    { key: "customers.groups", label: "Müşteri grup tanımları", desc: "Grup, ara grup ve alt grup ekle / düzenle / sil; seçili müşterilere toplu grup ve özel kod ver" },
    { key: "sms.send", label: "SMS gönder", desc: "Tek kişiye, toplu, periyodik bakım" },
    { key: "pbx.clickToCall", label: "Santralden müşteriyi ara (tıkla-ara)" },
    { key: "pbx.dialAny", label: "Santral → Numara ile ara" },
    { key: "pbx.maintenanceCalls", label: "Santral → Bakım aramaları" },
    { key: "pbx.satisfactionCalls", label: "Santral → Memnuniyet aramaları" },
    { key: "pbx.recordings", label: "Santral arama kayıtları ve ses kayıtları" },
  ]},
  { title: "Potansiyel müşteriler (dış arama)", perms: [
    { key: "leads.callOwn", label: "Kendisine verilen potansiyel müşterileri ara", desc: "Sonuç, randevu, müşteriye çevirme", S: true },
    { key: "leads.manage", label: "Potansiyel müşteri listelerini yönet", desc: "Excel yükleme, dağıtma, herkesin aramalarını görme" },
  ]},
  { title: "Servisler", perms: [
    { key: "workorders.viewAll", label: "Tüm servisleri görüntüle", desc: "Liste, detay, harita", S: true },
    { key: "workorders.export", label: "Servisleri Excel'e aktar", S: true },
    { key: "workorders.own", label: "Kendine atanan servisler", desc: "Yalnız kendi açık işlerini görür ve bitirir", T: true },
    // [MÜŞTERİ 2026-12-25] "teknisyen ücretle ilgili bir şey görmemeli": fiyat, tutar, tahsilat, kalan, prim ve hakediş bu yetkiyle görünür
    { key: "prices.view", label: "Ücret ve hakedişleri görür", desc: "Fiyat, tutar, tahsilat, kalan, prim ve hakediş; kapalıysa servis yalnız ürün ve miktarla görünür", S: true },
    { key: "workorders.create", label: "Servis aç", desc: "Toplu Excel ile ekleme dahil" },
    { key: "workorders.edit", label: "Servis düzenle", S: true },
    { key: "workorders.assign", label: "Teknisyen ata / merkeze al", desc: "Toplu atama, iptal, erteleme dahil" },
    { key: "workorders.items", label: "Servis kalemleri ve fiyatları", desc: "Kalem ekle/çıkar, fiyat değiştir" },
    { key: "workorders.complete", label: "Servisi tamamla / yeniden aç", desc: "Teknisyen hakedişini tanımlama" },
    { key: "workorders.fixEarnings", label: "Tamamlanmış servisin hakedişini düzelt / sil" },
    { key: "workorders.collect", label: "Tahsilat al" },
    { key: "workorders.delete", label: "Servis sil" },
    { key: "workorders.deletePhoto", label: "Servis fotoğrafı sil", desc: "Teknisyen kendi açık servisinde kendi çektiğini her zaman silebilir" },
    { key: "tracking.live", label: "Canlı teknisyen takibi", desc: "Son konum ve bugünkü güzergâh" },
  ]},
  { title: "Fatura", perms: [
    { key: "invoice.mark", label: "Servisleri faturalanacak olarak işaretle", S: true },
    { key: "invoice.view", label: "Faturaları görüntüle / indir" },
    { key: "invoice.draft", label: "Taslak fatura hazırla" },
    { key: "invoice.issue", label: "Fatura kes / iptal et" },
    { key: "invoice.manual", label: "Ödeal ile fatura / fatura no elle gir" },
    { key: "purchase.manage", label: "Alış ve masraf faturaları", desc: "Tedarikçiden alış, alış iade, masraf faturası gir / işle / iptal et; stok ve cari hesaba yazar" },
  ]},
  { title: "Görevler, bakım, teklif, kiralama, proje", perms: [
    { key: "tasks.own", label: "Görevler ve hatırlatmalar", desc: "Kendi görevleri; müşteriye görev ekleme", S: true },
    { key: "tasks.all", label: "Herkesin görevlerini gör ve yönet" },
    { key: "tasks.export", label: "Görevleri Excel'e aktar", S: true },
    { key: "maintenance.manage", label: "Periyodik servis bakım", desc: "Liste, not, tarih değiştirme, servise dönüştürme", S: true },
    { key: "maintenance.export", label: "Periyodik servis bakımını Excel'e aktar" },
    { key: "quotes.manage", label: "Teklifler", desc: "Oluştur, düzenle, PDF, e-posta", S: true },
    { key: "quotes.delete", label: "Teklif sil" },
    { key: "orders.manage", label: "Satış siparişleri", desc: "Sipariş aç, faturaya / üretime aktar, avans al, kalan miktarı iptal et", S: true },
    { key: "orders.delete", label: "Satış siparişi sil" },
    { key: "pricelists.manage", label: "Fiyat listeleri", desc: "Müşteriye / gruba özel fiyat ve iskonto listeleri" },
    { key: "waybills.manage", label: "İrsaliye ve sevkiyat", desc: "Satış, alış, iade ve depolar arası irsaliye; teslim kaydı; araçlar", S: true },
    { key: "waybills.cancel", label: "İrsaliye iptal", desc: "Stok hareketi ters kayıtla geri alınır" },
    { key: "waybills.edespatch", label: "e-İrsaliye gönder", desc: "İrsaliyeyi entegratöre e-İrsaliye olarak gönderme, durum sorma, resmi kopyayı indirme" },
    { key: "rentals.manage", label: "Kiralama sözleşmeleri", desc: "Oluştur, düzenle, uzat", S: true },
    { key: "rentals.close", label: "Kiralama: bitir / sil / tahsilat" },
    { key: "projects.manage", label: "Projeler", desc: "Proje aç; ürün ve masraf ekle; tahsilat al" },
    { key: "projects.delete", label: "Proje ve proje kalemi sil", desc: "Stok ve para hareketleri geri alınır" },
  ]},
  { title: "Ürünler ve stok", perms: [
    { key: "catalog.manage", label: "Ürün ve hizmet kataloğu", S: true },
    { key: "catalog.delete", label: "Ürün, hizmet, kategori, marka sil" },
    { key: "sales.pos", label: "Mağaza satışı yap", S: true },
    { key: "sales.cancel", label: "Mağaza satışını iptal et", desc: "Stok ve para geri döner" },
    { key: "fx.manual", label: "Dolar kurunu elle gir" },
    { key: "stock.viewAll", label: "Tüm stok ve depolar" },
    { key: "stock.export", label: "Stok listelerini Excel'e aktar" },
    { key: "stock.manage", label: "Stok hareketi / depo yönetimi", desc: "Giriş, transfer, sayım, toplu giriş" },
    { key: "stock.ownVan", label: "Stok durumunu görür (işlem yapmaz)", T: true },
  ]},
  { title: "Muhasebe", perms: [
    { key: "finance.summary", label: "Finans özeti ve ana sayfa rakamları" },
    { key: "finance.allCash", label: "Tüm kasalar ve bankalar" },
    { key: "finance.ownCash", label: "Kendi kasası" }, // [MÜŞTERİ 2026-12-25] teknisyende varsayılan kapalı (para görmez)
    { key: "finance.receivables", label: "Müşteri borçları" },
    { key: "cari.view", label: "Cari hesaplar", desc: "Müşteri ve tedarikçi bakiyeleri, cari ekstre" },
    { key: "cari.manage", label: "Cari hareket gir", desc: "Açılış bakiyesi, borç / alacak dekontu, cari tahsilat ve tedarikçiye ödeme" },
    { key: "ceksenet.view", label: "Çek / senet", desc: "Portföy, bankadaki ve ödenecek çek / senetler, bordrolar" },
    { key: "ceksenet.manage", label: "Çek / senet işlemi", desc: "Müşteriden çek / senet al, satıcıya kendi çekimizi ver, ciro, takas, tahsil, ödeme, iade, protesto" },
    { key: "finance.payLink", label: "Online ödeme linki gönder" },
    { key: "finance.reports", label: "Raporlar", desc: `Günlük kasa, kâr/zarar${FEATURES.partner ? ", partner özeti" : ""}` },
    { key: "finance.incomeExpense", label: "Gelir / gider tablosu" },
    { key: "reports.sales", label: "Satış raporları", desc: "Ürüne, müşteriye, müşteri grubuna ve aya göre satış miktarı ve tutarları" },
    { key: "reports.salesProfit", label: "Satış raporlarında maliyet ve kâr", desc: "Alış maliyeti, brüt kâr ve kâr oranı sütunları; satış raporları yetkisiyle birlikte gerekir" },
    { key: "finance.export", label: "Finans raporlarını Excel'e aktar" },
    { key: "earnings.all", label: "Herkesin hakedişleri" },
    { key: "earnings.own", label: "Kendi hakedişleri", S: true }, // [MÜŞTERİ 2026-12-25] teknisyende varsayılan kapalı
    { key: "earnings.pay", label: "Hakediş öde / düzelt" },
  ]},
  { title: "Personel", perms: [
    { key: "hr.view", label: "Personel kartları", desc: "Personel listesi, iletişim, izin ve zimmet (maaş görünmez)" },
    { key: "hr.manage", label: "Personel kartı düzenle", desc: "Personel ekle / düzenle, izin ve zimmet gir, özlük belgesi yükle" },
    { key: "hr.salary", label: "Maaş ve personel ödemeleri", desc: "Maaş bilgisi, maaş tahakkuku, avans, prim, masraf, fazla mesai, ödeme ve personel maliyet raporu" },
  ]},
  { title: "Ayarlar", perms: [
    { key: "partners.manage", label: "Partner firmalar" },
    { key: "settings.general", label: "Genel ayarlar ve şubeler" },
    { key: "invoice.xslt", label: "Belge tasarımı XSLT kodu ve tasarımları", desc: "Fatura tasarımında (fatura, e-Arşiv, e-İrsaliye, servis fişi) XSLT kodunu görme, değiştirme, indirme ve kayıtlı tasarımları yönetme. Genel ayarlar yetkisiyle birlikte gerekir; telefondan açılmaz" },
    { key: "users.manage", label: "Personel girişleri", desc: "Süperadmin hesaplarına dokunamaz" },
    { key: "settings.bankPos", label: "Banka hesapları ve kasalar" },
    { key: "settings.integrations", label: "Entegrasyonlar" },
    { key: "backup.create", label: "Yedek alma" },
    { key: "backup.restore", label: "Yedekten geri yükleme" },
    { key: "roles.manage", label: "Roller, yetkiler ve menü düzeni" },
    { key: "audit.view", label: "İşlem geçmişi (log)" },
  ]},
];

/** Rol ekranlarında gösterilen gruplar: kapalı modüllerin yetkileri (lib/features.ts) çıkarılır. */
export const VISIBLE_PERM_GROUPS: PermGroup[] = PERM_GROUPS
  .map((g) => ({ ...g, title: g.title === "Görevler, bakım, teklif, kiralama, proje" && !FEATURES.kiralama ? "Görevler, bakım, teklif, proje" : g.title, perms: g.perms.filter((p) => !permOff(p.key)) }))
  .filter((g) => g.perms.length);
export const ALL_PERMS: string[] = PERM_GROUPS.flatMap((g) => g.perms.map((p) => p.key));
export const SALES_DEFAULT = PERM_GROUPS.flatMap((g) => g.perms.filter((p) => p.S).map((p) => p.key));
export const TECH_DEFAULT = PERM_GROUPS.flatMap((g) => g.perms.filter((p) => p.T).map((p) => p.key));

/** [MÜŞTERİ 2026-12-28] "teknisyen muhasebeci diye presetler olsun ama daha fazla veya daha az seçilebilsin": hazır roller.
 *  Muhasebeci: fatura, cari, tahsilat / ödeme, kasa ve banka, çek / senet, gelir / gider, finans ve satış raporları,
 *  Excel; müşteri, ürün, fiyat listesi, stok girişi, irsaliye; servisleri ücretiyle ve herkesin hakedişini görür.
 *  Maaş ve hakediş ödeme kapalı (kişiye işaretlenebilir). */
export const MUH_DEFAULT = [
  "customers.view", "customers.edit", "customers.export",
  "workorders.viewAll", "workorders.export", "prices.view", "workorders.collect",
  "invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "invoice.manual", "purchase.manage",
  "tasks.own", "quotes.manage", "orders.manage", "pricelists.manage", "waybills.manage", "waybills.cancel", "waybills.edespatch",
  "catalog.manage", "sales.pos", "fx.manual", "stock.viewAll", "stock.export", "stock.manage",
  "finance.summary", "finance.allCash", "finance.receivables", "cari.view", "cari.manage", "ceksenet.view", "ceksenet.manage",
  "finance.reports", "finance.incomeExpense", "reports.sales", "finance.export", "earnings.all", "earnings.own",
].filter((k) => ALL_PERMS.includes(k));
/** Patron: her şey; yedekten geri yükleme, entegrasyonlar, XSLT kodu, roller ve personel türü (saha / satış) hariç. */
const PATRON_OFF = new Set(["backup.restore", "settings.integrations", "invoice.xslt", "roles.manage", "staff.technician", "staff.sales", "workorders.own", "stock.ownVan", "finance.ownCash"]);
export const PATRON_DEFAULT = ALL_PERMS.filter((k) => !PATRON_OFF.has(k));
/** Personel türü ve yalnız kişinin kendi işine bakan yetkiler: başkasına yetki yükseltmesi sayılmaz (Patron teknisyen girişi açabilsin). */
export const OWN_SCOPE = new Set(["staff.technician", "staff.sales", "workorders.own", "stock.ownVan", "finance.ownCash", "earnings.own"]);
/** Sistemin ilk ayarı olan hazır roller (rol kodu → yetkiler). */
export const ROLE_DEFAULTS: Record<string, string[]> = { SALES: SALES_DEFAULT, TECHNICIAN: TECH_DEFAULT, MUHASEBECI: MUH_DEFAULT, PATRON: PATRON_DEFAULT };
export const PRESET_ROLES: { code: string; name: string; description: string }[] = [
  { code: "MUHASEBECI", name: "Muhasebeci", description: "Fatura, cari, kasa ve banka, çek / senet, raporlar; servisleri ücretiyle görür." },
  { code: "PATRON", name: "Patron", description: "Her şey; yedekten geri yükleme, entegrasyonlar, XSLT kodu ve roller hariç." },
];

/** [MÜŞTERİ REVİZE 2026-12-17] Kişiye özel yetki. Etkin yetki = rolün yetkileri + kişiye verilenler − kişiden alınanlar. */
export type PermOverride = { permission: string; granted: boolean };
export function effectivePerms(rolePerms: Iterable<string>, overrides: PermOverride[] = []): Set<string> {
  const out = new Set(rolePerms);
  for (const o of overrides) { if (o.granted) out.add(o.permission); else out.delete(o.permission); }
  return out;
}
/** Bu yetkiye (rolden ya da kişiye özel) sahip kullanıcılar için sorgu koşulu. Süperadmin ayrıca eklenmelidir. */
export const userHasPermWhere = (perm: string): Prisma.UserWhereInput => ({
  OR: [
    { role: { permissions: { some: { permission: perm } } }, permOverrides: { none: { permission: perm, granted: false } } },
    { permOverrides: { some: { permission: perm, granted: true } } },
  ],
});
