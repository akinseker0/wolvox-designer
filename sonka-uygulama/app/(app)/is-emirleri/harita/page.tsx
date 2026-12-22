import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d } from "@/lib/format";
import { filterWhere, visibleWhere, type WoFilter } from "@/lib/wo";
import { PageHead, Card, WO_STATUS } from "@/components/ui";
import { MapView, type MapPoint } from "@/components/map";

const COLOR: Record<string, string> = { CENTER: "#6b7280", ASSIGNED: "#2563eb", POSTPONED: "#ca8a04", DONE: "#16a34a", COMPLETED: "#065f46" };

/** Açık işler + son 90 günde kapananlar; renk = durum */
export default async function IsHaritasi({ searchParams }: { searchParams: Promise<WoFilter> }) {
  const u = await requirePerm("workorders.viewAll", "workorders.own");
  const f = await searchParams;
  const since = new Date(Date.now() - 90 * 86400000);
  const rows = await db.workOrder.findMany({
    where: { AND: [visibleWhere(u), filterWhere(f), { OR: [{ status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] } }, { status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: since } }] }, { address: { lat: { not: null } } }] },
    include: { customer: { select: { name: true } }, service: { select: { name: true } }, address: { select: { lat: true, lng: true } } },
    take: 3000,
  });
  const points: MapPoint[] = rows.map((w) => ({ lat: w.address!.lat!, lng: w.address!.lng!, label: `#${w.orderNo} · ${w.customer.name} · ${w.service.name} · ${WO_STATUS[w.status]} · ${d(w.scheduledAt)}`, href: `/is-emirleri/${w.id}`, color: COLOR[w.status] }));
  return (
    <>
      <PageHead title="Servis haritası" sub={`Haritada ${points.length} servis (açık servisler + son 90 günde kapananlar)`}><Link className="btn" href="/is-emirleri/tum">Liste</Link></PageHead>
      <Card>
        <div className="small" style={{ marginBottom: 8 }}>{Object.entries(COLOR).map(([k, c]) => <span key={k} style={{ marginRight: 12 }}><span style={{ color: c }}>●</span> {WO_STATUS[k]}</span>)}</div>
        <MapView points={points} />
        <p className="small muted">Yalnız adres konumu kayıtlı servisler görünür.</p>
      </Card>
    </>
  );
}
