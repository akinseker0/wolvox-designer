import { requirePerm } from "@/lib/auth";
import { PageHead, Card, Stub } from "@/components/ui";

export default async function Yedekleme() {
  await requirePerm("backup.create", "backup.restore");
  return (
    <>
      <PageHead title="Yedekleme" sub="Yedek alma ve geri yükleme ayrı yetkilerdir." />
      <Card title="Yedek al">
        <Stub>Sonka'da yedek şifresi (en az 8, tekrar) ile tüm veri tek şifreli .jwyedek dosyası olarak indirilir; fotoğraf ve logo hariç. Sunucuda her gece otomatik yedek alınır. Kopyada indirme ve gece yedeği henüz yok; veritabanı yedeği sunucuda pg_dump ile alınabilir.</Stub>
      </Card>
      <Card title="Yedekten geri yükle">
        <Stub>Sonka'da dosya ve şifre girilip "Dosyayı incele" ile tarih, alan kişi ve kayıt sayıları görülür; geri yükleme veri silme şifresi ve onay kutusuna "GERİ YÜKLE" yazılarak yapılır, öncesinde sunucu yedeği alınır. Tüm veriyi siler ve değiştirdiği için kopyada bu işlem bilerek eklenmedi.</Stub>
      </Card>
    </>
  );
}
