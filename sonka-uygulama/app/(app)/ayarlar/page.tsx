import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { FEATURES, routeOff } from "@/lib/features";
import { getSetting } from "@/lib/settings";

const ITEMS: [string, string, string, string[]][] = [
  ["/ayarlar/genel", "Genel ayarlar", "Firma adı, logo, telefonlar, adres, teklif bilgileri, giriş güvenliği", ["settings.general", "users.manage"]],
  ["/ayarlar/subeler", "Şubeler", "Şube adı, sorumlu, adres; kullanıcının şubesi", ["settings.general"]],
  ["/ayarlar/belge-numaralari", "Belge numaraları", "Fatura, cari hareket ve üretim fişi numaralarının biçimi ve sıradaki değeri", ["settings.general"]],
  ["/ayarlar/fatura-tanimlari", "Fatura tanımları", "KDV oranları, tevkifat ve istisna kodları", ["settings.general"]],
  ["/ayarlar/fatura-tasarimi", "Fatura tasarımı", "Fatura çıktısının şablonu, yazı boyutu, logo, sütunları, banka hesapları; e-Fatura, e-Arşiv, e-İrsaliye ve servis fişi görünümü (XSLT)", ["settings.general"]],
  ["/ayarlar/kullanicilar", "Personel girişleri", "Personel girişi ekle, rol ve şube ver, şifre değiştir, aktif / pasif", ["users.manage"]],
  ["/ayarlar/menu", "Menü düzeni", "Sol menünün sırası, adları, favoriler ve gizlenenler", ["roles.manage"]],
  ["/ayarlar/odeme", "Banka ve POS", "Banka hesapları ve POS cihazları", ["settings.bankPos"]],
  ["/ayarlar/entegrasyonlar", "Entegrasyonlar", FEATURES.sanalPos ? "SMS, e-Fatura, online tahsilat, e-posta, haritalar" : "SMS, e-Fatura, e-posta, haritalar", ["settings.integrations"]],
  ["/ayarlar/partnerler", "Partner firmalar", "Partner ekle; kasa ve depo kendiliğinden açılır", ["partners.manage"]],
  ["/ayarlar/islem-gecmisi", "İşlem geçmişi", "Kim, ne zaman, neyi değiştirdi", ["audit.view"]],
  ["/ayarlar/yedekleme", "Yedekleme", "Yedek alma ve geri yükleme", ["backup.create", "backup.restore"]],
  ["/ayarlar/veri-silme", "Toplu veri silme", "Kayıt gruplarını kalıcı silme", ["data.bulkDelete"]],
];

export default async function AyarlarIndex() {
  const u = await requirePerm(...new Set(ITEMS.flatMap((i) => i[3])));
  const viewer = u.isSuper && !u.impersonatorId;
  const panel = viewer ? await getSetting<{ url: string; label?: string } | null>("db.panel", null) : null;
  return (
    <>
      <PageHead title="Ayarlar" sub="Yetkiniz olan ayar bölümleri" />
      <div className="cards">
        {ITEMS.filter((i) => !routeOff(i[0]) && can(u, ...i[3])).map(([href, t, d]) => (
          <Link key={href} href={href} className="card"><b>{t}</b><span className="muted small">{d}</span></Link>
        ))}
        {viewer ? <Link href="/ayarlar/veri-goruntuleyici" className="card"><b>Veri görüntüleyici</b><span className="muted small">Tabloları ve kayıtları yalnız okuma olarak görme, sorgu ekranı</span></Link> : null}
        {panel?.url && /^https:\/\//.test(panel.url) ? (
          <a href={panel.url} target="_blank" rel="noopener noreferrer" className="card"><b>{panel.label || "Veritabanı paneli"} ↗</b><span className="muted small">Veritabanı hizmetinin kendi web paneli (yeni sekmede açılır)</span></a>
        ) : null}
        <Link href="/ayarlar/profil" className="card"><b>Profil</b><span className="muted small">Kendi şifreniz ve bildirimler</span></Link>
      </div>
    </>
  );
}
