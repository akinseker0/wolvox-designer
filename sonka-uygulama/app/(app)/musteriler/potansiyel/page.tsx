import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, phoneQuery, showPhone, dayStart } from "@/lib/format";
import { LEAD_STATUS, LEAD_TABS } from "@/lib/lead";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { callNextLead } from "@/app/actions/leads";
import { KeepForm } from "@/components/keep-form";

type SP = { durum?: string; q?: string; liste?: string; arayan?: string };

export default async function Potansiyel({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("leads.callOwn", "leads.manage");
  const sp = await searchParams;
  const manage = can(u, "leads.manage");
  const today = dayStart();
  const scope: Prisma.LeadWhereInput = {
    ...(manage ? (sp.arayan === "YOK" ? { assigneeId: null } : sp.arayan ? { assigneeId: sp.arayan } : {}) : { assigneeId: u.id }),
    ...(sp.liste ? { listId: sp.liste } : {}),
    ...(sp.q ? { OR: [{ companyName: { contains: sp.q } }, ...(phoneQuery(sp.q) && phoneQuery(sp.q)!.length >= 3 ? [{ phone: { contains: phoneQuery(sp.q)! } }] : []), { district: { contains: sp.q } }, { category: { contains: sp.q } }] } : {}),
  };
  const due: Prisma.LeadWhereInput = { OR: [{ status: "NEW" }, { status: "NO_ANSWER", lastCallAt: { lt: today } }, { status: "CALLBACK", callbackAt: { lte: new Date() } }] };
  const tabWhere = (k: string): Prisma.LeadWhereInput => (k === "" ? due : k === "TUMU" ? {} : { status: k as never });
  const durum = LEAD_TABS.some(([k]) => k === (sp.durum ?? "")) ? sp.durum ?? "" : "";
  const [counts, rows, lists, users] = await Promise.all([
    Promise.all(LEAD_TABS.map(([k]) => db.lead.count({ where: { AND: [scope, tabWhere(k)] } }))),
    db.lead.findMany({ where: { AND: [scope, tabWhere(durum)] }, orderBy: [{ callbackAt: "asc" }, { attempts: "asc" }, { companyName: "asc" }], take: 500, include: { list: { select: { name: true } } } }),
    db.leadList.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const known = await db.customer.findMany({ where: { deletedAt: null, phone: { in: rows.map((r) => r.phone) } }, select: { phone: true } });
  const keep = (k: string) => new URLSearchParams(Object.entries({ ...sp, durum: k }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Potansiyel müşteriler" sub="Excel'den yüklenen arama listeleri. Arayın, sonucu kaydedin; randevu verilen ya da müşteri olan firmalar müşteri kaydına dönüşür.">
        <KeepForm action={callNextLead}><Submit className="primary">Sıradakini ara</Submit></KeepForm>
        {manage ? <><Link className="btn" href="/musteriler/potansiyel/listeler">Listeler</Link><Link className="btn" href="/musteriler/potansiyel/yukle">Excel yükle</Link></> : null}
      </PageHead>
      <div className="tabs">{LEAD_TABS.map(([k, l], i) => <Link key={k || "ara"} href={`?${keep(k)}`} className={durum === k ? "on" : ""}>{l}<span className="count">{counts[i]}</span></Link>)}</div>
      <Card>
        <form className="inline" style={{ marginBottom: 10 }}>
          {durum ? <input type="hidden" name="durum" value={durum} /> : null}
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Firma, telefon, ilçe, kategori" />
          <select name="liste" defaultValue={sp.liste ?? ""}><option value="">Tüm listeler</option>{lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
          {manage ? <select name="arayan" defaultValue={sp.arayan ?? ""}><option value="">Herkes</option><option value="YOK">Kimseye verilmemiş</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select> : null}
          <button className="btn">Filtrele</button>
        </form>
        {rows.length === 0 ? <Empty>{lists.length ? "Bu sekmede firma yok." : "Henüz liste yüklenmedi. Excel yükle ile başlayın."}</Empty> : (
          <Table head={["Firma", "Telefon", "İlçe", "Durum", "Son arama", "Arayan", "Deneme"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/musteriler/potansiyel/${r.id}`}>{r.companyName}</Link>{r.category ? <div className="small muted">{r.category}</div> : null}</td>
                <td>{showPhone(r.phone)}{known.some((k) => k.phone === r.phone) ? <span className="badge b-ASSIGNED" style={{ marginLeft: 6 }}>Kayıtlı müşteri</span> : null}</td>
                <td>{r.district ?? "—"}</td>
                <td>{LEAD_STATUS[r.status]}{r.status === "CALLBACK" && r.callbackAt ? <div className="small muted">{dt(r.callbackAt)}</div> : null}</td>
                <td>{r.lastCallAt ? dt(r.lastCallAt) : "—"}</td>
                <td>{users.find((x) => x.id === r.assigneeId)?.name ?? "—"}</td>
                <td>{r.attempts}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
