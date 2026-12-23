import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { PageHead, Card } from "@/components/ui";
import { BulkImport } from "./bulk";
import { loadGroupOptions } from "@/lib/customerGroups";

export default async function TopluEkle() {
  await requirePerm("customers.edit");
  const [company, partners, customerGroups] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    loadGroupOptions(db),
  ]);
  return (
    <>
      <PageHead title="Toplu cari ekle" sub="Müşteri ve tedarikçileri açılış bakiyeleriyle birlikte Excel'den yükleyin">
        <Link className="btn" href="/musteriler/sorgula">Müşteriler</Link>
        <Link className="btn" href="/musteriler/toplu/ornek">Örnek dosya</Link>
      </PageHead>
      <Card>
        <p className="small muted">Örnek dosyadaki sütunlar ya da Wolvox&apos;un cari listesinden &quot;Excel&apos;e aktar&quot; ile alınan dosya yüklenir; sütunlar başlıklarından tanınır, tanınmayanı dosyayı seçince açılan &quot;Sütun eşleştirme&quot;den seçersiniz. Vergi no, vergi dairesi, e-posta, cari türü ve açılış bakiyesi (bakiye ya da borç ve alacak toplamı) da okunur. Grup, Müşteri grupları ekranındaki adla yazılır; alt grup için &quot;Bayi › İstanbul&quot;. Telefonu ya da vergi no&apos;su kayıtlı cari yeniden açılmaz. Excel (.xlsx) ya da CSV.</p>
        <BulkImport groups={[{ id: "SELF", name: company }, ...partners]} customerGroups={customerGroups.map((g) => ({ id: g.id, path: g.path }))} />
      </Card>
    </>
  );
}
