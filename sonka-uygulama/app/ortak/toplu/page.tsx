import { db } from "@/lib/db";
import { requirePartner } from "@/lib/partnerPortal";
import { PageHead, Card } from "@/components/ui";
import { PartnerBulk } from "./form";

export default async function OrtakToplu() {
  await requirePartner();
  const services = await db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { name: true } });
  return (
    <>
      <PageHead title="Toplu ekle (Excel)" sub="Birden çok işi tek dosyayla ekleyin. İşler merkeze düşer, teknisyeni firma atar." />
      <Card title="Dosya seçin"><PartnerBulk services={services.map((s) => s.name)} /></Card>
    </>
  );
}
