import "server-only";
import { db } from "./db";
import { n } from "./format";
import { addressLine } from "@/components/address";
import { FEATURES } from "@/lib/features";

/** Saha ekranının telefona kaydettiği iş listesi: yalnız teknisyene atanmış açık işler. */
export type SahaJob = {
  id: string; orderNo: number; status: string; customer: string; phone: string | null; address: string; lat: number | null; lng: number | null;
  service: string; items: string[]; description: string | null; due: number; saleDue: number; saleNo: number | null; target: string | null; photos: number; partnerJob: boolean; scheduledAt: string | null;
  priority: string; requestType: string; appointmentAt: string | null; appointmentEnd: string | null; startedAt: string | null; fault: string | null; device: string | null;
};

export async function sahaJobs(userId: string): Promise<SahaJob[]> {
  const wos = await db.workOrder.findMany({
    where: { technicianId: userId, status: { in: ["ASSIGNED", "POSTPONED"] } },
    orderBy: [{ scheduledAt: "asc" }, { priority: "asc" }, { appointmentAt: "asc" }, { orderNo: "asc" }],
    include: { customer: true, address: true, service: true, items: true, customerDevice: { select: { label: true, serialNo: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } } }, _count: { select: { photos: true } } },
  });
  const saleIds = wos.map((w) => w.saleId).filter((x): x is string => !!x);
  const sales = saleIds.length ? await db.sale.findMany({ where: { id: { in: saleIds } }, select: { id: true, saleNo: true, total: true, cancelledAt: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } }) : [];
  const targetIds = wos.map((w) => w.targetAddressId).filter((x): x is string => !!x);
  const targets = targetIds.length ? await db.customerAddress.findMany({ where: { id: { in: targetIds } } }) : [];
  return wos.map((w) => {
    const t = targets.find((x) => x.id === w.targetAddressId);
    const sale = sales.find((x) => x.id === w.saleId);
    const saleDue = sale && !sale.cancelledAt ? Math.max(0, Math.round((n(sale.total) - sale.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100) : 0;
    const woDue = Math.max(0, Math.round((n(w.totalAmount) - w.payments.reduce((s, p) => s + n(p.amount), 0)) * 100) / 100);
    return {
      id: w.id, orderNo: w.orderNo, status: w.status, customer: w.customer.name, phone: w.customer.phone, address: addressLine(w.address),
      lat: w.address?.lat ?? null, lng: w.address?.lng ?? null, service: w.service.name,
      items: w.items.filter((i) => i.result !== "CANCELLED").map((i) => `${i.name} × ${n(i.quantity).toLocaleString("tr-TR")}`),
      description: w.description, due: Math.round((woDue + saleDue) * 100) / 100, saleDue, saleNo: saleDue > 0 ? sale!.saleNo : null,
      target: t ? addressLine(t) : null, photos: w._count.photos, partnerJob: FEATURES.partner && !!w.partnerId, scheduledAt: w.scheduledAt?.toISOString() ?? null,
      priority: w.priority, requestType: w.requestType, appointmentAt: w.appointmentAt?.toISOString() ?? null, appointmentEnd: w.appointmentEnd?.toISOString() ?? null,
      startedAt: w.startedAt?.toISOString() ?? null, fault: w.faultText, device: w.customerDevice ? `${w.customerDevice.label}${w.customerDevice.serialNo ? " · " + w.customerDevice.serialNo : ""}` : null,
    };
  });
}
