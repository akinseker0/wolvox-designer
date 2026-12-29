import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { groupNodes, groupOptions, GROUP_LEVEL, MAX_NAME } from "@/lib/customerGroups";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteCustomerGroup, saveCustomerGroup } from "@/app/actions/customerGroups";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Cari Grup Tanımları: grup › ara grup › alt grup (GRUP / GRUP_ARA / GRUP_ALT, MODUL='CARI'). */
export default async function MusteriGruplari() {
  await requirePerm("customers.groups");
  const nodes = await groupNodes(db);
  const opts = groupOptions(nodes);
  const byId = new Map(nodes.map((g) => [g.id, g]));
  // Müşteri sayısı: kendi kademesinde (alt gruplardakiler üst grupta da sayılır)
  const count = new Map<string, number>();
  const live = { deletedAt: null };
  const [c1, c2, c3, none] = await Promise.all([
    db.customer.groupBy({ by: ["groupId"], where: { ...live, groupId: { not: null } }, _count: { _all: true } }),
    db.customer.groupBy({ by: ["midGroupId"], where: { ...live, midGroupId: { not: null } }, _count: { _all: true } }),
    db.customer.groupBy({ by: ["subGroupId"], where: { ...live, subGroupId: { not: null } }, _count: { _all: true } }),
    db.customer.count({ where: { ...live, groupId: null, midGroupId: null, subGroupId: null } }),
  ]);
  for (const r of c1) count.set(r.groupId!, r._count._all);
  for (const r of c2) count.set(r.midGroupId!, r._count._all);
  for (const r of c3) count.set(r.subGroupId!, r._count._all);
  const parents = opts.filter((o) => o.level < 3);
  return (
    <>
      <PageHead title="Müşteri grupları" sub="Müşterileri ev, işyeri, bayi, kurum ya da bölge gibi gruplara ayırın. Üç kademe kullanılabilir: grup › ara grup › alt grup. Müşteri kartında grup seçilir; listede, toplu SMS'te ve satış raporlarında bu gruplarla süzülür.">
        <Link className="btn" href="/musteriler/sorgula">Müşteriler</Link>
        <Link className="btn" href="/musteriler/sorgula?mgrup=-">Grupsuz müşteriler ({none})</Link>
      </PageHead>
      <Card title="Yeni grup">
        <KeepForm action={saveCustomerGroup} className="inline">
          <label className="f">Ad<input name="name" required maxLength={MAX_NAME} placeholder="ör. Bayi" /></label>
          <label className="f">Nereye<select name="parentId" defaultValue=""><option value="">Ana grup</option>{parents.map((p) => <option key={p.id} value={p.id}>{p.path} altına {p.level === 1 ? "ara grup" : "alt grup"}</option>)}</select></label>
          <label className="f">Açıklama<input name="note" maxLength={100} /></label>
          <label className="f">Sıra<input name="sortNo" type="number" min="0" max="9999" defaultValue="0" style={{ width: 80 }} /></label>
          <Submit className="primary">Ekle</Submit>
        </KeepForm>
      </Card>
      <Card title="Tanımlı gruplar">
        {opts.length === 0 ? <Empty>Henüz grup yok. Örneğin &quot;Ev&quot;, &quot;İşyeri&quot;, &quot;Bayi&quot; ekleyerek başlayın.</Empty> : (
          <Table head={["Grup", "Kademe", "Açıklama / sıra", <span key="m" className="r">Müşteri</span>, ""]} foot={<tr><td colSpan={5} className="small muted">{opts.length} grup · grupsuz müşteri {none}</td></tr>}>
            {opts.map((o) => {
              const g = byId.get(o.id)!;
              const n = count.get(o.id) ?? 0;
              const hasKids = nodes.some((x) => x.parentId === o.id);
              return (
                <tr key={o.id}>
                  <td>
                    <KeepForm action={saveCustomerGroup} className="inline" id={`g-${o.id}`}>
                      <input type="hidden" name="id" value={o.id} />
                      <span style={{ paddingLeft: (o.level - 1) * 18 }} className="small muted">{o.level > 1 ? "↳ " : ""}</span>
                      <input name="name" defaultValue={g.name} required maxLength={MAX_NAME} aria-label="Grup adı" />
                    </KeepForm>
                    {o.level > 1 ? <div className="small muted" style={{ paddingLeft: (o.level - 1) * 18 }}>{o.path}</div> : null}
                  </td>
                  <td>{GROUP_LEVEL[o.level]}</td>
                  <td><div className="actions">
                    <input form={`g-${o.id}`} name="note" defaultValue={g.note ?? ""} maxLength={100} aria-label="Açıklama" />
                    <input form={`g-${o.id}`} name="sortNo" type="number" min="0" max="9999" defaultValue={g.sortNo} style={{ width: 70 }} aria-label="Sıra" />
                  </div></td>
                  <td className="r">{n ? <Link href={`/musteriler/sorgula?mgrup=${o.id}`}>{n}</Link> : 0}</td>
                  <td className="nowrap">
                    <button className="btn sm" form={`g-${o.id}`} type="submit">Kaydet</button>{" "}
                    {!hasKids && !n ? <KeepForm action={deleteCustomerGroup} style={{ display: "inline" }}><input type="hidden" name="id" value={o.id} /><Submit className="sm danger" confirm={`"${o.path}" silinsin mi?`}>Sil</Submit></KeepForm> : <span className="small muted">{hasKids ? "Altında grup var" : "Kullanılıyor"}</span>}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
        <p className="small muted">Grubun adı değişince o gruptaki bütün müşteri kartlarında da değişir. Kullanılan ya da altında grup olan grup silinmez; müşterileri başka gruba almak için müşteri listesini gruba göre süzüp &quot;Süzülenlere grup / özel kod ver&quot; kullanılır.</p>
      </Card>
    </>
  );
}
