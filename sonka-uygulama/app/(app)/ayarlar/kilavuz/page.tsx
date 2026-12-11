import { requireUser } from "@/lib/auth";
import { PageHead, Card, Stub } from "@/components/ui";

export default async function Kilavuz() {
  await requireUser();
  return (
    <>
      <PageHead title="Kılavuz" sub="Kullanım kılavuzu ve Sisteme sor" />
      <Card><Stub>Sonka'da her bölümün kullanım kılavuzu ve yapay zeka ile "Sisteme sor" kutusu burada. Kopyada kılavuz metinleri ve soru kutusu henüz yok.</Stub></Card>
    </>
  );
}
