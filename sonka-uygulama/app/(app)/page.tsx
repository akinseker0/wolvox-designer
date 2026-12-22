import type { ReactNode } from "react";
import Link from "next/link";
import { requireUser, can, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cashboxBalances, receivables } from "@/lib/ledger";
import { d, dt, n, qty, showPhone, tl, dayStart, dayEnd } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { technicians, woStaff } from "@/lib/wo";
import { PageHead, Card, Stat, Table, WoBadge, Empty, Badge } from "@/components/ui";
import { Wrench, CircleCheck, HandCoins, Banknote, Wallet, FileText, Siren, CalendarClock, UserCheck } from "lucide-react";
import { FEATURES } from "@/lib/features";
import { DONEM, dashPeriod, dashCounts, woWhere, dashOpenItems, dashCheques, dashPayments, dashYears, bakimWhere } from "@/lib/dashboard";
import { DOC_TYPE, STATUS, isOwn, remaining } from "@/lib/cheque";
import { isAcil } from "@/lib/service-core";
import { Submit, AutoSubmitSelect } from "@/components/client";
import { addressLine } from "@/components/address";
import { assignWorkOrder, setWorkOrderPriority } from "@/app/actions/workorders";
import { ChequeDueCard } from "@/components/cheque-due";
import { CardDueCard } from "@/components/card-due";
import { CollectDueCard } from "@/components/collect-due";
import { SorKutusu } from "@/components/sor-kutusu";
import { izinliKatalog } from "@/lib/sor";

