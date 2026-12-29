import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty } from "@/lib/format";
import { WH_TYPE } from "@/lib/stockView";
import { WH_PURPOSE } from "@/lib/stockExtra";
import { PageHead, Card, Table, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteWarehouse, saveWarehouse } from "@/app/actions/stock";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

export default async function Depolar() {
  await requirePerm("stock.manage");
  const [whs, sums] = await Promise.all([
    db.warehouse.findMany({ where: { isActive: true, ...(FEATURES.partner ? {} : { type: { not: "PARTNER" as const } }) }, orderBy: [{ type: "asc" }, { name: "asc" }], include: { vanOwner: { select: { name: true } }, partner: { select: { name: true } }, project: { select: { id: true, name: true } } } }),
    db.stockLevel.groupBy({ by: ["warehouseId", "owner"], where: { NOT: { quantity: 0 } }, _sum: { quantity: true }, _count: true }),
  ]);
  const s = (w: string, o?: "FIRMA" | "PARTNER") => sums.filter((x) => x.warehouseId === w && (!o || x.owner === o));
  return (
    <>
      <PageHead title="Depolar" sub={"Depolar burada açılır ve adlandırılır; kişiye ait depo yoktur. Amaç (hammadde, mamul, yedek parça, hurda) seçilirse o türdeki ürünün işlemlerinde bu depo seçili gelir. Serviste kullanılan malzeme personelin şubesinin deposundan, yoksa merkez depodan düşer. Proje depoları proje açılınca oluşur." + (FEATURES.partner ? " Partner depoları partner açılınca otomatik oluşur." : "")} />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/depolar" />
      <Card>
        <KeepForm action={saveWarehouse} className="inline" style={{ marginBottom: 10 }}>
          <input name="name" required placeholder="Yeni depo adı (Örn. Avrupa Yakası Depo)" style={{ minWidth: 280 }} />
          <select name="purpose" defaultValue="GENEL">{Object.entries(WH_PURPOSE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <Submit className="primary">Depo ekle</Submit>
        </KeepForm>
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
              <td><div className="actions">
                {w.type === "PROJE" ? null : <details><summary className="small">Düzenle</summary>
                  <KeepForm action={saveWarehouse} className="inline"><input type="hidden" name="id" value={w.id} /><input name="name" defaultValue={w.name} required />
                    <select name="purpose" defaultValue={w.purpose ?? "GENEL"}>{Object.entries(WH_PURPOSE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <Submit className="sm">Kaydet</Submit></KeepForm>
                </details>}
                {w.type === "MERKEZ" || w.type === "SUBE" ? <KeepForm action={deleteWarehouse}><input type="hidden" name="id" value={w.id} /><Submit className="sm danger" confirm="Depo silinsin mi?">Sil</Submit></KeepForm> : null}
              </div></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
