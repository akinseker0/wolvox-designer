import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { PageHead, Card } from "@/components/ui";
import { BulkImport } from "./bulk";

export default async function TopluEkle() {
  await requirePerm("customers.edit");
  const [company, partners] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <>
      <PageHead title="Toplu müşteri ekle" sub="Telefonu kayıtlı olanlar atlanır">
        <Link className="btn" href="/musteriler/sorgula">Müşteriler</Link>
        <Link className="btn" href="/musteriler/toplu/ornek">Örnek dosya</Link>
      </PageHead>
      <Card>
        <p className="small muted">Beklenen sütunlar: Firma; Adı Soyadı; İletişim; İletişim 2.; Adres; İlçe; il; Açıklama. Excel'de "CSV (noktalı virgülle ayrılmış)" olarak kaydedin. Sonka .xlsx kabul ediyor; kopya şimdilik CSV okuyor.</p>
        <BulkImport groups={[{ id: "SELF", name: company }, ...partners]} />
      </Card>
    </>
  );
}
