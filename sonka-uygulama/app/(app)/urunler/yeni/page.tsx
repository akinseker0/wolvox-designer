import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { PageHead, Card } from "@/components/ui";
import { ProductForm } from "../product-form";

export default async function YeniUrun() {
  await requirePerm("catalog.manage");
  const rate = await db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHead title="Yeni stok kartı"><Link className="btn" href="/urunler">Ürün listesine dön</Link></PageHead>
      <Card><ProductForm rate={rate ? n(rate.usdTry) : null} /></Card>
    </>
  );
}
