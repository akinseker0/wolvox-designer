import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { showPhone } from "@/lib/format";
import { technicians } from "@/lib/wo";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { createContract } from "@/app/actions/contracts";
import { ContractFields } from "../form";
import { KeepForm } from "@/components/keep-form";

export default async function YeniSozlesme({ searchParams }: { searchParams: Promise<{ customerId?: string; mq?: string; cihaz?: string }> }) {
  await requirePerm("maintenance.manage");
  const sp = await searchParams;
  const c = sp.customerId ? await db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, include: { addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" } }, devices: { where: { active: true }, orderBy: { createdAt: "desc" } } } }) : null;
  const [services, staff, techs] = await Promise.all([
    db.service.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, maintenanceMonths: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    technicians(),
  ]);
  const defService = services.find((s) => s.maintenanceMonths);
  return (
    <>
      <PageHead title="Yeni bakım sözleşmesi"><Link className="btn" href="/periyodik-bakim/sozlesmeler">Sözleşmeler</Link></PageHead>
      <Card title="Müşteri *">
        {c ? <div className="inline"><b>{c.name}</b> <span className="muted">{showPhone(c.phone)}</span> <Link className="btn sm" href="/periyodik-bakim/sozlesmeler/yeni">Değiştir</Link></div>
          : <CustomerPick path="/periyodik-bakim/sozlesmeler/yeni" q={sp.mq} />}
      </Card>
      {c ? (
        <KeepForm action={createContract} className="card">
          <input type="hidden" name="customerId" value={c.id} />
          <ContractFields k={null} addresses={c.addresses} devices={c.devices} picked={sp.cihaz ? [sp.cihaz] : c.devices.length === 1 ? [c.devices[0].id] : []} services={services} staff={staff} techs={techs} defService={defService?.id} />
          <div style={{ marginTop: 12 }}><Submit className="primary">Sözleşmeyi oluştur</Submit></div>
        </KeepForm>
      ) : null}
    </>
  );
}
