import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sellers } from "@/lib/wo";
import { dayBounds, TASK_TABS, tabWhere, taskBaseWhere, type TaskFilter } from "@/lib/taskQuery";
import { PageHead, Card, Empty } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { TaskForm } from "./task-form";
import { TaskCard, TASK_RESULT, TASK_SOURCE } from "./task-card";
import { QuickDateTime, Submit } from "@/components/client";
import { createReminder, deleteReminder, finishReminder, snoozeReminder } from "@/app/actions/reminders";

type SP = TaskFilter & { mq?: string; customerId?: string; yeni?: string };
const include = { customer: true, assignedTo: true, activities: { orderBy: { createdAt: "desc" as const }, take: 1 } };

export default async function Gorevler({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("tasks.own", "tasks.all");
  const sp = await searchParams;
  const durum = sp.durum ?? "";
  const base = taskBaseWhere(u, sp);
  const all = can(u, "tasks.all");
  const showAssignee = all && sp.kim !== undefined && sp.kim !== "me" && sp.kim !== "";
  const { start, end } = dayBounds();
  const [users, assignees, counts, customer] = await Promise.all([
    db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    sellers([u.id]),
    Promise.all(TASK_TABS.map((t) => (t.counted ? db.task.count({ where: { ...base, ...tabWhere(t.key) } }) : Promise.resolve(null)))),
    sp.customerId ? db.customer.findUnique({ where: { id: sp.customerId }, select: { id: true, name: true } }) : null,
  ]);
  // hatırlatmalar: benim (herkesi gören "Herkes" ya da bir kişi seçince onlarınki)
  const remUser = all && sp.kim && sp.kim !== "me" ? (sp.kim === "all" ? undefined : sp.kim) : u.id;
  const [reminders, doneReminders] = await Promise.all([
    db.reminder.findMany({ where: { status: "OPEN", ...(remUser ? { userId: remUser } : {}) }, orderBy: { remindAt: "asc" }, take: 100, include: { user: { select: { name: true } } } }),
    db.reminder.findMany({ where: { status: "DONE", ...(remUser ? { userId: remUser } : {}) }, orderBy: { doneAt: "desc" }, take: 10, include: { user: { select: { name: true } } } }),
  ]);
  const remCustomers = await db.customer.findMany({ where: { id: { in: reminders.map((r) => r.customerId).filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const custName = new Map(remCustomers.map((c) => [c.id, c.name]));
  const fmt = (x: Date) => x.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const inHour = (() => { const t = new Date(Date.now() + 3600_000); const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(t).map((x) => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; })();
  const nowMs = Date.now();
  const keep = { durum: sp.durum, kim: sp.kim, q: sp.q, kaynak: sp.kaynak, sonuc: sp.sonuc, bas: sp.bas, bit: sp.bit };
  const qs = (k: string) => {
    const p = new URLSearchParams(Object.entries({ ...keep, durum: k }).filter(([, v]) => v) as [string, string][]);
    return `/gorevler${p.toString() ? "?" + p.toString() : ""}`;
  };
  const exportQs = new URLSearchParams(Object.entries(keep).filter(([, v]) => v) as [string, string][]).toString();

  let body: React.ReactNode;
  if (!durum) {
    const [late, today, upcoming] = await Promise.all([
      db.task.findMany({ where: { ...base, status: "OPEN", dueAt: { lt: start } }, orderBy: { dueAt: "asc" }, include }),
      db.task.findMany({ where: { ...base, status: "OPEN", dueAt: { gte: start, lte: end } }, orderBy: { dueAt: "asc" }, include }),
      db.task.findMany({ where: { ...base, status: "OPEN", dueAt: { gt: end } }, orderBy: { dueAt: "asc" }, take: 50, include }),
    ]);
    body = (
      <>
        {late.length ? <Card title={`Gecikenler (${late.length})`}><div className="cards">{late.map((t) => <TaskCard key={t.id} t={t} late showAssignee={showAssignee} />)}</div></Card> : null}
        <Card title={`Bugün (${today.length})`}>{today.length === 0 ? <Empty>Bugün için görev yok. 🎉</Empty> : <div className="cards">{today.map((t) => <TaskCard key={t.id} t={t} showAssignee={showAssignee} />)}</div>}</Card>
        <Card title={`Yaklaşanlar (${upcoming.length})`}>{upcoming.length === 0 ? <Empty>Yaklaşan görev yok.</Empty> : <div className="cards">{upcoming.map((t) => <TaskCard key={t.id} t={t} showAssignee={showAssignee} />)}</div>}</Card>
      </>
    );
  } else {
    const rows = await db.task.findMany({
      where: { ...base, ...tabWhere(durum) },
      orderBy: durum === "DONE" ? { completedAt: "desc" } : { dueAt: "asc" }, take: 100, include,
    });
    body = <Card>{rows.length === 0 ? <Empty>Bu listede görev yok.</Empty> : <div className="cards">{rows.map((t) => <TaskCard key={t.id} t={t} late={t.status === "OPEN" && t.dueAt < start} showAssignee={showAssignee} />)}</div>}</Card>;
  }

  return (
    <>
      <PageHead title="Görevler ve hatırlatmalar" sub="Kimi, ne zaman, ne için arayacağınızı takip edin; hatırlatma ekleyin, zamanı gelince ekranda uyarı çıkar. Bakımdan açılan arama görevleri de burada.">
        {can(u, "tasks.export") ? <a className="btn" href={`/gorevler/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel</a> : null}
      </PageHead>

      <details className="card" open={!!sp.yeni || !!sp.mq || !!sp.customerId}>
        <summary><b>Yeni görev</b></summary>
        <p className="small muted">Müşteri seçmeden de görev ekleyebilirsiniz.</p>
        <CustomerPick path="/gorevler" q={sp.mq} keep={{ yeni: "1" }} />
        {customer ? <p className="small">Seçilen müşteri: <b>{customer.name}</b> · <Link href="/gorevler?yeni=1">Kaldır</Link></p> : null}
        <div style={{ marginTop: 8 }}><TaskForm customerId={customer?.id} users={assignees} meId={u.id} canAll={all} /></div>
      </details>

      <details className="card" id="hatirlatma">
        <summary><b>Yeni hatırlatma</b></summary>
        <p className="small muted">Tarih ve saat gelince, uygulama açıksa ekranın sağ üstünde uyarı çıkar (izin verildiyse tarayıcı bildirimi de). &quot;Tamam&quot; ile kapanır, ertelenebilir.</p>
        <form action={createReminder} className="inline" style={{ flexWrap: "wrap" }}>
          {customer ? <input type="hidden" name="customerId" value={customer.id} /> : null}
          <label className="f">Neyi hatırlatalım<input name="title" required maxLength={200} placeholder="Teklifi gönder" /></label>
          <label className="f">Ne zaman<QuickDateTime name="remindAt" defaultValue={inHour} /></label>
          {all ? (
            <label className="f">Kime
              <select name="userId" defaultValue={u.id}>{users.map((x) => <option key={x.id} value={x.id}>{x.id === u.id ? `${x.name} (ben)` : x.name}</option>)}</select>
            </label>
          ) : null}
          <label className="f">Not<input name="note" maxLength={500} /></label>
          <Submit>Hatırlatma ekle</Submit>
        </form>
        {customer ? <p className="small">Hatırlatma <b>{customer.name}</b> müşterisine bağlanır.</p> : null}
      </details>

      {reminders.length || doneReminders.length ? (
        <Card title={`Hatırlatmalar (${reminders.length})`}>
          {reminders.length === 0 ? <Empty>Açık hatırlatma yok.</Empty> : (
            <div className="cards">
              {reminders.map((r) => (
                <div key={r.id} className="card" style={{ margin: 0 }}>
                  <div><b>{r.title}</b>{r.remindAt.getTime() <= nowMs ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>Zamanı geldi</span> : null}</div>
                  <div className="small muted">{fmt(r.remindAt)}{remUser !== u.id || r.userId !== u.id ? ` · ${r.user.name}` : ""}{r.customerId ? <> · <Link href={`/musteriler/${r.customerId}`}>{custName.get(r.customerId) ?? "müşteri"}</Link></> : null}</div>
                  {r.note ? <div className="small">{r.note}</div> : null}
                  <div className="inline" style={{ marginTop: 6, flexWrap: "wrap" }}>
                    <form action={finishReminder}><input type="hidden" name="id" value={r.id} /><Submit className="sm primary">Tamam</Submit></form>
                    <form action={snoozeReminder}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="min" value="60" /><Submit className="sm">1 saat ertele</Submit></form>
                    <form action={deleteReminder}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm="Hatırlatma silinsin mi?">Sil</Submit></form>
                  </div>
                </div>
              ))}
            </div>
          )}
          {doneReminders.length ? (
            <details style={{ marginTop: 8 }}><summary className="small">Son kapatılanlar</summary>
              <div className="small">{doneReminders.map((r) => <div key={r.id}>{r.title} · {fmt(r.remindAt)}{r.doneAt ? ` · kapatıldı ${fmt(r.doneAt)}` : ""}</div>)}</div>
            </details>
          ) : null}
        </Card>
      ) : null}

      <div className="tabs">
        {TASK_TABS.map((t, i) => (
          <Link key={t.key} href={qs(t.key)} className={durum === t.key ? "on" : ""}>{t.label}{counts[i] != null ? <span className="count">{counts[i]}</span> : null}</Link>
        ))}
      </div>

      <form className="inline" action="/gorevler" style={{ marginBottom: 10 }}>
        {durum ? <input type="hidden" name="durum" value={durum} /> : null}
        {all ? (
          <label className="f">Kimin görevleri
            <select name="kim" defaultValue={sp.kim ?? "me"}>
              <option value="me">Benim görevlerim</option>
              <option value="all">Herkes</option>
              {users.filter((x) => x.id !== u.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        ) : null}
        <input name="q" defaultValue={sp.q} placeholder="Müşteri, telefon, görev, not..." style={{ minWidth: 260 }} />
        <details>
          <summary>Gelişmiş filtre (tarih, kaynak, görüşme sonucu)</summary>
          <div className="inline">
            <label className="f">Kaynak<select name="kaynak" defaultValue={sp.kaynak ?? ""}><option value="">Tümü</option>{Object.entries(TASK_SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="f">Görüşme sonucu<select name="sonuc" defaultValue={sp.sonuc ?? ""}><option value="">Tümü</option>{Object.entries(TASK_RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
            <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
          </div>
        </details>
        <button className="primary">Ara</button>
        <Link className="btn" href="/gorevler">Filtreyi temizle</Link>
      </form>

      {body}
    </>
  );
}
