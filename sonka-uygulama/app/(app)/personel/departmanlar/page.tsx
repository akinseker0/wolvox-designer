import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { hrTabs } from "@/lib/hr";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteDepartment, saveDepartment } from "@/app/actions/hr";

/** [MÜŞTERİ 13a.3] Departmanlar */
export default async function Departmanlar() {
  const u = await requirePerm("hr.manage");
  const list = await db.department.findMany({ include: { _count: { select: { employees: true } } }, orderBy: [{ sort: "asc" }, { name: "asc" }] });
  return (
    <>
      <PageHead title="Departmanlar" sub="Personel kartında departman seçilir; görev / unvan kartta serbest yazılır." />
      <SubTabs items={hrTabs(u)} active="/personel/departmanlar" />
      <Card>
        {list.length === 0 ? <Empty>Departman yok.</Empty> : (
          <Table head={["Sıra · ad · durum", "Personel", ""]}>
            {list.map((x) => (
              <tr key={x.id}>
                <td><form action={saveDepartment} className="inline"><input type="hidden" name="id" value={x.id} /><input name="sort" type="number" min="0" max="999" defaultValue={x.sort} style={{ width: 70 }} aria-label="Sıra" /><input name="name" required maxLength={60} defaultValue={x.name} aria-label="Ad" /><label className="chk"><input type="checkbox" name="active" defaultChecked={x.active} /> Etkin</label><Submit className="sm">Kaydet</Submit></form></td>
                <td>{x._count.employees}</td>
                <td>{x._count.employees ? null : <form action={deleteDepartment}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm={`"${x.name}" silinsin mi?`}>Sil</Submit></form>}</td>
              </tr>
            ))}
          </Table>
        )}
        <form action={saveDepartment} className="inline" style={{ marginTop: 10 }}>
          <input name="name" required maxLength={60} placeholder="Örn. Servis, Satış, Muhasebe" aria-label="Departman adı" />
          <input name="sort" type="number" min="0" max="999" defaultValue={100} style={{ width: 70 }} aria-label="Sıra" />
          <Submit className="primary">Departman ekle</Submit>
        </form>
      </Card>
    </>
  );
}
