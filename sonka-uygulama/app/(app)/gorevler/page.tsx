import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sellers } from "@/lib/wo";
import { dayBounds, TASK_TABS, tabWhere, taskBaseWhere, type TaskFilter } from "@/lib/taskQuery";
import { PageHead, Card, Empty } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { TaskForm } from "./task-form";
import { TaskCard, TASK_RESULT, TASK_SOURCE } from "./task-card";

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
      <PageHead title="Görevlerim" sub="Kimi, ne zaman, ne için arayacağınızı takip edin. Periyodik bakımdan açılan arama görevleri de burada.">
        {can(u, "tasks.export") ? <a className="btn" href={`/gorevler/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel</a> : null}
      </PageHead>

      <details className="card" open={!!sp.yeni || !!sp.mq || !!sp.customerId}>
        <summary><b>Yeni görev</b></summary>
        <p className="small muted">Müşteri seçmeden de görev ekleyebilirsiniz.</p>
        <CustomerPick path="/gorevler" q={sp.mq} keep={{ yeni: "1" }} />
        {customer ? <p className="small">Seçilen müşteri: <b>{customer.name}</b> · <Link href="/gorevler?yeni=1">Kaldır</Link></p> : null}
        <div style={{ marginTop: 8 }}><TaskForm customerId={customer?.id} users={assignees} meId={u.id} canAll={all} /></div>
      </details>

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
