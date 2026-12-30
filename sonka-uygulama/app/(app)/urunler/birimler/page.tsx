import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteUnit, saveUnit } from "@/app/actions/catalog";
import { KeepForm } from "@/components/keep-form";
import { UNIT_CODES, UNIT_NAME, unitCodeFixed, unitCodeOf } from "@/lib/einvoice/unitCodes";
import { NewUnitFields } from "./new-unit-fields";

/** e-Fatura karşılığı: addan geliyorsa düz yazı, değilse liste (listede olmayan kayıtlı kod da seçenek olarak kalır). */
const CodeCell = ({ u, form }: { u: { name: string; code: string | null }; form: string }) => {
  const c = unitCodeOf(u);
  if (unitCodeFixed(u)) return <span>{UNIT_NAME[c] ?? c} ({c})</span>;
  return (
    <select form={form} name="code" defaultValue={c} style={{ width: "100%" }} aria-label="e-Fatura karşılığı">
      {UNIT_CODES.map(([k, v]) => <option key={k} value={k}>{v} ({k})</option>)}
      {!UNIT_NAME[c] ? <option value={c}>{c}</option> : null}
    </select>
  );
};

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
          <NewUnitFields dec={DEC} />
          <Submit className="primary">Ekle</Submit>
        </KeepForm>
      </Card>
      <Card>
        {/* [2026-12-30] Her alan kendi sütununda (form="..." ile satırın formuna bağlı): başlıklar ve hücreler aynı hizada */}
        <Table sort head={["Birim adı", "Ondalık", "e-Fatura karşılığı", "Ürün", "Aktif", "İşlemler"]}>
          {units.map((x) => {
            const f = `birim-${x.id}`;
            return (
              <tr key={x.id}>
                <td><input form={f} name="name" defaultValue={x.name} required aria-label="Birim adı" style={{ width: "100%" }} /></td>
                <td><select form={f} name="decimals" defaultValue={String(x.decimals)} aria-label="Ondalık" style={{ width: "100%" }}>{DEC.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                <td><CodeCell u={x} form={f} /></td>
                <td>{x._count.products}</td>
                <td><input form={f} type="checkbox" name="isActive" defaultChecked={x.isActive} aria-label="Aktif" /></td>
                <td>
                  <div className="actions">
                    <KeepForm id={f} action={saveUnit}><input type="hidden" name="id" value={x.id} /><Submit className="sm">Kaydet</Submit></KeepForm>
                    {x._count.products === 0 && can(u, "catalog.delete") ? <KeepForm action={deleteUnit}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm="Birim silinsin mi?">Sil</Submit></KeepForm> : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
        <p className="small muted">Pasif birim yeni üründe seçilemez; kullanan ürünler etkilenmez. Birim adı değişirse kullanan ürünler de yeni adı alır. e-Fatura karşılığı, faturada ve irsaliyede GİB'e giden birim kodudur; birim adından kendiliğinden gelir. Ad tanınmazsa listeden seçilir.</p>
      </Card>
    </>
  );
}
