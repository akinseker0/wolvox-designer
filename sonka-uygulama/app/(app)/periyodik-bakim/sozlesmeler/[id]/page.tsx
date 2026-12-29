import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, tl } from "@/lib/format";
import { technicians } from "@/lib/wo";
import { PageHead, Card, Table, Empty, Badge, WoBadge } from "@/components/ui";
import { Submit } from "@/components/client";
import { CONTRACT_BADGE, CONTRACT_STATUS } from "@/lib/service-core";
import { createContractWorkOrder, deleteContract, setContractStatus, updateContract } from "@/app/actions/contracts";
import { ContractFields } from "../form";
import { KeepForm } from "@/components/keep-form";

export default async function Sozlesme({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("maintenance.manage");
  const { id } = await params;
  const k = await db.maintenanceContract.findUnique({
    where: { id },
    include: {
      customer: { include: { addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } }, devices: { orderBy: { createdAt: "desc" } } } },
      devices: { include: { device: { select: { id: true, label: true, serialNo: true } } } },
      workOrders: { orderBy: { createdAt: "desc" }, select: { id: true, orderNo: true, status: true, scheduledAt: true, doneAt: true, service: { select: { name: true } }, technician: { select: { name: true } } } },
      reminders: { where: { status: "OPEN" }, orderBy: { dueDate: "asc" } },
    },
  });
  if (!k) notFound();
  const [services, staff, techs] = await Promise.all([
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    technicians(),
  ]);
  const picked = k.devices.map((x) => x.deviceId);
  const openWo = k.workOrders.some((w) => ["CENTER", "ASSIGNED", "POSTPONED"].includes(w.status));
  return (
    <>
      <PageHead title={<>Sözleşme {k.contractNo} <Badge kind={CONTRACT_BADGE[k.status] || undefined}>{CONTRACT_STATUS[k.status]}</Badge></>}
        sub={<><Link href={`/musteriler/${k.customerId}`}>{k.customer.name}</Link> · {tl(k.amount)} · {k.periodMonths} ayda bir bakım{k.nextDueAt ? ` · sonraki bakım ${d(k.nextDueAt)}` : ""}</>}>
        <Link className="btn" href="/periyodik-bakim/sozlesmeler">Sözleşmeler</Link>
        {can(u, "cari.view", "cari.manage") ? <Link className="btn" href={`/musteriler/${k.customerId}/cari`}>Hesap ekstresi</Link> : null}
      </PageHead>
      {k.status === "IPTAL" ? <div className="warnbox">İptal edildi{k.cancelReason ? `: ${k.cancelReason}` : ""}. Cari borcu kaldırıldı.</div> : null}
      <div className="grid g2">
        <Card title="Bakım servisi">
          {k.status !== "AKTIF" ? <p className="small muted">Yalnız aktif sözleşmeden bakım servisi açılır.</p> : openWo ? <p className="small">Açık bir bakım servisi var; bitince sonraki bakım tarihi {k.periodMonths} ay ileri alınır.</p> : (
            <KeepForm action={createContractWorkOrder} className="inline">
              <input type="hidden" name="id" value={k.id} />
              <label className="f">Planlanan tarih<input type="date" name="scheduledAt" required defaultValue={isoDate(k.nextDueAt && k.nextDueAt > new Date() ? k.nextDueAt : new Date())} /></label>
              <label className="f">Saat<input type="time" name="scheduledTime" required /></label>
              <Submit className="primary">Bakım servisi aç</Submit>
            </KeepForm>
          )}
          {k.reminders.length ? <p className="small muted" style={{ marginTop: 8 }}>Periyodik servis bakımda {d(k.reminders[0].dueDate)} tarihli hatırlatma var.</p> : null}
          <h3 style={{ marginTop: 12 }}>Servisler</h3>
          {k.workOrders.length === 0 ? <Empty>Bu sözleşmeden servis açılmadı.</Empty> : (
            <Table head={["Servis", "Plan", "Bitiş", "Personel", "Durum"]}>
              {k.workOrders.map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link> {w.service.name}</td><td>{d(w.scheduledAt)}</td><td>{d(w.doneAt)}</td><td>{w.technician?.name ?? "—"}</td><td><WoBadge status={w.status} /></td></tr>)}
            </Table>
          )}
        </Card>
        <Card title="Durum">
          <div className="inline">
            {k.status === "AKTIF" ? <>
              <KeepForm action={setContractStatus}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="status" value="ASKIDA" /><Submit className="sm">Askıya al</Submit></KeepForm>
              <KeepForm action={setContractStatus}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="status" value="BITTI" /><Submit className="sm" confirm="Sözleşme bitti olarak işaretlensin mi? Bakım hatırlatması kapanır, cari borç kalır.">Bitti</Submit></KeepForm>
            </> : null}
            {k.status === "ASKIDA" || k.status === "BITTI" ? <KeepForm action={setContractStatus}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="status" value="AKTIF" /><Submit className="sm">Yeniden aktif et</Submit></KeepForm> : null}
          </div>
          {k.status !== "IPTAL" ? (
            <KeepForm action={setContractStatus} className="inline" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={k.id} /><input type="hidden" name="status" value="IPTAL" />
              <input name="reason" required placeholder="İptal sebebi" />
              <Submit className="danger" confirm="Sözleşme iptal edilsin mi? Cari borcu kaldırılır, hatırlatma kapanır.">İptal et</Submit>
            </KeepForm>
          ) : null}
          {k.workOrders.length === 0 ? <KeepForm action={deleteContract} style={{ marginTop: 8 }}><input type="hidden" name="id" value={k.id} /><Submit className="sm danger" confirm="Sözleşme kalıcı olarak silinsin mi?">Sil</Submit></KeepForm> : null}
          <div className="kv" style={{ marginTop: 10 }}>
            <div>Dönem</div><div>{d(k.startDate)} – {k.endDate ? d(k.endDate) : "süresiz"}</div>
            <div>Cihazlar</div><div>{k.devices.length ? k.devices.map((x) => <div key={x.id}><Link href={`/musteriler/cihaz/${x.device.id}`}>{x.device.label}</Link>{x.device.serialNo ? ` · ${x.device.serialNo}` : ""}</div>) : "—"}</div>
            <div>Oluşturma</div><div>{d(k.createdAt)}</div>
          </div>
        </Card>
      </div>
      {k.status !== "IPTAL" ? (
        <KeepForm action={updateContract} className="card">
          <h2>Sözleşme bilgileri</h2>
          <input type="hidden" name="id" value={k.id} />
          <ContractFields k={k} addresses={k.customer.addresses} devices={k.customer.devices.filter((dv) => dv.active || picked.includes(dv.id))} picked={picked} services={services} staff={staff} techs={techs} />
          <div style={{ marginTop: 12 }}><Submit className="primary">Kaydet</Submit></div>
        </KeepForm>
      ) : null}
    </>
  );
}
