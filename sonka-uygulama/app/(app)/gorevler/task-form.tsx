import { createTask } from "@/app/actions/tasks";
import { Submit, QuickDateTime } from "@/components/client";
import { KeepForm } from "@/components/keep-form";

export const TASK_TITLES = ["Müşteriyi tekrar ara", "Bakım için ara", "Teklif için ara", "Tahsilat için ara", "Memnuniyet araması"];

function tomorrow10() {
  const t = new Date(Date.now() + 86400000);
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
  return `${day}T10:00`;
}

/** Müşteri kartındaki ve Görevlerim'deki "Görev ekle" formu */
export function TaskForm({ customerId, users, meId, canAll = true }: { customerId?: string; users: { id: string; name: string }[]; meId: string; canAll?: boolean }) {
  return (
    <KeepForm action={createTask} className="inline" data-offline="task">
      {customerId ? <input type="hidden" name="customerId" value={customerId} /> : null}
      <label className="f">Ne yapılacak<input name="title" list="dl-gorev" required placeholder="Müşteriyi tekrar ara" /></label>
      <label className="f">Ne zaman<QuickDateTime name="dueAt" defaultValue={tomorrow10()} /></label>
      <label className="f">Kime
        <select name="assignedToId" defaultValue={meId}>
          {(canAll ? users : users.filter((x) => x.id === meId)).map((x) => <option key={x.id} value={x.id}>{x.id === meId ? `${x.name} (ben)` : x.name}</option>)}
        </select>
      </label>
      <label className="f">Not<input name="note" /></label>
      <Submit>Görevi ekle</Submit>
      <datalist id="dl-gorev">{TASK_TITLES.map((t) => <option key={t} value={t} />)}</datalist>
    </KeepForm>
  );
}
