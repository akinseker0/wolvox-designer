import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d } from "@/lib/format";
import { staffWhere } from "@/lib/wo";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteLeadList, redistributeList } from "@/app/actions/leads";
import { KeepForm } from "@/components/keep-form";

export default async function PotansiyelListeler() {
  await requirePerm("leads.manage");
  const [lists, stats, users, sales] = await Promise.all([
    db.leadList.findMany({ orderBy: { createdAt: "desc" } }),
    db.lead.groupBy({ by: ["listId", "status", "assigneeId"], _count: true }),
    db.user.findMany({ select: { id: true, name: true } }),
    db.user.findMany({ where: { ...staffWhere("staff.sales"), isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const cnt = (listId: string, f: (s: (typeof stats)[number]) => boolean) => stats.filter((s) => s.listId === listId && f(s)).reduce((a, s) => a + s._count, 0);
  return (
    <>
      <PageHead title="Listeler" sub="Yüklenen arama listeleri ve kişi bazında dağılım.">
        <Link className="btn" href="/musteriler/potansiyel">Potansiyel müşteriler</Link>
        <Link className="btn primary" href="/musteriler/potansiyel/yukle">Excel yükle</Link>
      </PageHead>
      {lists.length === 0 ? <Card><Empty>Henüz liste yüklenmedi.</Empty></Card> : lists.map((l) => {
        const people = [...new Set(stats.filter((s) => s.listId === l.id).map((s) => s.assigneeId))];
        return (
          <Card key={l.id} title={`${l.name} · ${d(l.createdAt)}`} right={<Link href={`/musteriler/potansiyel?durum=TUMU&liste=${l.id}`}>Kayıtlar</Link>}>
            <p className="small">Aranacak {cnt(l.id, (s) => ["NEW", "NO_ANSWER", "CALLBACK"].includes(s.status))} · Randevu {cnt(l.id, (s) => s.status === "APPOINTMENT")} · Müşteri oldu {cnt(l.id, (s) => s.status === "CUSTOMER")} · İlgilenmiyor {cnt(l.id, (s) => s.status === "NOT_INTERESTED")} · Toplam {cnt(l.id, () => true)}</p>
            <Table head={["Arayan", "Toplam", "Aranmamış", "Randevu", "Müşteri oldu"]}>
              {people.map((p) => (
                <tr key={p ?? "yok"}><td>{p ? users.find((u) => u.id === p)?.name ?? "—" : "Kimseye verilmemiş"}</td><td>{cnt(l.id, (s) => s.assigneeId === p)}</td><td>{cnt(l.id, (s) => s.assigneeId === p && s.status === "NEW")}</td><td>{cnt(l.id, (s) => s.assigneeId === p && s.status === "APPOINTMENT")}</td><td>{cnt(l.id, (s) => s.assigneeId === p && s.status === "CUSTOMER")}</td></tr>
              ))}
            </Table>
            <div className="inline" style={{ marginTop: 8 }}>
              <KeepForm action={redistributeList} className="inline">
                <input type="hidden" name="id" value={l.id} />
                {sales.map((x) => <label key={x.id} className="inline small"><input type="checkbox" name="assignees" value={x.id} /> {x.name}</label>)}
                <Submit className="sm">Yeniden dağıt</Submit>
              </KeepForm>
              <KeepForm action={deleteLeadList}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Liste silinsin mi? Dönüşen müşteriler ve görevler kalır.">Sil</Submit></KeepForm>
            </div>
          </Card>
        );
      })}
    </>
  );
}
