// [WOLVOX] Atölye servisi listesi: serviste bekleyen cihazlar, dış serviste olanlar, teslim edilenler (SERVIS / SERVIS_DISSRV).
import Link from "next/link";
import { FEATURES } from "@/lib/features";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, Badge, WoBadge, Stat } from "@/components/ui";

type SP = { sekme?: string; q?: string; firma?: string };
const TABS: [string, string][] = [["serviste", "Serviste"], ["dis", "Dış serviste"], ["teslim", "Teslim edilen"]];
const DAY = 86400000;

export default async function Atolye({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("workorders.viewAll");
  const sp = await searchParams;
  const tab = TABS.some(([k]) => k === sp.sekme) ? sp.sekme! : "serviste";
  const q = sp.q?.trim();
  const search: Prisma.WorkOrderWhereInput = q ? { OR: [{ customer: { name: { contains: q, mode: "insensitive" } } }, { faultText: { contains: q, mode: "insensitive" } }, { customerDevice: { label: { contains: q, mode: "insensitive" } } }, { customerDevice: { serialNo: { contains: q, mode: "insensitive" } } }, ...(/^\d+$/.test(q) ? [{ orderNo: Number(q) }] : [])] } : {};
  const inShop: Prisma.WorkOrderWhereInput = { receivedAt: { not: null }, deliveredAt: null, status: { not: "CANCELLED" } };
  const [shopCount, awayCount, deliveredCount, suppliers] = await Promise.all([
    db.workOrder.count({ where: inShop }),
    db.workOrderExternal.count({ where: { returnedAt: null } }),
    db.workOrder.count({ where: { deliveredAt: { gte: new Date(Date.now() - 30 * DAY) } } }),
    db.customer.findMany({ where: { externalServices: { some: {} } }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const woInclude = { customer: { select: { id: true, name: true } }, customerDevice: { select: { label: true, serialNo: true } }, service: { select: { name: true } }, technician: { select: { name: true } } } as const;

  let table: React.ReactNode;
  if (tab === "dis") {
    const rows = await db.workOrderExternal.findMany({
      where: { returnedAt: null, ...(sp.firma ? { supplierId: sp.firma } : {}), workOrder: search },
      orderBy: { sentAt: "asc" }, take: 500,
      include: { supplier: { select: { id: true, name: true } }, workOrder: { include: woInclude } },
    });
    table = rows.length === 0 ? <Empty>Dış serviste cihaz yok.</Empty> : (
      <Table head={["Servis", "Müşteri", "Cihaz", "Dış servis firması", "Gidiş", "Bekleyen gün", "Ücreti"]}>
        {rows.map((x) => (
          <tr key={x.id}>
            <td><Link href={`/is-emirleri/${x.workOrderId}`}>#{x.workOrder.orderNo}</Link> <WoBadge status={x.workOrder.status} /></td>
            <td>{x.workOrder.customer.name}</td>
            <td className="small">{x.workOrder.customerDevice ? `${x.workOrder.customerDevice.label}${x.workOrder.customerDevice.serialNo ? " · " + x.workOrder.customerDevice.serialNo : ""}` : "—"}</td>
            <td><Link href={`/musteriler/${x.supplier.id}/cari`}>{x.supplier.name}</Link></td>
            <td>{d(x.sentAt)}{x.sentDocNo ? <div className="small muted">Evrak {x.sentDocNo}</div> : null}</td>
            <td className="r">{Math.floor((Date.now() - x.sentAt.getTime()) / DAY)}</td>
            <td className="r">{n(x.cost) ? tl(x.cost) : "—"}</td>
          </tr>
        ))}
      </Table>
    );
  } else {
    const where: Prisma.WorkOrderWhereInput = tab === "teslim" ? { AND: [{ deliveredAt: { not: null } }, search] } : { AND: [inShop, search] };
    const rows = await db.workOrder.findMany({
      where, take: 500, orderBy: tab === "teslim" ? { deliveredAt: "desc" } : { receivedAt: "asc" },
      include: { ...woInclude, externals: { where: { returnedAt: null }, select: { supplier: { select: { name: true } } } } },
    });
    table = rows.length === 0 ? <Empty>{tab === "teslim" ? "Teslim edilen cihaz yok." : "Serviste bekleyen cihaz yok."}</Empty> : (
      <Table head={tab === "teslim" ? ["Servis", "Müşteri", "Cihaz", "Geliş", "Teslim", "Teslim alan", "Tutar"] : ["Servis", "Müşteri", "Cihaz", "Arıza", "Geliş", "Bekleyen gün", "Personel"]}>
        {rows.map((w) => (
          <tr key={w.id}>
            <td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link> <WoBadge status={w.status} />{FEATURES.cihazGaranti && w.underWarranty ? <> <Badge kind="DONE">Garantili</Badge></> : null}{w.externals.length ? <> <Badge kind="POSTPONED">Dış serviste</Badge></> : null}</td>
            <td>{w.customer.name}</td>
            <td className="small">{w.customerDevice ? `${w.customerDevice.label}${w.customerDevice.serialNo ? " · " + w.customerDevice.serialNo : ""}` : w.service.name}</td>
            {tab === "teslim" ? (
              <><td>{d(w.receivedAt)}</td><td>{d(w.deliveredAt)}</td><td>{w.deliveredTo ?? "—"}</td><td className="r">{tl(w.totalAmount)}</td></>
            ) : (
              <><td className="small">{w.faultText ?? "—"}</td><td>{d(w.receivedAt)}</td><td className="r">{w.receivedAt ? Math.floor((Date.now() - w.receivedAt.getTime()) / DAY) : "—"}</td><td>{w.technician?.name ?? "Merkez"}</td></>
            )}
          </tr>
        ))}
      </Table>
    );
  }

  return (
    <>
      <PageHead title="Atölye servisi" sub="Servise getirilen cihazlar: kabul, dış servis ve teslim. Kayıtlar servisin Atölye servisi bölümünden girilir." />
      <div className="grid g3">
        <Stat label="Serviste bekleyen" value={String(shopCount)} href="/is-emirleri/atolye" />
        <Stat label="Dış serviste" value={String(awayCount)} href="/is-emirleri/atolye?sekme=dis" color="orange" />
        <Stat label="Son 30 günde teslim" value={String(deliveredCount)} href="/is-emirleri/atolye?sekme=teslim" color="green" />
      </div>
      <div className="tabs">
        {TABS.map(([k, l]) => <Link key={k} href={`/is-emirleri/atolye${k === "serviste" ? "" : "?sekme=" + k}`} className={k === tab ? "on" : ""}>{l}</Link>)}
      </div>
      <Card>
        <form className="inline" action="/is-emirleri/atolye" style={{ marginBottom: 8 }}>
          {tab !== "serviste" ? <input type="hidden" name="sekme" value={tab} /> : null}
          <input name="q" defaultValue={sp.q} placeholder="Müşteri, servis no, cihaz, seri no, arıza" style={{ minWidth: 240 }} />
          {tab === "dis" ? <select name="firma" defaultValue={sp.firma ?? ""}><option value="">Tüm firmalar</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select> : null}
          <button>Süz</button>
        </form>
        {table}
      </Card>
    </>
  );
}
