import "server-only";
import { db } from "./db";
import { dayStart, addDays } from "./finance";
import { staffWhere, OPEN } from "./wo";

/** Canlı takip (05-canli-takip.md): teknisyenlerin son konumu, bugünkü güzergâhı ve bugünkü işleri. */
export type TrackJob = { id: string; orderNo: number; customer: string; done: boolean; lat: number | null; lng: number | null };
export type TrackTech = {
  id: string; name: string; phone: string | null;
  last: { lat: number; lng: number; at: string; accuracy: number | null } | null;
  route: [number, number][]; jobs: TrackJob[]; doneCount: number;
};

export async function trackingData(): Promise<TrackTech[]> {
  const today = dayStart(new Date());
  const tomorrow = addDays(today, 1);
  const techs = await db.user.findMany({ where: staffWhere("staff.technician"), select: { id: true, name: true, phone: true }, orderBy: { name: "asc" } });
  const ids = techs.map((t) => t.id);
  if (!ids.length) return [];
  const [lasts, pings, wos] = await Promise.all([
    Promise.all(ids.map((id) => db.locationPing.findFirst({ where: { userId: id }, orderBy: { createdAt: "desc" } }))),
    db.locationPing.findMany({ where: { userId: { in: ids }, createdAt: { gte: today, lt: tomorrow } }, orderBy: { createdAt: "asc" }, select: { userId: true, lat: true, lng: true } }),
    // Bugünkü işler: planlanan tarihi bugün veya daha önce olan açık işler + bugün bitirilenler
    db.workOrder.findMany({
      where: {
        technicianId: { in: ids },
        OR: [
          { status: { in: OPEN }, scheduledAt: { lt: tomorrow } },
          { doneAt: { gte: today, lt: tomorrow } },
        ],
      },
      orderBy: { orderNo: "asc" },
      select: { id: true, orderNo: true, technicianId: true, doneAt: true, status: true, gpsLat: true, gpsLng: true, customer: { select: { name: true } }, address: { select: { lat: true, lng: true } } },
    }),
  ]);
  return techs.map((t, i) => {
    const l = lasts[i];
    const jobs = wos.filter((w) => w.technicianId === t.id).map((w) => {
      const done = !!w.doneAt && w.doneAt >= today;
      return { id: w.id, orderNo: w.orderNo, customer: w.customer.name, done, lat: w.address?.lat ?? (done ? w.gpsLat : null) ?? null, lng: w.address?.lng ?? (done ? w.gpsLng : null) ?? null };
    });
    return {
      id: t.id, name: t.name, phone: t.phone,
      last: l ? { lat: l.lat, lng: l.lng, at: l.createdAt.toISOString(), accuracy: l.accuracy } : null,
      route: pings.filter((p) => p.userId === t.id).map((p) => [p.lat, p.lng] as [number, number]),
      jobs, doneCount: jobs.filter((j) => j.done).length,
    };
  });
}
