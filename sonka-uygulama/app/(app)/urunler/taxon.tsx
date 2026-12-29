import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteTaxon, saveTaxon } from "@/app/actions/catalog";
import { KeepForm } from "@/components/keep-form";

/** Kategoriler ve Markalar aynı kalıp: ad + ürün sayısı + Düzenle / Sil */
export async function TaxonPage({ kind }: { kind: "category" | "brand" }) {
  const u = await requirePerm("catalog.manage");
  const label = kind === "category" ? "Kategori" : "Marka";
  const rows = kind === "category"
    ? await db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { deletedAt: null } } } } } })
    : await db.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { deletedAt: null } } } } } });
  const mains = kind === "category" ? (rows as { id: string; name: string; parentId?: string | null }[]).filter((r) => !r.parentId) : [];
  const nameOf = (id?: string | null) => mains.find((m) => m.id === id)?.name;
  const ParentSel = ({ id, value }: { id?: string; value?: string | null }) => kind === "category" ? (
    <select name="parentId" defaultValue={value ?? ""} title="Üst grup"><option value="">Ana grup</option>{mains.filter((m) => m.id !== id).map((m) => <option key={m.id} value={m.id}>↳ {m.name} altında</option>)}</select>
  ) : null;
  const href = kind === "category" ? "/urunler/kategoriler" : "/urunler/markalar";
  return (
    <>
      <PageHead title={kind === "category" ? "Kategoriler" : "Markalar"} sub={`Ürün ${kind === "category" ? "kategorilerini" : "markalarını"} görüntüleyin ve yönetin`} />
      <SubTabs items={await sideTabs("stock", "/urunler")} active={href} />
      <Card title={`Yeni ${label.toLowerCase()}`}>
        <KeepForm action={saveTaxon} className="inline"><input type="hidden" name="kind" value={kind} /><label className="f">{label} adı<input name="name" required /></label><ParentSel /><Submit className="primary">{kind === "category" ? "Kategoriyi kaydet" : "Markayı kaydet"}</Submit></KeepForm>
      </Card>
      <Card>
        {rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <Table sort head={[label, "Ürün", "İşlemler"]} foot={<tr><td colSpan={3} className="small muted">{rows.length} kayıt</td></tr>}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><KeepForm action={saveTaxon} className="inline"><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} /><input name="name" defaultValue={r.name} required /><ParentSel id={r.id} value={(r as { parentId?: string | null }).parentId} /><Submit className="sm">Kaydet</Submit></KeepForm>{nameOf((r as { parentId?: string | null }).parentId) ? <div className="small muted">{nameOf((r as { parentId?: string | null }).parentId)} alt grubu</div> : null}</td>
                <td className="r">{r._count.products}</td>
                <td>{can(u, "catalog.delete") ? <KeepForm action={deleteTaxon}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm={`${label} silinsin mi?`}>Sil</Submit></KeepForm> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
