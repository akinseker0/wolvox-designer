import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { showPhone, isoDate } from "@/lib/format";
import { createRental } from "@/app/actions/rentals";
import { RentalItems, RentalTerms } from "../items";
import { KeepForm } from "@/components/keep-form";

export default async function YeniKiralama({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("rentals.manage");
  const sp = await searchParams;
  const [c, products] = await Promise.all([
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, include: { addresses: { where: { isPrimary: true }, take: 1 } } }) : null,
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const today = isoDate(new Date());
  return (
    <>
      <PageHead title="Yeni kiralama sözleşmesi" sub="Cihazı müşteriye aylık kira ile verin; taksitler otomatik oluşur."><Link className="btn" href="/kiralama">Sözleşmeler</Link></PageHead>
      <Card title="Müşteri">
        {c ? (
          <div className="row-between">
            <span><b><Link href={`/musteriler/${c.id}`}>{c.name}</Link></b> <span className="small muted">{[c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone), c.addresses[0]?.district ?? ""].filter(Boolean).join(" · ")}</span></span>
            <Link className="btn sm" href="/kiralama/yeni">Değiştir</Link>
          </div>
        ) : <CustomerPick path="/kiralama/yeni" q={sp.mq} />}
      </Card>
      {c ? (
        <KeepForm action={createRental}>
          <input type="hidden" name="customerId" value={c.id} />
          <Card title="Kiralanan ürünler"><div className="form-grid"><RentalItems products={products} /></div></Card>
          <Card title="Ödeme planı">
            <div className="form-grid">
              <RentalTerms today={today} day={Number(today.slice(8, 10))} />
              <label className="f wide">Not<textarea name="notes" rows={2} /></label>
              <div className="wide"><Submit>Sözleşmeyi oluştur</Submit></div>
            </div>
          </Card>
        </KeepForm>
      ) : <p className="muted small">Önce müşteriyi seçin.</p>}
    </>
  );
}