/** Ana sayfa rol bazlı (00-genel-iskelet.md): finans gören → Operasyon Merkezi; teknisyen → kendi açık işleri; diğer → karşılama. */
export default async function Home({ searchParams }: { searchParams: Promise<{ grup?: string; liste?: string; donem?: string; bas?: string; bit?: string; yil?: string; personel?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  // [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor" kutusu: herkes yalnız yetkisi olan soruları görür
  const katalog = izinliKatalog(u);
  const sorKutusu = katalog.length ? <SorKutusu katalog={katalog} /> : null;
  if (can(u, "finance.summary")) return <>{sorKutusu}<Operasyon u={u} grup={sp.grup} liste={sp.liste} donem={sp.donem} bas={sp.bas} bit={sp.bit} yil={sp.yil} personel={sp.personel} /></>;
  if (can(u, "staff.technician") && can(u, "workorders.own")) return <>{sorKutusu}<TechHome u={u} /></>;
  return <>{sorKutusu}<Welcome u={u} /></>;
}

async function TodayTasks({ u }: { u: CurrentUser }) {
  if (!can(u, "tasks.own", "tasks.all")) return null;
  const start = dayStart(), end = dayEnd();
  const tasks = await db.task.findMany({ where: { assignedToId: u.id, status: "OPEN", dueAt: { lte: end } }, orderBy: { dueAt: "asc" }, take: 10, include: { customer: true } });
  return (
    <Card title="Bugünkü görevlerim" right={<Link className="btn sm" href="/takvim">Takvim</Link>}>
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
          <button>Ara</button>
          {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/yeni">Müşteri ekle</Link> : null}
          {can(u, "workorders.create") ? <Link className="btn" href="/is-emirleri/yeni">Servis aç</Link> : null}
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
      <PageHead title="Atanan servisler" sub={`${wos.length} açık servis · internet olmasa da bu ekranlar telefondaki son verilerle açılır`}>
        <Link className="btn" href="/is-emirleri/harita">Haritada gör</Link>
      </PageHead>
      {wos.length === 0 ? <Card><Empty>Size atanmış açık servis yok.</Empty></Card> : (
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
                  <Link className="btn sm primary" href={`/is-emirleri/${w.id}`}>Servisi aç</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <CollectDueCard userId={u.id} />
      <TodayTasks u={u} />
    </>
  );
}

const PAY_LABEL: Record<string, string> = { CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT", OTHER: "Diğer" };
const LIST_TITLE: Record<string, string> = {
  alacak: "Vadesi gelen alacaklar", borc: "Vadesi gelen borçlar", cek: "Vadesi gelen çek / senet", tahsilat: "Tahsilatlar",
  is: "Açılan servisler", servis: "Bekleyen servisler", bakim: "Periyodik servis bakım", atanan: "Atanan servis işleri", tamamlanan: "Biten servisler", bekleyen: "Bekleyen servisler", acil: "Acil servis işleri",
};

async function Operasyon({ u, grup: grupParam, liste, donem, bas, bit, yil, personel: personelParam }: { u: CurrentUser; grup?: string; liste?: string; donem?: string; bas?: string; bit?: string; yil?: string; personel?: string }) {
  // Partner firmalar kapalıyken grup süzgeci yok sayılır (lib/features.ts)
  const grup = FEATURES.partner ? grupParam : undefined;
  const p = dashPeriod(donem, bas, bit, yil);
  const show = { money: can(u, "cari.view"), cheque: can(u, "ceksenet.view", "ceksenet.manage"), jobs: can(u, "workorders.viewAll"), bakim: can(u, "maintenance.manage") };
  const gw = grup === "firma" ? { partnerId: null } : grup ? { partnerId: grup } : {};
  const statusOf: Record<string, ("CENTER" | "ASSIGNED" | "POSTPONED" | "DONE")[]> = { merkez: ["CENTER"], atanan: ["ASSIGNED", "POSTPONED"], yapilan: ["DONE"] };
  // Liste seçilmemişse iş kartı bekleyen işleri gösterir: yeni açılan iş en üstte
  // [Müşteri isteği, 2026-12-21] Personel süzgeci yalnız iş kutularına ve iş listesine uygulanır
  const personel = show.jobs && personelParam ? personelParam : undefined;
  const woKey = show.jobs ? (liste && woWhere(liste, p) ? liste : !liste ? "bekleyen" : null) : null;
  const dashWo = woKey ? woWhere(woKey, p, personel) : null;
  /** Ana sayfa adresi: dönem (ya da iki tarih arası), grup ve personel korunur */
  const home = (o: { liste?: string; donem?: string; grup?: string | null } = {}) => {
    const sp = new URLSearchParams();
    const dk = o.donem ?? p.key;
    sp.set("donem", dk);
    if (dk === "aralik" && p.bas && p.bit) { sp.set("bas", p.bas); sp.set("bit", p.bit); }
    if (dk === "yil" && p.yil) sp.set("yil", String(p.yil));
    const g = o.grup === null ? undefined : o.grup ?? grup;
    if (g) sp.set("grup", g);
    if (o.liste) sp.set("liste", o.liste);
    if (personel) sp.set("personel", personel);
    return `/?${sp.toString()}`;
  };
  const q = (l: string) => home({ liste: l });
  const thisYear = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric" }).format(new Date()));
  const years = await dashYears(thisYear);
  if (p.yil && !years.includes(p.yil)) years.push(p.yil);
  const keep: Record<string, string | undefined> = { grup, liste, personel };
  const hidden = (names: string[]) => names.filter((k) => keep[k]).map((k) => <input key={k} type="hidden" name={k} value={keep[k]} />);
  const [company, partners, k, recAll, bal, cashboxes, last, techs, staff, moves] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    dashCounts(p, show, personel),
    receivables(),
    cashboxBalances(),
    db.cashbox.findMany({ select: { id: true, type: true, partnerId: true } }),
    db.workOrder.findMany({
      where: dashWo ? { ...gw, ...dashWo } : { ...gw, ...(liste && statusOf[liste] ? { status: { in: statusOf[liste] } } : {}) },
      orderBy: dashWo ? (woKey === "tamamlanan" ? [{ doneAt: "desc" }, { completedAt: "desc" }] : woKey === "is" || woKey === "bekleyen" ? [{ createdAt: "desc" }] : [{ priority: "asc" }, { scheduledAt: "asc" }]) : { createdAt: "desc" },
      take: dashWo ? 100 : 15,
      include: { customer: true, service: true, address: true, technician: true, partner: true },
    }),
    technicians(),
    show.jobs ? woStaff() : Promise.resolve([] as { id: string; name: string; isActive: boolean }[]),
    db.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { product: true, warehouse: true } }),
  ]);
  // Grup süzgeci (00 satır 19) alacak ve kasa kutularına da uygulanır: firma = partnersiz kayıtlar, partner = o partnerin kayıtları
  const inGroup = (pid: string | null) => (!grup ? true : grup === "firma" ? pid === null : pid === grup);
  const woRows = recAll.woRows.filter((w) => inGroup(w.partnerId));
  const saleRows = recAll.saleRows.filter((x) => inGroup(x.customer?.partnerId ?? null));
  const recTotal = woRows.reduce((s, w) => s + w.remaining, 0) + saleRows.reduce((s, x) => s + x.remaining, 0);
  const sumType = (t: string) => cashboxes.filter((x) => x.type === t && (t !== "PARTNER" || inGroup(x.partnerId))).reduce((s, x) => s + (bal.get(x.id) ?? 0), 0);
  const partnerView = !!grup && grup !== "firma";
  const partnerName = partners.find((x) => x.id === grup)?.name ?? "Partner";
  const listKey = liste && statusOf[liste] ? liste : "tum";
  const excelHref = `/is-emirleri/disa-aktar?liste=${listKey}${grup ? "&grup=" + (grup === "firma" ? "SELF" : grup) : ""}`;
  const when = p.key === "gun" ? "bugün" : p.key === "aralik" ? "bu aralıkta" : "bu dönem";
  const groupCol = FEATURES.partner;

  let detail: ReactNode = null;
  if ((liste === "alacak" || liste === "borc") && show.money) {
    const { rows, names } = await dashOpenItems(p, liste);
    const total = rows.reduce((s, r) => s + Math.abs(r.open), 0);
    detail = (
      <Card title={`${LIST_TITLE[liste]} · vadesi ${when}`} right={<Link className="btn sm" href={`/finans/cari/vade?yon=${liste}&durum=hepsi`}>Vade takibi</Link>}>
        {rows.length === 0 ? <Empty>Bu dönemde vadesi gelen açık kalem yok.</Empty> : (
          <Table head={["Vade", liste === "alacak" ? "Müşteri" : "Tedarikçi", "Belge", "Tarih", "Açık tutar"]} foot={<tr><td colSpan={4}>Toplam · {rows.length} kalem</td><td className="r">{tl(total)}</td></tr>}>
            {rows.slice(0, 100).map((r) => <tr key={r.id}><td>{d(r.due)}{r.due < dayStart() ? <> <Badge kind="CANCELLED">Geçti</Badge></> : null}</td><td><Link href={`/musteriler/${r.customerId}/cari?durum=acik`}>{names.get(r.customerId) ?? "—"}</Link></td><td>{r.docNo ?? r.note ?? "—"}</td><td>{d(r.date)}</td><td className="r">{tl(Math.abs(r.open))}</td></tr>)}
          </Table>
        )}
        {rows.length > 100 ? <p className="small muted">İlk 100 kalem gösteriliyor; tamamı Vade takibi sayfasında.</p> : null}
      </Card>
    );
  } else if (liste === "cek" && show.cheque) {
    const rows = await dashCheques(p);
    detail = (
      <Card title={`${LIST_TITLE.cek} · vadesi ${when}`} right={<Link className="btn sm" href="/finans/cek-senet">Çek / senet</Link>}>
        {rows.length === 0 ? <Empty>Bu dönemde vadesi gelen açık evrak yok.</Empty> : (
          <Table head={["Vade", "Tür", "Müşteri / tedarikçi", "Evrak no", "Durum", "Kalan"]}>
            {rows.map((c) => <tr key={c.id}><td>{d(c.dueDate)}{c.dueDate < dayStart() ? <> <Badge kind="CANCELLED">Geçti</Badge></> : null}</td><td>{DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType} · {isOwn(c.docType) ? "ödenecek" : "alınacak"}</td><td>{c.customer.name}</td><td><Link href={`/finans/cek-senet/${c.id}`}>{c.serialNo || c.portfolioNo}</Link></td><td>{STATUS[c.status as keyof typeof STATUS] ?? c.status}</td><td className="r">{tl(remaining(c))}</td></tr>)}
          </Table>
        )}
      </Card>
    );
  } else if (liste === "bakim" && show.bakim) {
    // [Müşteri isteği, 2026-12-22] Periyodik servis bakım: seçili dönemde bakımı gelen müşteriler (ayrı alt kart yerine kutu + liste)
    const reminders = await db.maintenanceReminder.findMany({
      where: { ...bakimWhere(p), customer: { deletedAt: null, ...gw } }, orderBy: { dueDate: "asc" }, take: 100,
      include: { customer: { include: { partner: true, addresses: { where: { isPrimary: true }, take: 1 }, workOrders: { orderBy: { createdAt: "desc" }, take: 1, include: { service: true } } } }, address: true },
    });
    detail = (
      <Card title={`${LIST_TITLE.bakim} · ${p.label}`} right={<Link className="btn sm" href="/periyodik-bakim">Tümü</Link>}>
        {reminders.length === 0 ? <Empty>Bu dönemde bakımı gelen müşteri yok.</Empty> : (
          <Table head={["Tarih", "Ad Soyad", "Telefon", "İl", "İlçe", ...(groupCol ? ["Grup"] : []), "Açıklama", "Son servis"]}>
            {reminders.map((r) => { const a = r.address ?? r.customer.addresses[0]; return <tr key={r.id}><td>{d(r.dueDate)}</td><td><Link href={`/musteriler/${r.customerId}`}>{r.customer.name}</Link></td><td>{showPhone(r.customer.phone)}</td><td>{a?.city ?? "—"}</td><td>{a?.district ?? "—"}</td>{groupCol ? <td>{r.customer.partner?.name ?? company}</td> : null}<td className="small">{r.note ?? ""}</td><td>{r.customer.workOrders[0]?.service.name ?? "—"}</td></tr>; })}
          </Table>
        )}
      </Card>
    );
  } else if (liste === "tahsilat" && show.money) {
    const rows = await dashPayments(p);
    detail = (
      <Card title={`${LIST_TITLE.tahsilat} · ${p.label}`} right={can(u, "finance.receivables") ? <Link className="btn sm" href="/finans/alacaklar">Alacaklar</Link> : null}>
        {rows.length === 0 ? <Empty>Bu dönemde tahsilat yok.</Empty> : (
          <Table head={["Tarih", "Kayıt", "Müşteri", "Şekil", "Tutar"]}>
            {rows.map((x) => <tr key={x.id}><td>{dt(x.createdAt)}</td><td>{x.workOrder ? <Link href={`/is-emirleri/${x.workOrder.id}`}>Servis #{x.workOrder.orderNo}</Link> : x.sale ? <Link href={`/satis/${x.sale.id}`}>Satış #{x.sale.saleNo}</Link> : x.customerId ? <Link href={`/musteriler/${x.customerId}/cari`}>Cari tahsilat</Link> : "—"}</td><td>{x.workOrder?.customer.name ?? x.sale?.customer?.name ?? "—"}</td><td>{PAY_LABEL[x.method] ?? x.method}</td><td className="r">{tl(x.amount)}</td></tr>)}
          </Table>
        )}
      </Card>
    );
  } else if (liste === "alacak") {
    detail = (
      <Card title="Müşteri alacakları" right={<Link className="btn sm" href="/finans/alacaklar">Alacaklar sayfası</Link>}>
        {woRows.length + saleRows.length === 0 ? <Empty>Açık alacak yok.</Empty> : (
          <Table head={["Kayıt", "Müşteri", "Servis türü / satış", "Tarih", "Kalan"]}>
            {woRows.slice(0, 20).map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>Servis #{w.orderNo}</Link></td><td>{w.customer.name}</td><td>{w.service.name}</td><td>{d(w.doneAt)}</td><td className="r">{tl(w.remaining)}</td></tr>)}
            {saleRows.slice(0, 20).map((x) => <tr key={x.id}><td><Link href={`/satis/${x.id}`}>Satış #{x.saleNo}</Link></td><td>{x.customer?.name ?? "Peşin müşteri"}</td><td>Ürün satışı</td><td>{d(x.createdAt)}</td><td className="r">{tl(x.remaining)}</td></tr>)}
          </Table>
        )}
      </Card>
    );
  }

  const woTitle = dashWo ? (`${LIST_TITLE[woKey!]} · ${p.label}`) : "Son servisler";
  const pq = personel ? `personel=${personel}` : "";
  const woAll = (woKey === "acil" ? "/is-emirleri/acil" : woKey === "tamamlanan" ? "/is-emirleri/biten" : woKey === "bekleyen" ? "/is-emirleri/bekleyen" : "/is-emirleri/tum?sira=oncelik") + (pq ? (woKey === "servis" || woKey === "is" ? "&" : "?") + pq : "");
  const woExcel = woKey === "bekleyen" || woKey === "acil" ? `/is-emirleri/disa-aktar?liste=${woKey}${pq ? "&" + pq : ""}` : !dashWo ? excelHref : null;
  const staffName = personel === "NONE" ? "Atanmamış (merkez)" : staff.find((x) => x.id === personel)?.name;
  const woTitleFull = staffName && dashWo ? `${woTitle} · ${staffName}` : woTitle;
  return (
    <>
      <PageHead title="Operasyon Merkezi" sub={`Hoş geldiniz, ${u.name}`}>
        {can(u, "customers.edit") ? <Link className="btn" href="/musteriler/yeni">Müşteri ekle</Link> : null}
        {can(u, "finance.receivables") ? <Link className="btn" href="/finans/alacaklar">Tahsilat al</Link> : null}
        {can(u, "stock.manage") ? <Link className="btn" href="/stok">Stok transferi yap</Link> : null}
        {can(u, "workorders.create") ? <Link className="btn primary" href="/is-emirleri/yeni">Servis aç</Link> : null}
      </PageHead>
      {partners.length ? (
        <div className="tabs">
          <Link href={home({ grup: null })} className={!grup ? "on" : ""}>Tümü</Link>
          <Link href={home({ grup: "firma" })} className={grup === "firma" ? "on" : ""}>{company} servisleri</Link>
          {partners.map((x) => <Link key={x.id} href={home({ grup: x.id })} className={grup === x.id ? "on" : ""}>{x.name}</Link>)}
        </div>
      ) : null}
      {/* [Müşteri isteği, 2026-12-22] Dönem sekmeleri, yıl seçimi, iki tarih arası ve personel tek satırda */}
      <div className="dash-donem">
        <div className="tabs">
          {DONEM.map(([key, label]) => <Link key={key} href={home({ donem: key, liste })} className={p.key === key ? "on" : ""}>{label}</Link>)}
          <form action="/" method="get" className="dash-yil">
            <input type="hidden" name="donem" value="yil" />
            {hidden(["grup", "liste", "personel"])}
            <AutoSubmitSelect name="yil" defaultValue={String(p.key === "yil" ? p.yil ?? thisYear : thisYear)} aria-label="Yıl" title="Yıllık için yıl">{years.map((x) => <option key={x} value={x}>{x}</option>)}</AutoSubmitSelect>
            <noscript><button className="sm">Seç</button></noscript>
          </form>
        </div>
        <form action="/" method="get" className="dash-aralik">
          <input type="hidden" name="donem" value="aralik" />
          {hidden(["grup", "liste", "personel"])}
          <span className="small muted">Tarih aralığı</span>
          <input type="date" name="bas" defaultValue={p.bas ?? ""} aria-label="Başlangıç" required />
          <span className="muted">–</span>
          <input type="date" name="bit" defaultValue={p.bit ?? ""} aria-label="Bitiş" required />
          <button className="sm">Göster</button>
          {p.key === "aralik" ? <Link className="btn sm" href={home({ donem: "gun" })}>Temizle</Link> : null}
        </form>
        {show.jobs ? (
          <form action="/" method="get" className="dash-personel">
            <input type="hidden" name="donem" value={p.key} />
            {p.key === "aralik" ? <><input type="hidden" name="bas" value={p.bas} /><input type="hidden" name="bit" value={p.bit} /></> : null}
            {p.key === "yil" && p.yil ? <input type="hidden" name="yil" value={p.yil} /> : null}
            {hidden(["grup", "liste"])}
            <AutoSubmitSelect name="personel" defaultValue={personel ?? ""} aria-label="Personel" title="Yalnız servis kutularını ve servis listesini süzer"><option value="">Personel: hepsi</option><option value="NONE">Atanmamış (merkez)</option>{staff.map((x) => <option key={x.id} value={x.id}>{x.name}{x.isActive ? "" : " (ayrıldı)"}</option>)}</AutoSubmitSelect>
            <noscript><button className="sm">Seç</button></noscript>
          </form>
        ) : null}
        <span className="small muted dash-label">{p.label}</span>
      </div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        {show.money ? <Stat color="red" icon={<HandCoins />} label={`Toplam alacak · ${when} vadesi gelen${k.alacak.late > 0 ? ` (vadesi geçmiş: ${tl(k.alacak.late)})` : ""}`} value={tl(k.alacak.due)} href={q("alacak")} /> : null}
        {show.money ? <Stat color="orange" icon={<Wallet />} label={`Toplam borç · ${when} vadesi gelen${k.borc.late > 0 ? ` (vadesi geçmiş: ${tl(k.borc.late)})` : ""}`} value={tl(k.borc.due)} href={q("borc")} /> : null}
        {show.cheque ? <Stat color="purple" icon={<FileText />} label={`Çek / senet · ${when} vadesi gelen ${k.cek.cnt} evrak · ödenecek ${tl(k.cek.outSum)}`} value={tl(k.cek.inSum)} href={q("cek")} /> : null}
        {show.money ? <Stat color="green" icon={<Banknote />} label={`Tahsilat · ${k.tahsilat.cnt} işlem`} value={tl(k.tahsilat.sum)} href={q("tahsilat")} /> : null}
        {show.jobs ? <Stat color="yellow" icon={<Wrench />} label={`Bekleyen servisler · ${when} planlı ya da açılan`} value={k.bekleyen} href={q("bekleyen")} /> : null}
        {show.jobs ? <Stat color="purple" icon={<UserCheck />} label={`Atanan servis işleri · ${when} planlı ya da açılan`} value={k.atanan} href={q("atanan")} /> : null}
        {show.jobs ? <Stat color="red" icon={<Siren />} label={`Acil servis işleri · ${when} açılan`} value={k.acil} href={q("acil")} /> : null}
        {show.jobs ? <Stat color="aqua" icon={<CircleCheck />} label={`Biten servisler · ${when} biten`} value={k.tamamlanan} href={q("tamamlanan")} /> : null}
        {show.bakim ? <Stat color="blue" icon={<CalendarClock />} label={`Periyodik servis bakım · ${when} bakımı gelen`} value={k.bakim} href={q("bakim")} /> : null}
      </div>

      {detail ?? (
        <Card title={woTitleFull} right={<span className="actions">{liste && liste !== "bekleyen" ? <Link className="btn sm" href={home()}>Bekleyenlere dön</Link> : null}{woExcel && can(u, "workorders.export") ? <a className="btn sm" href={woExcel}>Excel</a> : null}<Link className="btn sm" href={dashWo ? woAll : "/is-emirleri/tum"}>Tümü</Link></span>}>
          {last.length === 0 ? <Empty>{woKey === "bekleyen" ? "Bekleyen servis yok." : woKey === "acil" ? "Acil servis işi yok." : dashWo ? "Bu dönem için servis yok." : "Henüz servis yok."}</Empty> : (
            <Table head={["Servis no", "Müşteri", "Servis türü", "İlçe", ...(groupCol ? ["Grup"] : []), "Öncelik", woKey === "tamamlanan" ? "Bitiş" : "Planlanan", "Personel", "Durum", "Tutar", ""]}>
              {last.map((w) => (
                <tr key={w.id}>
                  <td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td>
                  <td>{w.customer.name}</td><td>{w.service.name}</td><td>{w.address?.district ?? "—"}</td>{groupCol ? <td>{w.partner?.name ?? company}</td> : null}
                  <td>{can(u, "workorders.edit") && ["CENTER", "ASSIGNED", "POSTPONED"].includes(w.status) ? (
                    <form action={setWorkOrderPriority} className="inline"><input type="hidden" name="id" value={w.id} /><input type="hidden" name="priority" value={isAcil(w.priority) ? "NORMAL" : "ACIL"} />
                      {isAcil(w.priority) ? <Badge kind="CANCELLED">Acil</Badge> : null}<Submit className={isAcil(w.priority) ? "sm" : "sm danger"}>{isAcil(w.priority) ? "Acil değil" : "Acil yap"}</Submit>
                    </form>
                  ) : isAcil(w.priority) ? <Badge kind="CANCELLED">Acil</Badge> : "—"}</td>
                  <td>{woKey === "tamamlanan" ? d(w.doneAt ?? w.completedAt) : d(w.scheduledAt)}</td>
                  <td>{can(u, "workorders.assign") && ["CENTER", "ASSIGNED", "POSTPONED"].includes(w.status) ? (
                    <form action={assignWorkOrder} className="inline">
                      <input type="hidden" name="id" value={w.id} />
                      <select name="technicianId" defaultValue={w.technicianId ?? ""}><option value="">Personel ata</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                      <Submit className="sm">Ata</Submit>
                    </form>
                  ) : w.technician?.name ?? "—"}</td>
                  <td><WoBadge status={w.status} /></td><td className="r">{tl(w.totalAmount)}</td>
                  <td><Link className="btn sm" href={`/is-emirleri/${w.id}`}>Detay</Link></td>
                </tr>
              ))}
            </Table>
          )}
          {dashWo && last.length >= 100 ? <p className="small muted">İlk 100 servis gösteriliyor.</p> : null}
        </Card>
      )}

      {can(u, "ceksenet.view", "ceksenet.manage") ? <ChequeDueCard /> : null}
      {can(u, "finance.allCash") ? <CardDueCard /> : null}
        <Card title="Kasa özeti" right={<Link className="btn sm" href="/finans/kasalar">Kasalar</Link>}>
          <div className="kv">
            {partnerView ? null : <><div>Merkez kasa</div><div>{tl(sumType("CENTER"))}</div><div>Personeldeki nakit</div><div>{tl(sumType("TECHNICIAN"))}</div></>}
            {!FEATURES.partner || grup === "firma" ? null : <><div>{partnerView ? `${partnerName} kasası` : "Partner kasaları"}</div><div>{tl(sumType("PARTNER"))}</div></>}
            <div>Tahsil edilecek (servis / satış)</div><div><Link href={home({ liste: "alacak" })}>{tl(recTotal)}</Link></div>
          </div>
          <h3 style={{ marginTop: 12 }}>Son stok hareketleri</h3>
          {moves.length === 0 ? <Empty>Stok hareketi yok.</Empty> : moves.map((m) => (
            <div key={m.id} className="small">{m.product.name} · {n(m.quantity) >= 0 ? "Giriş" : "Çıkış"} · {m.warehouse.name} · {dt(m.createdAt)} · <b>{qty(m.quantity)}</b></div>
          ))}
        </Card>
      <TodayTasks u={u} />
    </>
  );
}
