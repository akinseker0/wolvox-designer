import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { stockRefs, WH_TYPE } from "@/lib/stockView";
import { PageHead, Card, SubTabs, STOCK_TABS } from "@/components/ui";
import { BulkImport, BulkTable } from "./bulk";

export default async function Toplu() {
  await requirePerm("stock.manage");
  const refs = await stockRefs();
  const products = await db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 });
  const whs = refs.warehouses.map((w) => ({ id: w.id, name: `${w.name} (${WH_TYPE[w.type]})` }));
  const keys = await db.product.findMany({ where: { deletedAt: null }, select: { name: true, code: true, barcode: true } });
  const owners = [{ id: "FIRMA", name: "Kendi stoğumuz" }, ...refs.partners.map((p) => ({ id: `partner:${p.id}`, name: `${p.name} malı` }))];
  const mainId = refs.warehouses.find((w) => w.type === "MERKEZ")?.id;
  return (
    <>
      <PageHead title="Toplu stok girişi" />
      <SubTabs items={STOCK_TABS} active="/stok/toplu" />
      <Card title="Tablo ile toplu giriş">
        <BulkTable products={products.map((p) => ({ id: p.id, name: `${p.code ? p.code + " · " : ""}${p.name}` }))} warehouses={whs} owners={owners} mainId={mainId} />
      </Card>
      <Card title="Excel ile yükle">
        <BulkImport keys={keys.map((k) => ({ n: k.name, c: k.code, b: k.barcode }))} warehouses={whs} owners={owners} mainId={mainId} />
      </Card>
    </>
  );
}
