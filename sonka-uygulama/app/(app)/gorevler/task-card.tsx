import Link from "next/link";
import type { Customer, Task, TaskActivity, User } from "@prisma/client";
import { dt, showPhone } from "@/lib/format";
import { Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteTask, logTaskCall, reopenTask } from "@/app/actions/tasks";

export const TASK_RESULT: Record<string, string> = {
  GORUSULDU: "Görüşüldü", ULASILAMADI: "Ulaşılamadı / açmadı", MESGUL: "Meşgul, tekrar aranacak",
  DUSUNECEK: "Düşünecek", OLUMLU: "Olumlu (iş/satış)", OLUMSUZ: "Olumsuz / istemiyor",
};
export const TASK_SOURCE: Record<string, string> = { MANUAL: "Elle eklenen", MAINTENANCE: "Periyodik bakımdan", LEAD_APPOINTMENT: "Potansiyel müşteri randevusu" };

/** "Görüşmeyi kaydet": sonuç + not, Kaydet ve bitir ya da ertele */
export function CallForm({ id }: { id: string }) {
  return (
    <form action={logTaskCall} className="inline">
      <input type="hidden" name="id" value={id} />
      <select name="result" defaultValue="" aria-label="Görüşme nasıl geçti?">
        <option value="">Görüşme nasıl geçti?</option>
        {Object.entries(TASK_RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <input name="note" placeholder="Not" />
      <Submit name="do" value="finish" className="sm primary">Kaydet ve bitir</Submit>
      <Submit name="do" value="p1" className="sm">Yarın</Submit>
      <Submit name="do" value="p2" className="sm">2 gün sonra</Submit>
      <Submit name="do" value="p7" className="sm">1 hafta sonra</Submit>
    </form>
  );
}

type T = Task & { customer: Customer | null; assignedTo: User; activities: TaskActivity[] };

export function TaskCard({ t, showAssignee, late }: { t: T; showAssignee?: boolean; late?: boolean }) {
  const last = t.activities[0];
  return (
    <div className="card" style={late ? { borderLeft: "4px solid var(--bad)" } : undefined}>
      <div className="row-between">
        <span><b>{t.title}</b> · {dt(t.dueAt)}{showAssignee ? ` · ${t.assignedTo.name}` : ""}</span>
        <span className="actions">
          {t.source !== "MANUAL" ? <Badge>{TASK_SOURCE[t.source]}</Badge> : null}
          {t.status === "DONE" ? <Badge kind="COMPLETED">Tamamlandı</Badge> : t.status === "CANCELLED" ? <Badge kind="CANCELLED">Silindi</Badge> : null}
          <Link className="btn sm" href={`/gorevler/${t.id}`}>Detay / düzenle</Link>
        </span>
      </div>
      {t.customer ? (
        <div className="small">
          <Link href={`/musteriler/${t.customer.id}`}>{t.customer.name}</Link>
          {t.customer.phone ? <> · <a href={`tel:0${t.customer.phone}`}>{showPhone(t.customer.phone)}</a></> : null}
        </div>
      ) : null}
      {t.note ? <div className="small muted">{t.note}</div> : null}
      {last ? <div className="small muted">Son görüşme: {last.result ? TASK_RESULT[last.result] : "Not"}{last.note ? ` · ${last.note}` : ""} · {dt(last.createdAt)}</div> : null}
      {t.status === "OPEN" ? (
        <div className="actions" style={{ marginTop: 6 }}>
          <CallForm id={t.id} />
          <form action={logTaskCall}><input type="hidden" name="id" value={t.id} /><Submit name="do" value="plus1" className="sm">+1 gün</Submit></form>
          <form action={deleteTask}><input type="hidden" name="id" value={t.id} /><Submit className="sm" confirm="Görev silinsin mi?">Sil</Submit></form>
        </div>
      ) : (
        <form action={reopenTask} style={{ marginTop: 6 }}><input type="hidden" name="id" value={t.id} /><Submit className="sm">Yeniden aç</Submit></form>
      )}
    </div>
  );
}
