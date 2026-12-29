import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sellers } from "@/lib/wo";
import { dt, isoDate, showPhone } from "@/lib/format";
import { PageHead, Card, Empty, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { addressLine } from "@/components/address";
import { reopenTask, updateTask, deleteTask } from "@/app/actions/tasks";
import { CallForm, TASK_RESULT, TASK_SOURCE } from "../task-card";
import { KeepForm } from "@/components/keep-form";

function local(dtv: Date) {
  const p = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(dtv);
  return p.replace(" ", "T");
}

export default async function GorevDetay({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("tasks.own", "tasks.all");
  const { id } = await params;
  const t = await db.task.findUnique({
    where: { id },
    include: { customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } }, assignedTo: true, createdBy: true, activities: { orderBy: { createdAt: "desc" } } },
  });
  if (!t) notFound();
  const mine = t.assignedToId === u.id || t.createdById === u.id;
  if (!mine && !can(u, "tasks.all")) notFound();
  const users = await db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const actUsers = new Map(users.map((x) => [x.id, x.name]));
  const assignees = await sellers([u.id, t.assignedToId]);
  const canAll = can(u, "tasks.all");

  return (
    <>
      <PageHead title={t.title} sub={`${dt(t.dueAt)} · ${t.assignedTo.name} · ${TASK_SOURCE[t.source]}`}>
        {t.status === "DONE" ? <Badge kind="COMPLETED">Tamamlandı</Badge> : t.status === "CANCELLED" ? <Badge kind="CANCELLED">Silindi</Badge> : null}
        {t.customer ? <Link className="btn" href={`/musteriler/${t.customer.id}`}>Müşteri kartı</Link> : null}
        <Link className="btn" href={`/takvim?g=gun&t=${isoDate(t.dueAt)}`}>Takvim</Link>
      </PageHead>

      <div className="grid g2">
        <Card title="Müşteri bilgileri">
          {t.customer ? (
            <div className="kv">
              <div>Ad</div><div><Link href={`/musteriler/${t.customer.id}`}>{t.customer.name}</Link></div>
              <div>Telefon</div><div>{t.customer.phone ? <a href={`tel:0${t.customer.phone}`}>{showPhone(t.customer.phone)}</a> : "—"}</div>
              <div>Adres</div><div>{addressLine(t.customer.addresses[0])}</div>
            </div>
          ) : <Empty>Bu görev bir müşteriye bağlı değil.</Empty>}
          {t.note ? <p className="small" style={{ marginTop: 8 }}>{t.note}</p> : null}
          <p className="small muted">Ekleyen: {t.createdBy.name} · {dt(t.createdAt)}</p>
        </Card>
        <Card title="Görüşmeyi kaydet">
          {t.status === "OPEN" ? <CallForm id={t.id} /> : (
            <KeepForm action={reopenTask}><input type="hidden" name="id" value={t.id} /><Submit>Yeniden aç</Submit></KeepForm>
          )}
        </Card>
      </div>

      <Card title="Görüşme ve işlem geçmişi">
        {t.activities.length === 0 ? <Empty>Henüz görüşme kaydı yok.</Empty> : t.activities.map((a) => (
          <div key={a.id} className="small">{dt(a.createdAt)} · {actUsers.get(a.userId) ?? "—"} · <b>{a.result ? TASK_RESULT[a.result] : "Not"}</b>{a.note ? ` · ${a.note}` : ""}{a.postponedTo ? ` · ertelendi: ${dt(a.postponedTo)}` : ""}</div>
        ))}
        {t.completedAt ? <div className="small">{dt(t.completedAt)} · Tamamlandı</div> : null}
      </Card>

      {t.status === "OPEN" ? (
        <Card title="Görevi düzenle">
          <KeepForm action={updateTask} className="inline">
            <input type="hidden" name="id" value={t.id} />
            <label className="f">Ne yapılacak<input name="title" required defaultValue={t.title} /></label>
            <label className="f">Ne zaman<input type="datetime-local" name="dueAt" required defaultValue={local(t.dueAt)} /></label>
            <label className="f">Kime
              <select name="assignedToId" defaultValue={t.assignedToId} disabled={!canAll}>
                {assignees.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
            <label className="f">Açıklama<input name="note" defaultValue={t.note ?? ""} /></label>
            <Submit className="primary">Kaydet</Submit>
          </KeepForm>
          <KeepForm action={deleteTask} style={{ marginTop: 10 }}><input type="hidden" name="id" value={t.id} /><Submit className="sm danger" confirm="Görev silinsin mi?">Sil</Submit></KeepForm>
        </Card>
      ) : null}
    </>
  );
}
