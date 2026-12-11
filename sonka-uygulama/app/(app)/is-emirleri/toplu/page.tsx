import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { technicians, sellers } from "@/lib/wo";
import { PageHead, Card } from "@/components/ui";
import { BulkWo } from "./bulk";

export default async function TopluIsEmri() {
  const u = await requirePerm("workorders.create");
  const [techs, users, services] = await Promise.all([technicians(), sellers(), db.service.findMany({ where: { active: true }, select: { name: true } })]);
  return (
    <>
      <PageHead title="Toplu iş emri ekle" sub="Müşteri telefondan tanınır, yoksa açılır.">
        <Link className="btn" href="/is-emirleri/tum">İş emirleri</Link>
        <Link className="btn" href="/is-emirleri/toplu/ornek">Örnek dosya</Link>
      </PageHead>
      <Card>
        <p className="small muted">Sütunlar: Adı Soyadı; Telefon; il; İlçe; Adres; Hizmet; Planlanan tarih (gg.aa.yyyy); Açıklama. Hizmet adı tanımlı hizmetlerden biri olmalı: {services.map((s) => s.name).join(", ")}. Sonka .xlsx ve "firma eşleştirme" adımı kullanıyor; kopya CSV okuyor ve firma eşleştirmesi yapmıyor.</p>
        <BulkWo techs={techs} users={users} meId={u.id} />
      </Card>
    </>
  );
}
