import Link from "next/link";
import { requireUser, can, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cashboxBalances, receivables } from "@/lib/ledger";
import { d, dt, n, qty, showPhone, tl, dayStart, dayEnd } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { technicians } from "@/lib/wo";
import { PageHead, Card, Stat, Table, WoBadge, Empty, Badge } from "@/components/ui";
import { Wrench, UserCheck, CircleCheck, HandCoins, Banknote, Landmark } from "lucide-react";
import { Submit } from "@/components/client";
import { addressLine } from "@/components/address";
import { assignWorkOrder } from "@/app/actions/workorders";
import { ChequeDueCard } from "@/components/cheque-due";
import { CardDueCard } from "@/components/card-due";

/** Ana sayfa rol bazlı (00-genel-iskelet.md): finans gören → Operasyon Merkezi; teknisyen → kendi açık işleri; diğer → karşılama. */
export default async function Home({ searchParams }: { searchParams: Promise<{ grup?: string; liste?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  if (can(u, "finance.summary")) return <Operasyon u={u} grup={sp.grup} liste={sp.liste} />;
  if (can(u, "staff.technician") && can(u, "workorders.own")) return <TechHome u={u} />;
  return <Welcome u={u} />;
}

async function TodayTasks({ u }: { u: CurrentUser }) {
  if (!can(u, "tasks.own", "tasks.all")) return null;
  const start = dayStart(), end = dayEnd();
  const tasks = await db.task.findMany({ where: { assignedToId: u.id, status: "OPEN", dueAt: { lte: end } }, orderBy: { dueAt: "asc" }, take: 10, include: { customer: true } });
  return (
    <Card title="Bugünkü görevlerim" right={<Link className="btn sm" href="/gorevler">Görevlerim</Link>}>
      {tasks.length === 0 ? <Empty>Bugün için görev yok.</Empty> : tasks.map((t) => (
        <div key={t.id} className="small">
          {dt(t.dueAt)} · <b>{t.title}</b>
          {t.customer ? <> · <Link href={`/musteriler/${t.customer.id}`}>{t.customer.name}</Link> {t.customer.phone ? <a href={`tel:0${t.customer.phone}`}>{showPhone(t.customer.phone)}</a> : null}</> : null}
          {t.dueAt < start ? <> <Badge kind="CANCELLED">Gecikti</Badge></> : null}
        </div>
      ))}
    </Card>
  );
}

function Welcome({ u }: { u: CurrentUser }) {
  return (
    <>
      <PageHead title={`Hoş geldiniz, ${u.name}`} sub="Teknik servis yönetimi" />
      <Card title="Müşteri sorgula">
        <form action="/ara" className="inline">
          <input name="q" placeholder="Ad, telefon veya müşteri no" minLength={2} style={{ minWidth: 320 }} />
          <button className="primary">Ara</button>
          {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/yeni">Yeni müşteri</Link> : null}
          {can(u, "workorders.create") ? <Link className="btn" href="/is-emirleri/yeni">Yeni iş emri</Link> : null}
        </form>
      </Card>
      <TodayTasks u={u} />
    </>
  );
}

async function TechHome({ u }: { u: CurrentUser }) {
  const wos = await db.workOrder.findMany({
    where: { technicianId: u.id, status: { in: ["ASSIGNED", "POSTPONED"] } },
    orderBy: { scheduledAt: "asc" },
    include: { customer: true, address: true, service: true, items: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  const targetIds = wos.map((w) => w.targetAddressId).filter((x): x is string => !!x);
  const targets = targetIds.length ? await db.customerAddress.findMany({ where: { id: { in: targetIds } } }) : [];
  return (
    <>
      <PageHead title="Atanan işler" sub={`${wos.length} açık iş`}>
        <Link className="btn" href="/is-emirleri/harita">Haritada gör</Link>
        <Link className="btn primary" href="/saha">Saha modu (internetsiz)</Link>
      </PageHead>
      {wos.length === 0 ? <Card><Empty>Size atanmış açık iş yok.</Empty></Card> : (
        <div className="cards">
          {wos.map((w) => {
            const a = w.address;
            const t = targets.find((x) => x.id === w.targetAddressId);
            const due = n(w.totalAmount) - w.payments.reduce((s, p) => s + n(p.amount), 0);
            const nav = a?.lat && a?.lng
              ? `https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine(a))}`;
            return (
              <div key={w.id} className="card">
                <div className="row-between"><b>{w.customer.name}</b><span><WoBadge status={w.status} />{t ? <> <Badge kind="POSTPONED">Nakil</Badge></> : null}</span></div>
                <div className="small">{w.service.name} · Planlanan {d(w.scheduledAt)} · #{w.orderNo}</div>
                <div className="small">{addressLine(a)}</div>
                {t ? <div className="small">Yeni adres: {addressLine(t)}</div> : null}
                {w.description ? <div className="small muted">{w.description}</div> : null}
                {w.items.length ? <div className="small">{w.items.map((i) => `${i.name} × ${qty(i.quantity)}`).join(", ")}</div> : null}
                <div className="small">Alınacak: <b>{tl(due)}</b></div>
                <div className="actions" style={{ marginTop: 8 }}>
                  {w.customer.phone ? <a className="btn sm" href={`tel:0${w.customer.phone}`}>Ara</a> : null}
                  {w.customer.phone ? <a className="btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/90${w.customer.phone}?text=${encodeURIComponent("Merhaba, servis için yola çıktım.")}`}>WhatsApp</a> : null}
                  <a className="btn sm" target="_blank" rel="noreferrer" href={nav}>Yol tarifi</a>
                  <Link className="btn sm primary" href={`/is-emirleri/${w.id}`}>İş emrini aç</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <TodayTasks u={u} />
    </>
  );
}

async function Operasyon({ u, grup, liste }: { u: CurrentUser; grup?: string; liste?: string }) {
  const gw = grup === "firma" ? { partnerId: null } : grup ? { partnerId: grup } : {};
  const in30 = new Date(Date.now() + 30 * 86400000);
  const statusOf: Record<string, ("CENTER" | "ASSIGNED" | "POSTPONED" | "DONE")[]> = { merkez: ["CENTER"], atanan: ["ASSIGNED", "POSTPONED"], yapilan: ["DONE"] };
  const q = (l: string) => `/?liste=${l}${grup ? "&grup=" + grup : ""}`;
  const [company, partners, cnt, recAll, bal, cashboxes, last, techs, reminders, moves] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.workOrder.groupBy({ by: ["status"], where: gw, _count: true }),
    receivables(),
    cashboxBalances(),
    db.cashbox.findMany({ select: { id: true, type: true, partnerId: true } }),
    db.workOrder.findMany({
      where: { ...gw, ...(liste && statusOf[liste] ? { status: { in: statusOf[liste] } } : {}) },
      orderBy: { createdAt: "desc" }, take: 15,
      include: { customer: true, service: true, address: true, technician: true, partner: true },
    }),
    technicians(),
    db.maintenanceReminder.findMany({
      where: { status: "OPEN", dueDate: { lte: in30 }, customer: { deletedAt: null, ...gw } },
      orderBy: { dueDate: "asc" }, take: 15,
      include: { customer: { include: { partner: true, addresses: { where: { isPrimary: true }, take: 1 }, workOrders: { orderBy: { createdAt: "desc" }, take: 1, include: { service: true } } } }, address: true },
    }),
    db.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { product: true, warehouse: true } }),
  ]);
  const c = (s: string) => cnt.find((x) => x.status === s)?._count ?? 0;
  // Grup süzgeci (00 satır 19) alacak ve kasa kutularına da uygulanır: firma = partnersiz kayıtlar, partner = o partnerin kayıtları
  const inGroup = (pid: string | null) => (!grup ? true : grup === "firma" ? pid === null : pid === grup);
  const woRows = recAll.woRows.filter((w) => inGroup(w.partnerId));
  const saleRows = recAll.saleRows.filter((x) => inGroup(x.customer?.partnerId ?? null));
  const recTotal = woRows.reduce((s, w) => s + w.remaining, 0) + saleRows.reduce((s, x) => s + x.remaining, 0);
  const sumType = (t: string) => cashboxes.filter((x) => x.type === t && (t !== "PARTNER" || inGroup(x.partnerId))).reduce((s, x) => s + (bal.get(x.id) ?? 0), 0);
  const partnerView = !!grup && grup !== "firma";
  const partnerName = partners.find((p) => p.id === grup)?.name ?? "Partner";
  const listKey = liste && statusOf[liste] ? liste : "tum";
  const excelHref = `/is-emirleri/disa-aktar?liste=${listKey}${grup ? "&grup=" + (grup === "firma" ? "SELF" : grup) : ""}`;
  return (
    <>
      <PageHead title="Operasyon Merkezi" sub={`Hoş geldiniz, ${u.name}`}>
        {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/yeni">Yeni müşteri</Link> : null}
        {can(u, "finance.receivables") ? <Link className="btn" href="/finans/alacaklar">Tahsilat al</Link> : null}
        {can(u, "stock.manage") ? <Link className="btn" href="/stok">Stok transfer</Link> : null}
        {can(u, "workorders.create") ? <Link className="btn primary" href="/is-emirleri/yeni">Yeni iş emri</Link> : null}
      </PageHead>
      {partners.length ? (
        <div className="tabs">
          <Link href="/" className={!grup ? "on" : ""}>Tümü</Link>
          <Link href="/?grup=firma" className={grup === "firma" ? "on" : ""}>{company} işleri</Link>
          {partners.map((p) => <Link key={p.id} href={`/?grup=${p.id}`} className={grup === p.id ? "on" : ""}>{p.name}</Link>)}
        </div>
      ) : null}
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="yellow" icon={<Wrench />} label="Merkezde bekleyen" value={c("CENTER")} href={q("merkez")} />
        <Stat color="aqua" icon={<UserCheck />} label="Atanan" value={c("ASSIGNED") + c("POSTPONED")} href={q("atanan")} />
        <Stat color="green" icon={<CircleCheck />} label="Yapılan (tamamlanacak)" value={c("DONE")} href={q("yapilan")} />
        <Stat color="red" icon={<HandCoins />} label={`Müşteri alacakları · ${woRows.length + saleRows.length} kayıt`} value={tl(recTotal)} href={q("alacak")} />
        {partnerView ? (
          <Stat color="blue" icon={<Banknote />} label={`${partnerName} kasası`} value={tl(sumType("PARTNER"))} href="/finans/kasalar" />
        ) : (
          <>
            <Stat color="blue" icon={<Banknote />} label="Teknisyenlerdeki nakit" value={tl(sumType("TECHNICIAN"))} href="/finans/kasalar" />
            <Stat color="purple" icon={<Landmark />} label="Merkez kasa" value={tl(sumType("CENTER"))} href="/finans/kasalar" />
          </>
        )}
      </div>

      {liste === "alacak" ? (
        <Card title="Müşteri alacakları" right={<Link className="btn sm" href="/finans/alacaklar">Alacaklar sayfası</Link>}>
          {woRows.length + saleRows.length === 0 ? <Empty>Açık alacak yok.</Empty> : (
            <Table head={["Kayıt", "Müşteri", "Hizmet / satış", "Tarih", "Kalan"]}>
              {woRows.slice(0, 20).map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>İş #{w.orderNo}</Link></td><td>{w.customer.name}</td><td>{w.service.name}</td><td>{d(w.doneAt)}</td><td className="r">{tl(w.remaining)}</td></tr>)}
              {saleRows.slice(0, 20).map((x) => <tr key={x.id}><td><Link href={`/satis/${x.id}`}>Satış #{x.saleNo}</Link></td><td>{x.customer?.name ?? "Peşin müşteri"}</td><td>Ürün satışı</td><td>{d(x.createdAt)}</td><td className="r">{tl(x.remaining)}</td></tr>)}
            </Table>
          )}
          {woRows.length > 20 || saleRows.length > 20 ? <p className="small muted">İlk 20 iş ve ilk 20 satış gösteriliyor; tamamı Alacaklar sayfasında.</p> : null}
        </Card>
      ) : (
        <Card title="Son iş emirleri" right={<span className="actions">{can(u, "workorders.export") ? <a className="btn sm" href={excelHref}>Excel</a> : null}<Link className="btn sm" href="/is-emirleri/tum">Tümü</Link></span>}>
          {last.length === 0 ? <Empty>Henüz iş emri yok.</Empty> : (
            <Table head={["İş no", "Müşteri", "Hizmet", "İlçe", "Grup", "Planlanan", "Teknisyen", "Durum", "Tutar", ""]}>
              {last.map((w) => (
                <tr key={w.id}>
                  <td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td>
                  <td>{w.customer.name}</td><td>{w.service.name}</td><td>{w.address?.district ?? "—"}</td><td>{w.partner?.name ?? company}</td><td>{d(w.scheduledAt)}</td>
                  <td>{can(u, "workorders.assign") && ["CENTER", "ASSIGNED", "POSTPONED"].includes(w.status) ? (
                    <form action={assignWorkOrder} className="inline">
                      <input type="hidden" name="id" value={w.id} />
                      <select name="technicianId" defaultValue={w.technicianId ?? ""}><option value="">Teknisyen ata</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                      <Submit className="sm">Ata</Submit>
                    </form>
                  ) : w.technician?.name ?? "—"}</td>
                  <td><WoBadge status={w.status} /></td><td className="r">{tl(w.totalAmount)}</td>
                  <td><Link className="btn sm" href={`/is-emirleri/${w.id}`}>Detay</Link></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      )}

      {can(u, "ceksenet.view", "ceksenet.manage") ? <ChequeDueCard /> : null}
      {can(u, "finance.allCash") ? <CardDueCard /> : null}
      <div className="grid g2">
        <Card title="Periyodik bakım · 1 ay içinde" right={<Link className="btn sm" href="/periyodik-bakim">Tümü</Link>}>
          {reminders.length === 0 ? <Empty>Bir ay içinde bakımı gelen müşteri yok.</Empty> : (
            <Table head={["Tarih", "Ad Soyad", "Telefon", "İl", "İlçe", "Grup", "Açıklama", "Son işlem"]}>
              {reminders.map((r) => { const a = r.address ?? r.customer.addresses[0]; return <tr key={r.id}><td>{d(r.dueDate)}</td><td><Link href={`/musteriler/${r.customerId}`}>{r.customer.name}</Link></td><td>{showPhone(r.customer.phone)}</td><td>{a?.city ?? "—"}</td><td>{a?.district ?? "—"}</td><td>{r.customer.partner?.name ?? company}</td><td className="small">{r.note ?? ""}</td><td>{r.customer.workOrders[0]?.service.name ?? "—"}</td></tr>; })}
            </Table>
          )}
        </Card>
        <Card title="Kasa özeti">
          <div className="kv">
            {partnerView ? null : <><div>Merkez kasa</div><div>{tl(sumType("CENTER"))}</div><div>Teknisyenler</div><div>{tl(sumType("TECHNICIAN"))}</div></>}
            {grup === "firma" ? null : <><div>{partnerView ? `${partnerName} kasası` : "Partner kasaları"}</div><div>{tl(sumType("PARTNER"))}</div></>}
            <div>Müşteri alacağı</div><div>{tl(recTotal)}</div>
          </div>
          <h3 style={{ marginTop: 12 }}>Son stok hareketleri</h3>
          {moves.length === 0 ? <Empty>Stok hareketi yok.</Empty> : moves.map((m) => (
            <div key={m.id} className="small">{m.product.name} · {n(m.quantity) >= 0 ? "Giriş" : "Çıkış"} · {m.warehouse.name} · {dt(m.createdAt)} · <b>{qty(m.quantity)}</b></div>
          ))}
        </Card>
      </div>
      <TodayTasks u={u} />
    </>
  );
}
