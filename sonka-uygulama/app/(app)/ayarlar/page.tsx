import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { FEATURES, routeOff } from "@/lib/features";

const ITEMS: [string, string, string, string[]][] = [
  ["/ayarlar/genel", "Genel ayarlar", "Firma adı, logo, telefonlar, adres, teklif bilgileri, giriş güvenliği", ["settings.general", "users.manage"]],
  ["/ayarlar/subeler", "Şubeler", "Şube adı, sorumlu, adres; kullanıcının şubesi", ["settings.general"]],
  ["/ayarlar/belge-numaralari", "Belge numaraları", "Fatura, cari hareket ve üretim fişi numaralarının biçimi ve sıradaki değeri", ["settings.general"]],
  ["/ayarlar/fatura-tanimlari", "Fatura tanımları", "KDV oranları, tevkifat ve istisna kodları", ["settings.general"]],
  ["/ayarlar/fatura-tasarimi", "Fatura tasarımı", "Fatura çıktısının şablonu, yazı boyutu, logo, sütunları, banka hesapları ve e-Fatura görünümü (XSLT)", ["settings.general"]],
  ["/ayarlar/kullanicilar", "Kullanıcılar", "Kullanıcı ekle, rol ve şube ver, şifre değiştir, aktif / pasif", ["users.manage"]],
  ["/ayarlar/roller", "Roller ve yetkiler", "Rol başına yetkiler ve yetki tablosu", ["roles.manage"]],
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
  return (
    <>
      <PageHead title="Ayarlar" sub="Yetkiniz olan ayar bölümleri" />
      <div className="cards">
        {ITEMS.filter((i) => !routeOff(i[0]) && can(u, ...i[3])).map(([href, t, d]) => (
          <Link key={href} href={href} className="card"><b>{t}</b><span className="muted small">{d}</span></Link>
        ))}
        <Link href="/ayarlar/profil" className="card"><b>Profil</b><span className="muted small">Kendi şifreniz ve bildirimler</span></Link>
      </div>
    </>
  );
}
