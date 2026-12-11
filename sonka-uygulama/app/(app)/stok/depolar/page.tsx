import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty } from "@/lib/format";
import { WH_TYPE } from "@/lib/stockView";
import { PageHead, Card, Table, SubTabs, STOCK_TABS } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteWarehouse, saveWarehouse } from "@/app/actions/stock";

export default async function Depolar() {
  await requirePerm("stock.manage");
  const [whs, sums] = await Promise.all([
    db.warehouse.findMany({ where: { isActive: true }, orderBy: [{ type: "asc" }, { name: "asc" }], include: { vanOwner: { select: { name: true } }, partner: { select: { name: true } } } }),
    db.stockLevel.groupBy({ by: ["warehouseId", "owner"], where: { NOT: { quantity: 0 } }, _sum: { quantity: true }, _count: true }),
  ]);
  const s = (w: string, o?: "FIRMA" | "PARTNER") => sums.filter((x) => x.warehouseId === w && (!o || x.owner === o));
  return (
    <>
      <PageHead title="Depolar" sub="Merkez ve şube depoları burada açılır ve adlandırılır. Teknisyen araç depoları ve partner depoları kullanıcı / partner açılınca otomatik oluşur." />
      <SubTabs items={STOCK_TABS} active="/stok/depolar" />
      <Card>
        <form action={saveWarehouse} className="inline" style={{ marginBottom: 10 }}>
          <input name="name" required placeholder="Yeni depo adı (Örn. Avrupa Yakası Depo)" style={{ minWidth: 280 }} />
          <Submit className="primary">Depo ekle</Submit>
        </form>
        <Table head={["Depo", "Tür", "Bağlı", "Çeşit ürün", "Firma malı", "Partner malı", ""]}>
          {whs.map((w) => (
            <tr key={w.id}>
              <td><Link href={`/stok?depo=${w.id}`}>{w.name}</Link></td>
              <td>{WH_TYPE[w.type]}</td>
              <td>{w.vanOwner?.name ?? w.partner?.name ?? "—"}</td>
              <td className="r">{s(w.id).reduce((a, x) => a + x._count, 0)}</td>
              <td className="r">{qty(s(w.id, "FIRMA").reduce((a, x) => a + n(x._sum.quantity), 0))}</td>
              <td className="r">{qty(s(w.id, "PARTNER").reduce((a, x) => a + n(x._sum.quantity), 0))}</td>
              <td className="actions">
                <details><summary className="small">Adını değiştir</summary>
                  <form action={saveWarehouse} className="inline"><input type="hidden" name="id" value={w.id} /><input name="name" defaultValue={w.name} required /><Submit className="sm">Kaydet</Submit></form>
                </details>
                {w.type === "MERKEZ" || w.type === "SUBE" ? <form action={deleteWarehouse}><input type="hidden" name="id" value={w.id} /><Submit className="sm danger" confirm="Depo silinsin mi?">Sil</Submit></form> : null}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
