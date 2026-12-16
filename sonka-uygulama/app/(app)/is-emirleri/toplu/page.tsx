import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { technicians, sellers } from "@/lib/wo";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { PageHead, Card } from "@/components/ui";
import { BulkWo } from "./bulk";

export default async function TopluIsEmri() {
  const u = await requirePerm("workorders.create");
  const [techs, users, services, companyName] = await Promise.all([technicians(), sellers(), db.service.findMany({ where: { active: true }, select: { name: true } }), getSetting<string>("companyName", "Firma")]);
  return (
    <>
      <PageHead title="Toplu iş emri ekle" sub="Müşteri telefondan tanınır, yoksa açılır.">
        <Link className="btn" href="/is-emirleri/tum">İş emirleri</Link>
        <Link className="btn" href="/is-emirleri/toplu/ornek">Örnek dosya</Link>
      </PageHead>
      <Card>
        <p className="small muted">Sütunlar: Adı Soyadı; Telefon; il; İlçe; Adres; Hizmet; Planlanan tarih (gg.aa.yyyy); Açıklama{FEATURES.partner ? "; Firma (partner adı, boşsa kendi müşterimiz)" : ""}. Hizmet adı tanımlı hizmetlerden biri olmalı: {services.map((s) => s.name).join(", ")}. Excel (.xlsx) ya da CSV dosyası yükleyebilirsiniz.</p>
        <BulkWo techs={techs} users={users} meId={users.some((x) => x.id === u.id) ? u.id : "NONE"} companyName={companyName} />
      </Card>
    </>
  );
}
