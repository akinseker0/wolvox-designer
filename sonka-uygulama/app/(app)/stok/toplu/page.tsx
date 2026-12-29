import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { stockRefs, WH_TYPE } from "@/lib/stockView";
import { PageHead, Card, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { BulkImport, BulkTable } from "./bulk";

export default async function Toplu() {
  await requirePerm("stock.manage");
  const refs = await stockRefs();
  const products = await db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 });
  const whs = refs.warehouses.map((w) => ({ id: w.id, name: `${w.name} (${WH_TYPE[w.type]})` }));
  const keys = await db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, code: true, barcode: true } });
  // [MÜŞTERİ 2026-12-28] daha önce Excel'le açılış stoğu girilmiş ürünler (aynı dosya ikinci kez yüklenirse uyarı için)
  const opened = new Set((await db.stockMovement.findMany({ where: { kind: "IN", manual: true, refType: null, date: { not: null } }, select: { productId: true }, distinct: ["productId"] })).map((m) => m.productId));
  const owners = [{ id: "FIRMA", name: "Kendi stoğumuz" }, ...refs.partners.map((p) => ({ id: `partner:${p.id}`, name: `${p.name} malı` }))];
  const mainId = refs.warehouses.find((w) => w.type === "MERKEZ")?.id;
  return (
    <>
      <PageHead title="Toplu stok girişi" />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/toplu" />
      <Card title="Tablo ile toplu giriş">
        <BulkTable products={products.map((p) => ({ id: p.id, name: `${p.code ? p.code + " · " : ""}${p.name}` }))} warehouses={whs} owners={owners} mainId={mainId} />
      </Card>
      <Card title="Excel ile yükle">
        <BulkImport keys={keys.map((k) => ({ n: k.name, c: k.code, b: k.barcode, ...(opened.has(k.id) ? { o: true } : {}) }))} warehouses={whs} owners={owners} mainId={mainId} />
      </Card>
    </>
  );
}
