import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, qty } from "@/lib/format";
import { MOVE_KIND, stockRefs } from "@/lib/stockView";
import { movementWhere, type MoveFilter } from "@/lib/stockQuery";
import { PageHead, Card, Table, Empty, SubTabs, stockTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteMovement } from "@/app/actions/stock";
import { StockOps } from "../stock-ops";

export default async function Hareketler({ searchParams }: { searchParams: Promise<MoveFilter> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const refs = await stockRefs();
  const manage = can(u, "stock.manage");
  const rows = await db.stockMovement.findMany({ where: movementWhere(sp), orderBy: { createdAt: "desc" }, take: 500, include: { product: true, warehouse: true, user: { select: { name: true } } } });
  // İş emri kaynaklı hareketlerde iş no linki
  const itemIds = rows.filter((m) => m.refType === "WorkOrderItem" && m.refId).map((m) => m.refId!);
  const items = itemIds.length ? await db.workOrderItem.findMany({ where: { id: { in: itemIds } }, select: { id: true, workOrder: { select: { id: true, orderNo: true } } } }) : [];
  const woOf = new Map(items.map((i) => [i.id, i.workOrder]));
  const exportQs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Stok hareketleri" sub="Giriş, çıkış ve transferlerin tamamı. Elle yapılmış hareket silinebilir; iş emrine bağlı hareket iş emrinden düzeltilir.">
        {can(u, "stock.export") ? <a className="btn" href={`/stok/hareketler/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={stockTabs(can(u, "stock.manage"))} active="/stok/hareketler" />
      {manage ? <Card title="Tek ürün stok girişi / transfer"><StockOps refs={refs} /></Card> : null}
      <Card>
        <form className="inline" action="/stok/hareketler" style={{ marginBottom: 8 }}>
          <input name="q" defaultValue={sp.q} placeholder="Ürün, kod, açıklama..." />
          <select name="depo" defaultValue={sp.depo ?? ""}><option value="">Tüm depolar</option>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
          <select name="islem" defaultValue={sp.islem ?? ""}><option value="">Tüm işlemler</option>{Object.entries(MOVE_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <button>Göster</button>
        </form>
        {rows.length === 0 ? <Empty>Hareket yok.</Empty> : (
          <Table head={["Tarih", "İşlem", "Ürün", "Miktar", "Depo", "Sahibi", "Açıklama", "Yapan", ""]} foot={<tr><td colSpan={9} className="small muted">{rows.length} hareket</td></tr>}>
            {rows.map((m) => {
              const wo = m.refId ? woOf.get(m.refId) : undefined;
              return (
                <tr key={m.id}>
                  <td>{dt(m.createdAt)}</td><td>{MOVE_KIND[m.kind]}</td>
                  <td><Link href={`/urunler?id=${m.productId}`}>{m.product.name}</Link></td>
                  <td className="r">{qty(m.quantity)}</td><td>{m.warehouse.name}</td><td>{refs.ownerName(m.owner, m.ownerPartnerId)}</td>
                  <td className="small">{wo ? <Link href={`/is-emirleri/${wo.id}`}>#{wo.orderNo}</Link> : null} {m.note}</td>
                  <td>{m.user?.name ?? "—"}</td>
                  <td>{manage && m.manual && m.kind !== "LOAN" ? <form action={deleteMovement}><input type="hidden" name="id" value={m.id} /><Submit className="sm danger" confirm="Hareket silinsin mi? Miktar geri alınır.">Sil</Submit></form> : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
