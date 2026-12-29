import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteUnit, saveUnit } from "@/app/actions/catalog";
import { KeepForm } from "@/components/keep-form";

const DEC: [number, string][] = [[0, "Tam sayı (1, 2, 3)"], [1, "1 basamak (1,5)"], [2, "2 basamak (3,25)"], [3, "3 basamak (0,125)"]];

export default async function Birimler() {
  const u = await requirePerm("catalog.manage");
  const units = await db.unit.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHead title="Birimler" sub="Ürünlerin ölçü birimi ve miktarın kaç ondalıkla yazılacağı. Ondalık seçilirse servis, satış ve stokta kesirli miktar yazılabilir." />
      <SubTabs items={await sideTabs("stock", "/urunler")} active="/urunler/birimler" />
      <Card title="Yeni birim">
        <KeepForm action={saveUnit} className="inline">
          <label className="f">Birim adı<input name="name" required placeholder="Ör. Kg, Metre, Rulo" /></label>
          <label className="f">Miktar<select name="decimals" defaultValue="0">{DEC.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <Submit className="primary">Ekle</Submit>
        </KeepForm>
      </Card>
      <Card>
        <Table sort head={["Birim adı", "Ondalık", "Ürün", "Aktif", ""]}>
          {units.map((x) => (
            <tr key={x.id}>
              <td colSpan={4}>
                <KeepForm action={saveUnit} className="inline">
                  <input type="hidden" name="id" value={x.id} />
                  <input name="name" defaultValue={x.name} required style={{ width: 140 }} />
                  <select name="decimals" defaultValue={String(x.decimals)} style={{ width: 190 }}>{DEC.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  <span className="small muted" style={{ minWidth: 64, textAlign: "right" }}>{x._count.products} ürün</span>
                  <label className="small"><input type="checkbox" name="isActive" defaultChecked={x.isActive} /> Aktif</label>
                  <Submit className="sm">Kaydet</Submit>
                </KeepForm>
              </td>
              <td>{x._count.products === 0 && can(u, "catalog.delete") ? <KeepForm action={deleteUnit}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm="Birim silinsin mi?">Sil</Submit></KeepForm> : null}</td>
            </tr>
          ))}
        </Table>
        <p className="small muted">Pasif birim yeni üründe seçilemez; kullanan ürünler etkilenmez. Birim adı değişirse kullanan ürünler de yeni adı alır.</p>
      </Card>
    </>
  );
}
