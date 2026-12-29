import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, showPhone } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { pbxInfo, SAT_CALL } from "@/lib/pbx";
import { PageHead, Card, Table, Empty, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { clickToCall, satisfactionCallResult } from "@/app/actions/pbx";
import { PbxNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

type SP = { sekme?: string; ac?: string };

/** İşi biten (Bitti / Kapandı) firma müşterileri işin ertesi günü listeye düşer. Kopyada son 14 günün işleri. */
async function ensureTasks(today: Date) {
  const wos = await db.workOrder.findMany({
    where: { status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: addDays(today, -14), lt: today }, partnerId: null, customer: { partnerId: null, deletedAt: null } },
    select: { id: true, customerId: true, doneAt: true },
  });
  if (!wos.length) return;
  const have = await db.callTask.findMany({ where: { kind: "SATISFACTION", workOrderId: { in: wos.map((w) => w.id) } }, select: { workOrderId: true } });
  const fresh = wos.filter((w) => !have.some((h) => h.workOrderId === w.id));
  if (fresh.length) await db.callTask.createMany({ data: fresh.map((w) => ({ kind: "SATISFACTION", customerId: w.customerId, workOrderId: w.id, dueAt: addDays(dayStart(w.doneAt!), 1) })) });
}

export default async function Memnuniyet({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("pbx.satisfactionCalls");
  const sp = await searchParams;
  const { active } = await pbxInfo();
  const today = dayStart(new Date());
  const tomorrow = addDays(today, 1);
  await ensureTasks(today);
  const all = await db.callTask.findMany({
    where: { kind: "SATISFACTION", OR: [{ closedAt: null }, { closedAt: { gte: today } }, { updatedAt: { gte: today } }] },
    orderBy: { dueAt: "asc" },
  });
  const customers = await db.customer.findMany({ where: { id: { in: [...new Set(all.map((t) => t.customerId))] } }, select: { id: true, name: true, phone: true } });
  const wos = await db.workOrder.findMany({ where: { id: { in: all.map((t) => t.workOrderId).filter(Boolean) as string[] } }, select: { id: true, orderNo: true, doneAt: true, service: { select: { name: true } } } });
  const tab = (t: (typeof all)[number]) => (t.closedAt ? (t.closedAt >= today ? "SONUC" : "X") : t.nextCallAt && t.nextCallAt >= tomorrow ? (t.updatedAt >= today ? "SONUC" : "SONRA") : t.dueAt < tomorrow ? "BUGUN" : "SONRA");
  const groups = { BUGUN: all.filter((t) => tab(t) === "BUGUN"), SONRA: all.filter((t) => tab(t) === "SONRA"), SONUC: all.filter((t) => tab(t) === "SONUC") };
  const sekme = (sp.sekme ?? "BUGUN") as keyof typeof groups;
  const list = groups[sekme] ?? groups.BUGUN;
  const current = sp.ac === "sira" ? groups.BUGUN[0] : list.find((t) => t.id === sp.ac && !t.closedAt) ?? null;
  const cust = (id: string) => customers.find((c) => c.id === id);
  const wo = (id: string | null) => wos.find((w) => w.id === id);
  const cc = current ? cust(current.customerId) : null;
  return (
    <>
      <PageHead title="Memnuniyet aramaları" sub="Servisi tamamlanan müşteriler servis bittikten sonraki gün listeye düşer (partner müşterileri hariç). Ulaşılamayan ertesi gün döner, 3. denemede kapanır.">
        {groups.BUGUN.length ? <Link className="btn primary" href="/santral/memnuniyet?ac=sira">Sıradakini ara</Link> : null}
      </PageHead>
      <PbxNav active="/santral/memnuniyet" />
      <div className="tabs">
        {([["BUGUN", "Bugün aranacak"], ["SONRA", "Sonra aranacak"], ["SONUC", "Bugün sonuçlanan"]] as const).map(([k, l]) => <Link key={k} href={`?sekme=${k}`} className={sekme === k ? "on" : ""}>{l} ({groups[k].length})</Link>)}
      </div>
      {current && cc ? (
        <Card title={cc.name} right={<Link href={`/musteriler/${cc.id}`}>Müşteri kartı</Link>}>
          <p className="small">{showPhone(cc.phone)}{wo(current.workOrderId) ? <> · Servis <Link href={`/is-emirleri/${current.workOrderId}`}>{wo(current.workOrderId)!.orderNo}</Link> {wo(current.workOrderId)!.service.name} ({d(wo(current.workOrderId)!.doneAt)})</> : null} · Deneme {current.attempts}</p>
          {cc.phone ? (active ? <KeepForm action={clickToCall}><input type="hidden" name="number" value={cc.phone} /><input type="hidden" name="customerId" value={cc.id} /><Submit>Santralden ara</Submit></KeepForm> : <a className="btn" href={`tel:0${cc.phone}`}>Telefondan ara</a>) : <p className="small muted">Müşterinin telefonu yok.</p>}
          <KeepForm action={satisfactionCallResult} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={current.id} /><input type="hidden" name="next" value="1" />
            <F label="Görüşme sonucu"><select name="result" required defaultValue=""><option value="" disabled>Seçin</option>{Object.entries(SAT_CALL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
            <F label="Puan 1–5 (Memnun, isteğe bağlı)"><select name="score" defaultValue=""><option value="">—</option>{[1, 2, 3, 4, 5].map((x) => <option key={x} value={x}>{x}</option>)}</select></F>
            <F label="Not (Sorun var'da “Sorun ne?” zorunlu)" wide><textarea name="note" rows={2} /></F>
            <div className="wide"><Submit className="primary">Kaydet</Submit></div>
          </KeepForm>
          <p className="small muted">Sorun var: not müşteri kartına eklenir; gerekirse <Link href={`/is-emirleri/yeni?customerId=${cc.id}`}>yeni servis açın</Link>.</p>
        </Card>
      ) : null}
      <Card>
        {list.length === 0 ? <Empty>{sekme === "BUGUN" ? "Bugün aranacak kimse kalmadı." : "Kayıt yok."}</Empty> : (
          <Table head={["Aranacak", "Müşteri", "Telefon", "Servis", "Deneme", "Sonuç", ""]}>
            {list.map((t) => (
              <tr key={t.id}>
                <td>{d(t.nextCallAt ?? t.dueAt)}</td>
                <td>{cust(t.customerId)?.name ?? "—"}</td>
                <td>{showPhone(cust(t.customerId)?.phone)}</td>
                <td>{wo(t.workOrderId) ? <Link href={`/is-emirleri/${t.workOrderId}`}>{wo(t.workOrderId)!.orderNo}</Link> : "—"}</td>
                <td>{t.attempts}</td>
                <td className="small">{t.result ? `${SAT_CALL[t.result] ?? t.result}${t.score ? ` · ${t.score}/5` : ""}${t.closedAt ? ` · ${dt(t.closedAt)}` : ""}` : "—"}</td>
                <td>{!t.closedAt && sekme !== "SONUC" ? <Link className="btn sm" href={`?sekme=${sekme}&ac=${t.id}`}>Aç</Link> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
