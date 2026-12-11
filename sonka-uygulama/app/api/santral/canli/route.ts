// Arayan müşteri penceresi: son 2 dakikada çalan / konuşulan aramalar (gelen ve giden) ile
// son 15 dakikada biten aramalar ("Görüşme bitti" kartı). Kayıtlı müşteride kısa özet döner.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, can } from "@/lib/auth";
import { receivables } from "@/lib/ledger";
import { OPEN } from "@/lib/wo";
import { WO_STATUS } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getUser();
  if (!u || !(can(u, "pbx.recordings") || can(u, "pbx.clickToCall"))) return NextResponse.json({ calls: [] }, { status: 403 });
  const now = Date.now();
  const rows = await db.call.findMany({
    where: {
      OR: [
        { liveState: { not: null }, liveAt: { gte: new Date(now - 120_000) } },
        { liveState: null, liveAt: { gte: new Date(now - 15 * 60_000) } },
      ],
    },
    orderBy: { liveAt: "desc" }, take: 5,
    select: { id: true, direction: true, fromNumber: true, toNumber: true, liveState: true, liveAt: true, answered: true, topic: true, note: true, customerId: true, answeredByUserId: true },
  });
  const calls = await Promise.all(rows.map(async (c) => {
    const number = c.direction === "OUT" ? c.toNumber : c.fromNumber;
    const state = c.liveState === "ANSWERED" ? "TALKING" : c.liveState === "RINGING" ? (c.direction === "OUT" ? "DIALING" : "RINGING") : "ENDED";
    let customer = null;
    if (c.customerId) {
      const [cu, lastWo, openCount, debt, lastNote] = await Promise.all([
        db.customer.findUnique({ where: { id: c.customerId }, select: { id: true, name: true, notesText: true } }),
        db.workOrder.findFirst({ where: { customerId: c.customerId }, orderBy: { createdAt: "desc" }, select: { id: true, orderNo: true, status: true, createdAt: true, service: { select: { name: true } } } }),
        db.workOrder.count({ where: { customerId: c.customerId, status: { in: OPEN } } }),
        receivables({ customerId: c.customerId }),
        db.customerNote.findFirst({ where: { customerId: c.customerId }, orderBy: { createdAt: "desc" }, select: { text: true } }),
      ]);
      if (cu) customer = {
        id: cu.id, name: cu.name, cardNote: cu.notesText, lastNote: lastNote?.text ?? null, openCount, debt: Math.round(debt.total * 100) / 100,
        lastWo: lastWo ? { id: lastWo.id, orderNo: lastWo.orderNo, status: WO_STATUS[lastWo.status] ?? lastWo.status, service: lastWo.service?.name ?? null, at: lastWo.createdAt } : null,
      };
    }
    // Kayıtsız numarada aynı numarayı taşıyan müşteriler (ikinci telefon dahil)
    const owners = customer ? [] : await db.customer.findMany({ where: { deletedAt: null, OR: [{ phone: number }, { phone2: number }] }, select: { id: true, name: true }, take: 3 });
    return { id: c.id, direction: c.direction, number, state, liveAt: c.liveAt, topic: c.topic, note: c.note, customer, owners };
  }));
  return NextResponse.json({ calls, canCustomer: can(u, "customers.edit"), canWo: can(u, "workorders.create") });
}
