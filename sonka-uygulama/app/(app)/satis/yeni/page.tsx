import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { n, showPhone } from "@/lib/format";
import { completeSale } from "@/app/actions/sales";
import { saleWarehouse, isDeviceCategory } from "@/lib/sale";
import { SalePos, type PosItem } from "../pos";

export default async function YeniSatis({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("sales.pos");
  const sp = await searchParams;
  const wh = await saleWarehouse(me.id);
  const [products, services, levels, poses, banks, c] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, code: true, barcode: true, salePrice: true, vatRate: true, pricesIncludeVat: true, trackMode: true, warranty: true, warrantyMonths: true, category: { select: { name: true } } }, orderBy: { name: "asc" } }),
    db.service.findMany({ where: { active: true }, select: { id: true, name: true, defaultPrice: true }, orderBy: { name: "asc" } }),
    wh ? db.stockLevel.groupBy({ by: ["productId"], _sum: { quantity: true }, where: { warehouseId: wh.id } }) : Promise.resolve([]),
    db.posDevice.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, currency: "TRY" }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null } }) : null,
  ]);
  const stock = new Map(levels.map((l) => [l.productId, n(l._sum.quantity)]));
  const items: PosItem[] = [
    ...products.map((p) => {
      const price = n(p.salePrice ?? 0);
      return { id: p.id, kind: "P" as const, name: p.name, code: p.code, barcode: p.barcode, price: Math.round((p.pricesIncludeVat ? price : price * (1 + p.vatRate / 100)) * 100) / 100, isDevice: isDeviceCategory(p.category?.name) || (p.warranty && !!p.warrantyMonths), stock: stock.get(p.id) ?? 0, track: p.trackMode };
    }),
    ...services.map((s) => ({ id: s.id, kind: "S" as const, name: s.name, code: null, barcode: null, price: n(s.defaultPrice ?? 0), isDevice: false, stock: null })),
  ];
  return (
    <>
      <PageHead title="Mağaza satışı" sub={wh ? <>Stok şu depodan düşer: <b>{wh.name}</b></> : "Satış deposu tanımlı değil; ürün satışı için Stok > Depolar'dan merkez depo ekleyin."}>
        <Link className="btn" href="/satis">Satışlar</Link>
      </PageHead>
      <div className="card">
        <div className="row-between">
          <div>
            {c ? <span>Müşteri: <b><Link href={`/musteriler/${c.id}`}>{c.name}</Link></b> <span className="small muted">{[c.customerNo ? `No ${c.customerNo}` : "", showPhone(c.phone)].filter(Boolean).join(" · ")}</span></span> : <span>Müşteri: <b>Perakende müşteri</b> <span className="small muted">(borç bırakılamaz)</span></span>}
          </div>
          <div className="actions">
            {c ? <Link className="btn sm" href="/satis/yeni">Perakende müşteri</Link> : null}
            <Link className="btn sm" href="/musteriler/yeni?back=sale">Yeni müşteri</Link>
          </div>
        </div>
        <div style={{ marginTop: 8 }}><CustomerPick path="/satis/yeni" q={sp.mq} /></div>
      </div>
      <SalePos action={completeSale} items={items} poses={poses} banks={banks} customer={c ? { id: c.id, name: c.name } : null} />
    </>
  );
}
