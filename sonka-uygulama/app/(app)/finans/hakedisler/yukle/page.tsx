import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead, Card } from "@/components/ui";
import { EarningImport } from "./form";

export default async function HakedisYukle() {
  await requirePerm("earnings.pay");
  return (
    <>
      <PageHead title="Personel hakedişlerini Excel'den yükle" sub="Dosyadaki her satır Bekliyor durumunda hakediş olarak eklenir. Ödeme sonra Hakedişler ekranından yapılır.">
        <Link className="btn" href="/finans/hakedisler">Hakedişlere dön</Link>
      </PageHead>
      <Card title="Dosya seçin">
        <EarningImport />
      </Card>
    </>
  );
}
