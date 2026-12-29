import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, isoDate, showPhone } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { MAINT_CALL, pbxInfo } from "@/lib/pbx";
import { PageHead, Card, Table, Empty, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { addressLine } from "@/components/address";
import { clickToCall, maintenanceCallResult } from "@/app/actions/pbx";
import { PbxNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

type SP = { sekme?: string; ac?: string };

export default async function BakimAramalari({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("pbx.maintenanceCalls");
  const sp = await searchParams;
  const { active } = await pbxInfo();
  const today = dayStart(new Date());
  const tomorrow = addDays(today, 1);
  // Kapsam: bakım tarihine 7 gün kalan + geçmiş, kendi müşterilerimiz (partner hariç)
  const reminders = await db.maintenanceReminder.findMany({
    where: { customer: { deletedAt: null, partnerId: null }, OR: [{ status: "OPEN", dueDate: { lte: addDays(today, 7) } }, { callNotes: { some: { createdAt: { gte: today } } } }] },
    orderBy: { dueDate: "asc" },
    include: {
      customer: { select: { id: true, name: true, phone: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" }, take: 1 }, workOrders: { where: { status: { in: ["DONE", "COMPLETED"] } }, orderBy: { doneAt: "desc" }, take: 1, include: { service: { select: { name: true } } } } } },
      callNotes: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  const taskIds = reminders.map((r) => r.callNotes[0]?.callbackTaskId).filter(Boolean) as string[];
  const tasks = taskIds.length ? await db.task.findMany({ where: { id: { in: taskIds } }, select: { id: true, dueAt: true, status: true } }) : [];
  const tab = (r: (typeof reminders)[number]) => {
    const n = r.callNotes[0];
    if (n && n.createdAt >= today) return "SONUC";
    if (r.status !== "OPEN") return "X";
    if (n?.result === "DUSUNECEK") { const t = tasks.find((x) => x.id === n.callbackTaskId); if (t && t.status === "OPEN" && t.dueAt >= tomorrow) return "SONRA"; }
    return "BUGUN";
  };
  const groups = { BUGUN: reminders.filter((r) => tab(r) === "BUGUN"), SONRA: reminders.filter((r) => tab(r) === "SONRA"), SONUC: reminders.filter((r) => tab(r) === "SONUC") };
  const sekme = (sp.sekme ?? "BUGUN") as keyof typeof groups;
  const list = groups[sekme] ?? groups.BUGUN;
  const current = sp.ac === "sira" ? groups.BUGUN[0] : list.find((r) => r.id === sp.ac) ?? null;
  const services = current ? await db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }) : [];
  const nextId = current ? groups.BUGUN.find((r) => r.id !== current.id)?.id : undefined;
  return (
    <>
      <PageHead title="Bakım aramaları" sub="Filtre / bakım tarihine 7 gün kalan ve tarihi geçmiş kendi müşterilerimiz. Sonucu kaydedince sıradaki açılır.">
        {groups.BUGUN.length ? <Link className="btn primary" href="/santral/bakim-aramalari?ac=sira">Sıradakini ara</Link> : null}
      </PageHead>
      <PbxNav active="/santral/bakim-aramalari" />
      <div className="tabs">
        {([["BUGUN", "Bugün aranacak"], ["SONRA", "Sonra aranacak"], ["SONUC", "Bugün sonuçlanan"]] as const).map(([k, l]) => <Link key={k} href={`?sekme=${k}`} className={sekme === k ? "on" : ""}>{l} ({groups[k].length})</Link>)}
      </div>
      {current ? (
        <Card title={current.customer.name} right={<Link href={`/musteriler/${current.customer.id}`}>Müşteri kartı</Link>}>
          <p className="small">{showPhone(current.customer.phone)} · {addressLine(current.customer.addresses[0]) || "Adres yok"} · Bakım tarihi {d(current.dueDate)}{current.customer.workOrders[0] ? ` · Son servis: ${current.customer.workOrders[0].service.name} (${d(current.customer.workOrders[0].doneAt)})` : ""}{current.callNotes[0] ? ` · Son not: ${MAINT_CALL[current.callNotes[0].result]}${current.callNotes[0].note ? " – " + current.callNotes[0].note : ""}` : ""}</p>
          {current.customer.phone ? (active ? <KeepForm action={clickToCall} className="inline"><input type="hidden" name="number" value={current.customer.phone} /><input type="hidden" name="customerId" value={current.customer.id} /><Submit>Santralden ara</Submit></KeepForm> : <a className="btn" href={`tel:0${current.customer.phone}`}>Telefondan ara</a>) : <p className="small muted">Müşterinin telefonu yok.</p>}
          <KeepForm action={maintenanceCallResult} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={current.id} /><input type="hidden" name="next" value="1" />
            <F label="Görüşme sonucu">
              <select name="result" required defaultValue="">
                <option value="" disabled>Seçin</option>
                {Object.entries(MAINT_CALL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </F>
            <F label="Randevu tarihi (Randevu verildi)"><input type="datetime-local" name="appointmentAt" /></F>
            <F label="Hizmet (Randevu verildi)"><select name="serviceId" defaultValue=""><option value="">Seçin</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
            <F label="Ne zaman tekrar aransın? (Tekrar ara)"><input type="datetime-local" name="callbackAt" /></F>
            <F label="Not (İstemiyor'da neden zorunlu)" wide><textarea name="note" rows={2} /></F>
            <div className="wide inline"><Submit className="primary">Kaydet</Submit>{nextId ? <Link className="btn" href={`?ac=${nextId}`}>Atla, sıradaki</Link> : null}</div>
          </KeepForm>
          <p className="small muted">Randevu verildi: servis otomatik açılır ve merkeze düşer. Ulaşılamadı: ertesi gün tekrar listeye gelir. İstemiyor: hatırlatma kapanır.</p>
        </Card>
      ) : null}
      <Card>
        {list.length === 0 ? <Empty>{sekme === "BUGUN" ? "Bugün aranacak kimse kalmadı." : "Kayıt yok."}</Empty> : (
          <Table head={["Bakım tarihi", "Müşteri", "Telefon", "Son not", ""]}>
            {list.map((r) => (
              <tr key={r.id}>
                <td style={r.dueDate < today ? { color: "var(--bad)" } : undefined}>{d(r.dueDate)}</td>
                <td><Link href={`/musteriler/${r.customer.id}`}>{r.customer.name}</Link></td>
                <td>{showPhone(r.customer.phone)}</td>
                <td className="small">{r.callNotes[0] ? `${MAINT_CALL[r.callNotes[0].result]} · ${dt(r.callNotes[0].createdAt)}` : "—"}</td>
                <td>{r.status === "OPEN" && sekme !== "SONUC" ? <Link className="btn sm" href={`?sekme=${sekme}&ac=${r.id}`}>Aç</Link> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {can(u, "maintenance.manage") ? <p className="small muted">Tüm hatırlatmalar: <Link href="/periyodik-bakim">Periyodik servis bakım</Link> · bugün {isoDate(today)}</p> : null}
    </>
  );
}
