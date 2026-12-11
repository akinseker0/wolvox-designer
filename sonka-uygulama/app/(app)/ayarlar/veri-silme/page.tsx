import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stub } from "@/components/ui";

export default async function VeriSilme() {
  await requirePerm("data.bulkDelete");
  const [wo, cu, sa, pr, cm] = await Promise.all([db.workOrder.count(), db.customer.count(), db.sale.count(), db.product.count(), db.cashMovement.count()]);
  const rows: [string, string, number][] = [
    ["İş emirleri", "Tüm iş emirleri, kalemleri, fotoğrafları ve olayları", wo],
    ["Müşteriler", "Müşteriler; bağlı iş emirleri ve satışları da silinir", cu],
    ["Satışlar", "Mağaza satışları", sa],
    ["Ürünler", "Ürün kataloğu", pr],
    ["Kasa ve banka hareketleri", "Tüm para hareketleri", cm],
  ];
  return (
    <>
      <PageHead title="Toplu veri silme" sub="Ayrı yetki ve giriş şifresinden farklı bir firma veri silme şifresi ister." />
      <Stub>Sonka'da her grup için "Tamamen sil", şifre, önizleme, "Numaraları baştan başlat" ve "Evet, kalıcı olarak sil" adımları var; öncesinde veritabanı yedeği alınır. Bu sayfa canlı sitede açılmadan yalnız kılavuzdan biliniyor, geri dönüşü de olmadığı için kopyada silme düğmesi yok; yalnız kayıt sayıları gösteriliyor.</Stub>
      <Card>
        <Table head={["Grup", "Açıklama", "Kayıt"]}>
          {rows.map(([g, d, c]) => <tr key={g}><td>{g}</td><td className="small">{d}</td><td className="r">{c}</td></tr>)}
        </Table>
      </Card>
    </>
  );
}
