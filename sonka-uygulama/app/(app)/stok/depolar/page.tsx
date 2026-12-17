import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty } from "@/lib/format";
import { WH_TYPE } from "@/lib/stockView";
import { WH_PURPOSE } from "@/lib/stockExtra";
import { PageHead, Card, Table, SubTabs, STOCK_TABS } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteWarehouse, saveWarehouse } from "@/app/actions/stock";
import { FEATURES } from "@/lib/features";

export default async function Depolar() {
  await requirePerm("stock.manage");
  const [whs, sums, vehicles] = await Promise.all([
    db.warehouse.findMany({ where: { isActive: true, ...(FEATURES.partner ? {} : { type: { not: "PARTNER" as const } }) }, orderBy: [{ type: "asc" }, { name: "asc" }], include: { vanOwner: { select: { name: true } }, partner: { select: { name: true } }, project: { select: { id: true, name: true } } } }),
    db.stockLevel.groupBy({ by: ["warehouseId", "owner"], where: { NOT: { quantity: 0 } }, _sum: { quantity: true }, _count: true }),
    // [ÜST ÜSTE BİNME] Araç deposunun plakası Araçlar listesinden seçilir; aynı araç iki yerde farklı yazılmasın
    db.vehicle.findMany({ where: { isActive: true }, select: { plate: true, name: true }, orderBy: { plate: "asc" } }),
  ]);
  const s = (w: string, o?: "FIRMA" | "PARTNER") => sums.filter((x) => x.warehouseId === w && (!o || x.owner === o));
  return (
    <>
      <datalist id="arac-plakalar">{vehicles.map((v) => <option key={v.plate} value={v.plate}>{v.name ?? ""}</option>)}</datalist>
      <PageHead title="Depolar" sub={"Merkez ve şube depoları burada açılır ve adlandırılır. Amaç (hammadde, mamul, yedek parça, hurda) seçilirse o türdeki ürünün işlemlerinde bu depo seçili gelir. " + (FEATURES.partner ? "Teknisyen araç depoları ve partner depoları kullanıcı / partner açılınca otomatik oluşur." : "Teknisyen araç depoları kullanıcı açılınca otomatik oluşur.")} />
      <SubTabs items={STOCK_TABS} active="/stok/depolar" />
      <Card>
        <form action={saveWarehouse} className="inline" style={{ marginBottom: 10 }}>
          <input name="name" required placeholder="Yeni depo adı (Örn. Avrupa Yakası Depo)" style={{ minWidth: 280 }} />
          <select name="purpose" defaultValue="GENEL">{Object.entries(WH_PURPOSE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <Submit className="primary">Depo ekle</Submit>
        </form>
        <Table head={["Depo", "Tür", "Amaç", "Bağlı", "Çeşit ürün", ...(FEATURES.partner ? ["Firma malı", "Partner malı"] : ["Miktar"]), ""]}>
          {whs.map((w) => (
            <tr key={w.id}>
              <td><Link href={`/stok?depo=${w.id}`}>{w.name}</Link></td>
              <td>{WH_TYPE[w.type]}</td>
              <td>{WH_PURPOSE[w.purpose ?? "GENEL"]}{w.plate ? <div className="small muted">{w.plate}</div> : null}</td>
              <td>{w.project ? <Link href={`/projeler/${w.project.id}#proje-deposu`}>{w.project.name}</Link> : w.vanOwner?.name ?? w.partner?.name ?? "—"}</td>
              <td className="r">{s(w.id).reduce((a, x) => a + x._count, 0)}</td>
              <td className="r">{qty(s(w.id, "FIRMA").reduce((a, x) => a + n(x._sum.quantity), 0))}</td>
              {FEATURES.partner ? <td className="r">{qty(s(w.id, "PARTNER").reduce((a, x) => a + n(x._sum.quantity), 0))}</td> : null}
              <td className="actions">
                {w.type === "PROJE" ? null : <details><summary className="small">Düzenle</summary>
                  <form action={saveWarehouse} className="inline"><input type="hidden" name="id" value={w.id} /><input name="name" defaultValue={w.name} required />
                    <select name="purpose" defaultValue={w.purpose ?? "GENEL"}>{Object.entries(WH_PURPOSE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    {w.type === "ARAC" ? <input name="plate" list="arac-plakalar" placeholder="Araç plakası" maxLength={20} defaultValue={w.plate ?? ""} style={{ width: 110 }} /> : null}
                    <Submit className="sm">Kaydet</Submit></form>
                </details>}
                {w.type === "MERKEZ" || w.type === "SUBE" ? <form action={deleteWarehouse}><input type="hidden" name="id" value={w.id} /><Submit className="sm danger" confirm="Depo silinsin mi?">Sil</Submit></form> : null}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
