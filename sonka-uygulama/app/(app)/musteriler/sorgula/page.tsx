import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerWhere, type CustomerFilter } from "@/lib/customerQuery";
import { receivables } from "@/lib/ledger";
import { d, dt, showPhone, tl } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { PageHead, Stat, Table, WoBadge } from "@/components/ui";
import { Users, Wallet } from "lucide-react";
import { Submit, LiveSearchInput, IlIlceSecim } from "@/components/client";
import { deleteCustomer } from "@/app/actions/customers";
import { FEATURES } from "@/lib/features";
import { loadGroupOptions, groupPathOf, specialCodeValues, MAX_CODE } from "@/lib/customerGroups";
import { bulkSetCustomerGroup } from "@/app/actions/customerGroups";
import { F } from "@/components/ui";
import { KeepForm } from "@/components/keep-form";

const PAGE = 200;

export default async function MusteriListe({ searchParams }: { searchParams: Promise<CustomerFilter & { sayfa?: string }> }) {
  const u = await requirePerm("customers.view");
  const { sayfa, ...f } = await searchParams;
  const page = Math.max(1, Number(sayfa) || 1);
  const where = customerWhere(f);
  const canCalls = can(u, "pbx.recordings");
  const [rows, total, partners, places, rec, st, groupOpts, codes] = await Promise.all([
    db.customer.findMany({
      where, orderBy: { customerNo: "desc" }, take: PAGE, skip: (page - 1) * PAGE,
      include: {
        partner: true, addresses: { where: { isPrimary: true }, take: 1 },
        workOrders: { orderBy: { createdAt: "desc" }, take: 5, include: { service: true, technician: true } },
        notes: { orderBy: { createdAt: "desc" }, take: 3 },
        ...(canCalls ? { calls: { orderBy: { startedAt: "desc" as const }, take: 3, select: { id: true, direction: true, answered: true, startedAt: true, talkSeconds: true } } } : {}),
      },
    }),
    db.customer.count({ where: { deletedAt: null } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" } }) : Promise.resolve([]),
    db.customerAddress.findMany({ where: { isPrimary: true, deletedAt: null, customer: { deletedAt: null } }, distinct: ["city", "district"], select: { city: true, district: true }, orderBy: [{ city: "asc" }, { district: "asc" }] }),
    can(u, "finance.receivables", "finance.summary") ? receivables() : Promise.resolve(null),
    getSettings(["companyName"]),
    loadGroupOptions(db),
    specialCodeValues(db),
  ]);
  const showGroup = groupOpts.length > 0 || rows.some((c) => c.specialCode1);
  const count = await db.customer.count({ where });
  const company = String(st.companyName ?? "Firma");
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  const hasFilter = qs.length > 0;
  const pages = Math.ceil(count / PAGE);
  return (
    <>
      <PageHead title="Müşteriler" sub="Ad, telefon, müşteri no veya adresle arayın.">
        <Link className="btn" href="/musteriler/harita">Harita</Link>
        {can(u, "sms.send") ? <Link className="btn" href={`/santral/sms?${new URLSearchParams({ mod: "BULK", ...(f.grup ? { grup: f.grup === "SELF" ? "COMPANY" : f.grup } : {}), ...(f.il ? { il: f.il } : {}), ...(f.ilce ? { ilce: f.ilce } : {}), ...(f.mgrup ? { mgrup: f.mgrup } : {}), ...(f.ok1 ? { ok1: f.ok1 } : {}), ...(f.ok2 ? { ok2: f.ok2 } : {}), ...(f.ok3 ? { ok3: f.ok3 } : {}), ...(f.mgrup || f.il || f.ilce || f.ok1 ? { liste: "1" } : {}) }).toString()}`}>Toplu SMS</Link> : null}
        {can(u, "customers.groups") ? <Link className="btn" href="/musteriler/gruplar">Gruplar</Link> : null}
        {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/toplu">Toplu ekle (Excel)</Link> : null}
        {can(u, "customers.edit") ? <Link className="btn primary" href="/musteriler/yeni">Müşteri ekle</Link> : null}
        {can(u, "customers.export") ? <a className="btn" href={`/musteriler/disa-aktar${qs ? "?" + qs : ""}`}>Excel&apos;e aktar ({count})</a> : null}
      </PageHead>
      <div className="grid g2" style={{ marginBottom: 14 }}>
        <Stat color="blue" icon={<Users />} label="Toplam müşteri" value={total} />
        <Stat color="green" icon={<Wallet />} label="Borç bakiyesi" value={rec ? tl(rec.total) : "—"} href={rec ? "/finans/alacaklar" : undefined} />
      </div>
      <form className="card inline" method="get">
        <LiveSearchInput name="q" defaultValue={f.q ?? ""} placeholder="Ad, telefon, müşteri no veya adres ara..." style={{ minWidth: 280 }} autoFocus={!!f.q} />
        <IlIlceSecim places={places} il={f.il ?? ""} ilce={f.ilce ?? ""} />
        {FEATURES.partner ? <select name="grup" defaultValue={f.grup ?? ""}><option value="">Müşteri grubu</option><option value="SELF">{company}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select> : null}
        {groupOpts.length ? <select name="mgrup" defaultValue={f.mgrup ?? ""} aria-label="Müşteri grubu"><option value="">Grup</option><option value="-">Grupsuz</option>{groupOpts.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select> : null}
        {([1, 2, 3] as const).map((i) => codes[i - 1].length || f[`ok${i}`] ? (
          <span key={i}><input name={`ok${i}`} list={`dl-ok${i}`} defaultValue={f[`ok${i}`] ?? ""} placeholder={`Özel kod ${i}`} maxLength={MAX_CODE} style={{ width: 120 }} autoComplete="off" /><datalist id={`dl-ok${i}`}><option value="-">Boş olanlar</option>{codes[i - 1].map((x) => <option key={x} value={x} />)}</datalist></span>
        ) : null)}
        <button>Filtrele</button>
        {hasFilter ? <Link className="btn" href="/musteriler/sorgula">Temizle</Link> : <button disabled type="button">Temizle</button>}
      </form>
      {hasFilter && count > 0 && can(u, "customers.groups") && can(u, "customers.edit") ? (
        <details className="card" style={{ marginBottom: 12 }}>
          <summary>Süzülen {count} müşteriye grup / özel kod ver</summary>
          <KeepForm action={bulkSetCustomerGroup} className="form-grid" style={{ marginTop: 8 }}>
            {Object.entries(f).filter(([, v]) => v).map(([k, v]) => <input key={k} type="hidden" name={k} value={v as string} />)}
            <input type="hidden" name="count" value={count} />
            <F label="Grup"><select name="targetGroup" defaultValue=""><option value="">Değiştirme</option><option value="-">Grubu kaldır</option>{groupOpts.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></F>
            {([1, 2, 3] as const).map((i) => <F key={i} label={`Özel kod ${i}`}><input name={`setCode${i}`} maxLength={MAX_CODE} placeholder="Boşsa değişmez, - silinir" list={`dl-ok${i}`} autoComplete="off" /></F>)}
            <div className="wide"><Submit confirm={`Süzgece uyan ${count} müşterinin kartı değişecek. Devam edilsin mi?`}>{count} müşteriye uygula</Submit></div>
          </KeepForm>
        </details>
      ) : null}
      <Table stack sort head={["", "ID", "Görünen ad", "Telefon", "İlçe / il", ...(FEATURES.partner ? ["Müşteri grubu"] : []), ...(showGroup ? ["Grup / özel kod"] : []), "İşlemler"]} foot={<>{count} kayıt{pages > 1 ? <> · Sayfa {page}/{pages} {page > 1 ? <Link href={`?${qs}${qs ? "&" : ""}sayfa=${page - 1}`}>‹ Önceki</Link> : null} {page < pages ? <Link href={`?${qs}${qs ? "&" : ""}sayfa=${page + 1}`}>Sonraki ›</Link> : null}</> : null}</>}>
        {rows.map((c) => {
          return (
            <tr key={c.id}>
              <td>
                <details>
                  <summary className="small">Son işlemler</summary>
                  <div style={{ minWidth: 420 }}>
                    {c.workOrders.length === 0 ? <div className="muted small">Servis yok</div> : c.workOrders.map((w) => (
                      <div key={w.id} className="small" style={{ marginBottom: 3 }}>
                        {d(w.createdAt)} · <Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link> · {w.service.name} · {w.technician?.name ?? "—"} · <WoBadge status={w.status} /> · {tl(w.totalAmount)}
                        {w.closeNote ? <div className="muted">Yapılan işlem: {w.closeNote}</div> : null}
                        {w.statusNote ? <div className="muted">{w.status === "CANCELLED" ? "İptal nedeni" : w.status === "POSTPONED" ? "Erteleme nedeni" : "Durum notu"}: {w.statusNote}</div> : null}
                        {w.notes ? <div className="muted">Servis notu: {w.notes}</div> : null}
                      </div>
                    ))}
                    {c.notes.map((n) => <div key={n.id} className="small muted">Müşteri notu: {n.text}</div>)}
                    {"calls" in c && Array.isArray(c.calls) ? c.calls.map((x) => (
                      <div key={x.id} className="small muted">Santral: {dt(x.startedAt)} · {x.direction === "OUT" ? "Giden" : x.answered ? "Gelen" : "Cevapsız"}{x.talkSeconds ? ` · ${Math.floor(x.talkSeconds / 60)} dk ${x.talkSeconds % 60} sn` : ""}</div>
                    )) : null}
                  </div>
                </details>
              </td>
              <td><Link href={`/musteriler/${c.id}`}>{c.customerNo ?? "—"}</Link></td>
              <td><Link href={`/musteriler/${c.id}`}>{c.name}</Link></td>
              <td>{c.phone ? <a href={`tel:0${c.phone}`}>{showPhone(c.phone)}</a> : "—"}</td>
              <td>{c.addresses[0] ? [c.addresses[0].district, c.addresses[0].city].filter((x) => x && x !== "—").join(" / ") || "—" : "—"}</td>
              {FEATURES.partner ? <td>{c.partner?.name ?? company}</td> : null}
              {showGroup ? <td>{groupPathOf(c, groupOpts) || "—"}{c.specialCode1 || c.specialCode2 || c.specialCode3 ? <div className="small muted">{[c.specialCode1, c.specialCode2, c.specialCode3].filter(Boolean).join(" · ")}</div> : null}</td> : null}
              <td><div className="actions">
                <Link className="btn sm" href={`/musteriler/${c.id}`}>Detay</Link>
                {can(u, "customers.edit") ? <Link className="btn sm" href={`/musteriler/${c.id}/duzenle`}>Düzenle</Link> : null}
                {can(u, "customers.delete") ? (
                  <KeepForm action={deleteCustomer}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm={`${c.name} kalıcı olarak silinsin mi? Cihaz, adres, bakım hatırlatması ve görevleri de silinir.`}>Sil</Submit></KeepForm>
                ) : null}
              </div></td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
