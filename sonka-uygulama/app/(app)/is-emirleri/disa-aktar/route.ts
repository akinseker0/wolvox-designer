import { NextRequest } from "next/server";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { d, n, showPhone } from "@/lib/format";
import { FEATURES } from "@/lib/features";
import { filterWhere, lateWhere, LISTS, visibleWhere } from "@/lib/wo";
import { PRIORITY, REQUEST_TYPE } from "@/lib/service-core";
import { WO_STATUS, INVOICE_FLAG } from "@/components/ui";

export async function GET(req: NextRequest) {
  const u = await requirePerm("workorders.export");
  const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
  const list = LISTS[sp.liste ?? "tum"] ?? LISTS.tum;
  const rows = await db.workOrder.findMany({
    where: { AND: [visibleWhere(u), filterWhere(sp), list.statuses ? { status: { in: list.statuses } } : {}, list.late ? lateWhere() : {}, list.acil ? { priority: "ACIL" as const } : {}] },
    orderBy: { createdAt: "desc" }, take: 20000,
    include: { customer: true, service: true, address: true, technician: true, partner: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  return sheetResponse(`is-emirleri-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Servis no", "Kayıt tarihi", "Planlanan", "Müşteri", "Telefon", "İl", "İlçe", "Servis türü", "Talep türü", "Öncelik", "Randevu", ...(FEATURES.partner ? ["Firma"] : []), "Personel", "Durum", "Tutar", "Alınan", "Kalan", "Fatura", "Açıklama"],
    rows.map((w) => {
      const paid = w.payments.reduce((s, p) => s + n(p.amount), 0);
      return [w.orderNo, d(w.createdAt), d(w.scheduledAt), w.customer.name, showPhone(w.customer.phone), w.address?.city, w.address?.district, w.service.name, REQUEST_TYPE[w.requestType] ?? "", PRIORITY[w.priority] ?? "", w.appointmentAt ? w.appointmentAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" }) : "", ...(FEATURES.partner ? [w.partner?.name ?? ""] : []), w.technician?.name ?? "Merkez", WO_STATUS[w.status], Math.round(n(w.totalAmount) * 100) / 100, Math.round(paid * 100) / 100, Math.round((["DONE", "COMPLETED"].includes(w.status) ? n(w.totalAmount) - paid : 0) * 100) / 100, INVOICE_FLAG[w.invoiceStatus], w.description ?? ""];
    }));
}
