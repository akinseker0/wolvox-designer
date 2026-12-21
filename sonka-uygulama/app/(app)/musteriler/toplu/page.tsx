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
      <PageHead title="Toplu müşteri ekle" sub="Telefonu kayıtlı olanlar atlanır">
        <Link className="btn" href="/musteriler/sorgula">Müşteriler</Link>
        <Link className="btn" href="/musteriler/toplu/ornek">Örnek dosya</Link>
      </PageHead>
      <Card>
        <p className="small muted">Beklenen sütunlar: Firma; Adı Soyadı; İletişim; İletişim 2.; Adres; İlçe; il; Açıklama; Grup; Özel kod 1; Özel kod 2; Özel kod 3 (son dördü isteğe bağlı). Grup, Müşteri grupları ekranındaki adla yazılır; alt grup için &quot;Bayi › İstanbul&quot; ya da &quot;Bayi / İstanbul&quot;. Tanımlı olmayan grup boş kalır. Excel (.xlsx) ya da CSV dosyası yükleyebilirsiniz.</p>
        <BulkImport groups={[{ id: "SELF", name: company }, ...partners]} customerGroups={customerGroups.map((g) => ({ id: g.id, path: g.path }))} />
      </Card>
    </>
  );
}
