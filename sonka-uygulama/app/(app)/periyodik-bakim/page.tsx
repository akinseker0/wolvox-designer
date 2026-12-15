import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { addMonths, d, isoDate, showPhone } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { bounds, MAINT_DURUM, MAINT_RESULT, maintInclude, maintWhereExact, maintSmsTargets, MAINT_SMS_MAX, type MaintFilter } from "@/lib/maintQuery";
import { PageHead, Card, Stat, Table, Empty } from "@/components/ui";
import { CalendarX, CalendarClock, CalendarCheck } from "lucide-react";
import { AutoSubmitDate, Submit } from "@/components/client";
import { SmsText } from "@/components/sms-text";
import { BASIC_VARS, D_MAINT_SMS } from "@/lib/pbx";
import { CustomerPick } from "@/components/customer-pick";
import { addReminder, changeReminderDate, sendMaintenanceSms } from "@/app/actions/maintenance";

type SP = MaintFilter & { mq?: string; customerId?: string; ekle?: string; adet?: string };
type Row = Prisma.MaintenanceReminderGetPayload<{ include: typeof maintInclude }>;

export default async function PeriyodikBakim({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("maintenance.manage");
  const sp = await searchParams;
  const { today, in30 } = bounds();
  const where = await maintWhereExact(sp);
  const own = { customer: { deletedAt: null, partnerId: null } };
  const single = ["DONUSEN", "KAPALI", "TUMU", "SONRA"].includes(sp.durum ?? "");
  const lim = Math.min(3000, Math.max(300, Math.floor(Number(sp.adet) / 300) * 300 || 300));
  const nearWhere: Prisma.MaintenanceReminderWhereInput = { AND: [where, { dueDate: { lte: in30 } }] };
  const farWhere: Prisma.MaintenanceReminderWhereInput = single ? where : { AND: [where, { dueDate: { gt: in30 } }] };
  const [company, late, month, openAll, near, far, districts, picked] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    db.maintenanceReminder.count({ where: { ...own, status: "OPEN", dueDate: { lt: today } } }),
    db.maintenanceReminder.count({ where: { ...own, status: "OPEN", dueDate: { gte: today, lte: in30 } } }),
    db.maintenanceReminder.count({ where: { ...own, status: "OPEN" } }),
    single ? Promise.resolve([] as Row[]) : db.maintenanceReminder.findMany({ where: nearWhere, orderBy: { dueDate: "asc" }, take: lim, include: maintInclude }),
    db.maintenanceReminder.findMany({ where: farWhere, orderBy: { dueDate: "asc" }, take: lim, include: maintInclude }),
    db.customerAddress.findMany({ where: { deletedAt: null, customer: { partnerId: null } }, distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
    sp.customerId ? db.customer.findUnique({ where: { id: sp.customerId }, include: { addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } } } }) : null,
  ]);
  const [nearTotal, farTotal] = await Promise.all([single ? 0 : db.maintenanceReminder.count({ where: nearWhere }), db.maintenanceReminder.count({ where: farWhere })]);
  const canSms = can(u, "sms.send");
  const [maintSms, smsTemplates] = canSms ? await Promise.all([db.maintenanceSmsSetting.findFirst(), db.smsTemplate.findMany({ orderBy: { title: "asc" }, select: { title: true, body: true } })]) : [null, []];
  const keep = Object.fromEntries(Object.entries({ durum: sp.durum, bas: sp.bas, bit: sp.bit, ilce: sp.ilce, not: sp.not, plan: sp.plan, q: sp.q }).filter(([, v]) => v)) as Record<string, string>;
  const sms = canSms ? await maintSmsTargets(keep) : null;
  const smsCount = sms?.targets.length ?? 0;
  const exportQs = new URLSearchParams(keep).toString();
  const more = (shown: number, total: number) => (
    <p className="small muted" style={{ marginTop: 6 }}>
      {total} kaydın {shown} tanesi gösteriliyor.
      {total > shown && lim < 3000 ? <> <Link href={`/periyodik-bakim?${new URLSearchParams({ ...keep, adet: String(lim + 300) })}`}>300 kayıt daha göster</Link></> : null}
      {total > shown && lim >= 3000 ? " Tamamı için Excel'e aktarın ya da süzgeci daraltın." : null}
    </p>
  );
  const canEdit = true;

  const table = (rows: Row[], empty: string) => rows.length === 0 ? <Empty>{empty}</Empty> : (
    <Table sort head={["Tarih", "Ad Soyad", "Telefon", "İl", "İlçe", "Müşteri grubu", "Açıklama", "Son yapılan işlem", ""]}>
      {rows.map((r) => {
        const a = r.address ?? r.customer.addresses[0];
        const last = r.customer.workOrders[0];
        const note = r.callNotes[0];
        const msg = `Merhaba ${r.customer.name}, ${company} olarak cihazınızın periyodik bakım zamanı geldi. Uygun olduğunuz bir gün için bize dönüş yapabilirsiniz.`;
        return (
          <tr key={r.id}>
            <td>{r.status === "OPEN" && canEdit ? (
              <form action={changeReminderDate}><input type="hidden" name="id" value={r.id} /><AutoSubmitDate name="dueDate" defaultValue={isoDate(r.dueDate)} style={r.dueDate < today ? { color: "var(--bad)" } : undefined} /></form>
            ) : <>{d(r.dueDate)} <span className="small muted">{r.status === "CONVERTED" ? "İş emrine dönüştü" : r.status === "CANCELLED" ? "Kapatıldı" : ""}</span></>}</td>
            <td><Link href={`/musteriler/${r.customerId}`}>{r.customer.name}</Link></td>
            <td>{showPhone(r.customer.phone)}{r.customer.phone ? <> <a className="small" target="_blank" rel="noreferrer" href={`https://wa.me/90${r.customer.phone}?text=${encodeURIComponent(msg)}`}>WhatsApp</a>{canSms && /^5\d{9}$/.test(r.customer.phone) ? <> <Link className="small" href={`/musteriler/${r.customerId}?sms=${r.id}#sms`}>SMS</Link></> : null}</> : null}</td>
            <td>{a?.city ?? "—"}</td><td>{a?.district ?? "—"}</td><td>{company}</td>
            <td className="small">{r.device ? <div><Link href={`/musteriler/cihaz/${r.device.id}`}>{r.device.label}</Link></div> : null}{r.contract ? <div><Link href={`/periyodik-bakim/sozlesmeler/${r.contract.id}`}>Sözleşme {r.contract.contractNo}</Link></div> : null}{r.note ?? ""}{note ? <div className="muted">{MAINT_RESULT[note.result]}{note.note ? `: ${note.note}` : ""}</div> : null}{r.lastSmsAt ? <div className="muted">SMS: {d(r.lastSmsAt)}</div> : null}</td>
            <td className="small">{last ? `${last.service.name} · ${d(last.doneAt)}` : "—"}</td>
            <td><Link className="btn sm" href={`/musteriler/${r.customerId}#periyodik-bakim`}>Detay</Link></td>
          </tr>
        );
      })}
    </Table>
  );

  return (
    <>
      <PageHead title="Periyodik bakım" sub="Montaj, nakil ve periyodik bakım işlerinden ve bakım sözleşmelerinden sonra otomatik açılır. Yalnız kendi müşterilerimiz. Görüşme notunu müşteri sayfasındaki hatırlatmaya yazın.">
        <Link className="btn" href="/periyodik-bakim/sozlesmeler">Bakım sözleşmeleri</Link>
        <Link className="btn" href="/musteriler/cihazlar?tur=filtre">Filtre değişimi</Link>
        {can(u, "maintenance.export") ? <a className="btn" href={`/periyodik-bakim/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>

      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" icon={<CalendarX />} label="Zamanı geçmiş" value={late} href="/periyodik-bakim?durum=GECMIS" />
        <Stat color="yellow" icon={<CalendarClock />} label="1 ay içinde" value={month} href="/periyodik-bakim?durum=AY" />
        <Stat color="blue" icon={<CalendarCheck />} label="Toplam açık hatırlatma" value={openAll} href="/periyodik-bakim" />
      </div>

      <details className="card" open={!!sp.ekle || !!sp.mq || !!sp.customerId}>
        <summary><b>Bakım ekle</b></summary>
        <p className="small muted">Aynı adreste açık hatırlatma varsa yenisiyle değiştirilir. Yalnız firma müşterileri.</p>
        <CustomerPick path="/periyodik-bakim" q={sp.mq} keep={{ ekle: "1" }} where={{ partnerId: null }} />
        {picked ? (
          <form action={addReminder} className="inline" style={{ marginTop: 8 }}>
            <input type="hidden" name="customerId" value={picked.id} />
            <span>Müşteri: <b>{picked.name}</b></span>
            <label className="f">Bakım tarihi<input type="date" name="dueDate" required defaultValue={isoDate(addMonths(new Date(), 6))} /></label>
            <label className="f">Adres<select name="addressId">{picked.addresses.map((a) => <option key={a.id} value={a.id}>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"} · {a.district}</option>)}</select></label>
            <label className="f">Not<input name="note" /></label>
            <Submit className="primary">Hatırlatma ekle</Submit>
          </form>
        ) : null}
      </details>

      <Card title="Detaylı arama">
        <form className="inline" action="/periyodik-bakim">
          <label className="f">Durum<select name="durum" defaultValue={sp.durum ?? ""}>{Object.entries(MAINT_DURUM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f">Bakım tarihi başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="f">bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <label className="f">İlçe<select name="ilce" defaultValue={sp.ilce ?? ""}><option value="">Tümü</option>{districts.filter((x) => x.district).map((x) => <option key={x.district!} value={x.district!}>{x.district}</option>)}</select></label>
          <label className="f">Görüşme notu<select name="not" defaultValue={sp.not ?? ""}><option value="">Tümü</option><option value="NONE">Hiç aranmamış (not yok)</option>{Object.entries(MAINT_RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f">Planlı arama<select name="plan" defaultValue={sp.plan ?? ""}><option value="">Tümü</option><option value="VAR">Tekrar arama görevi var</option><option value="YOK">Arama görevi yok</option></select></label>
          <input name="q" defaultValue={sp.q} placeholder="Ad, telefon, müşteri no, ilçe, not..." />
          <button className="primary">Ara</button>
          <Link className="btn" href="/periyodik-bakim">Temizle</Link>
        </form>
        {sms?.tooMany ? <p className="small warn">Liste {MAINT_SMS_MAX} kaydı aşıyor; toplu SMS için süzgeci daraltın.</p> : can(u, "sms.send") && smsCount > 0 ? (
          <details style={{ marginTop: 8 }}>
            <summary>Listeye SMS ({smsCount})</summary>
            <form action={sendMaintenanceSms} className="inline">
              {Object.entries(keep).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
              <div style={{ minWidth: 360, flex: 1 }}><SmsText name="text" rows={3} defaultValue={maintSms?.template ?? D_MAINT_SMS} vars={[...BASIC_VARS, "{bakimtarihi}"]} templates={smsTemplates} required /></div>
              <input type="hidden" name="expected" value={smsCount} />
              <label className="small"><input type="checkbox" name="confirm" /> {smsCount} kişiye gönderileceğini onaylıyorum</label>
              <Submit>{smsCount} kişiye gönder</Submit>
            </form>
            <p className="small muted">Metin Santral → SMS → Otomatik SMS'teki periyodik bakım metninden gelir. {"{bakimtarihi}"} her müşterinin kendi bakım tarihiyle dolar. Aynı numaraya bir kez gider.</p>
          </details>
        ) : null}
      </Card>

      {single ? (
        <Card title={MAINT_DURUM[sp.durum ?? ""]}>{table(far, "Kayıt yok.")}{far.length ? more(far.length, farTotal) : null}</Card>
      ) : (
        <>
          <Card title="Aranacaklar · 1 ay içinde ve zamanı geçenler">{table(near, "1 ay içinde bakımı gelen müşteri yok.")}{near.length ? more(near.length, nearTotal) : null}</Card>
          <Card title="Tüm periyodik bakımlar · sonraki tarihler" right={<span className="small muted">Bugün: {d(today)}</span>}>{table(far, "Kayıtlı başka hatırlatma yok.")}{far.length ? more(far.length, farTotal) : null}</Card>
        </>
      )}
    </>
  );
}
