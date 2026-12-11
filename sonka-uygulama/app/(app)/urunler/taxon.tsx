import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, SubTabs, CATALOG_TABS } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteTaxon, saveTaxon } from "@/app/actions/catalog";

/** Kategoriler ve Markalar aynı kalıp: ad + ürün sayısı + Düzenle / Sil */
export async function TaxonPage({ kind }: { kind: "category" | "brand" }) {
  const u = await requirePerm("catalog.manage");
  const label = kind === "category" ? "Kategori" : "Marka";
  const rows = kind === "category"
    ? await db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { deletedAt: null } } } } } })
    : await db.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: { where: { deletedAt: null } } } } } });
  const href = kind === "category" ? "/urunler/kategoriler" : "/urunler/markalar";
  return (
    <>
      <PageHead title={kind === "category" ? "Kategoriler" : "Markalar"} sub={`Ürün ${kind === "category" ? "kategorilerini" : "markalarını"} görüntüleyin ve yönetin`} />
      <SubTabs items={CATALOG_TABS} active={href} />
      <Card title={`Yeni ${label.toLowerCase()}`}>
        <form action={saveTaxon} className="inline"><input type="hidden" name="kind" value={kind} /><label className="f">{label} adı<input name="name" required /></label><Submit className="primary">{kind === "category" ? "Kategoriyi kaydet" : "Markayı kaydet"}</Submit></form>
      </Card>
      <Card>
        {rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <Table sort head={[label, "Ürün", "İşlemler"]} foot={<tr><td colSpan={3} className="small muted">{rows.length} kayıt</td></tr>}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><form action={saveTaxon} className="inline"><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} /><input name="name" defaultValue={r.name} required /><Submit className="sm">Düzenle</Submit></form></td>
                <td className="r">{r._count.products}</td>
                <td>{can(u, "catalog.delete") ? <form action={deleteTaxon}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm={`${label} silinsin mi?`}>Sil</Submit></form> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
