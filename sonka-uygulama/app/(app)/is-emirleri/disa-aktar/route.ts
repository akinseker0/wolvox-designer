import { NextRequest } from "next/server";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { d, n, showPhone } from "@/lib/format";
import { filterWhere, LISTS, visibleWhere } from "@/lib/wo";
import { WO_STATUS, INVOICE_FLAG } from "@/components/ui";

export async function GET(req: NextRequest) {
  const u = await requirePerm("workorders.export");
  const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
  const list = LISTS[sp.liste ?? "tum"] ?? LISTS.tum;
  const rows = await db.workOrder.findMany({
    where: { AND: [visibleWhere(u), filterWhere(sp), list.statuses ? { status: { in: list.statuses } } : {}] },
    orderBy: { createdAt: "desc" }, take: 20000,
    include: { customer: true, service: true, address: true, technician: true, partner: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  return sheetResponse(`is-emirleri-${new Date().toISOString().slice(0, 10)}.csv`,
    ["İş no", "Kayıt tarihi", "Planlanan", "Müşteri", "Telefon", "İl", "İlçe", "Hizmet", "Firma", "Teknisyen", "Durum", "Tutar", "Alınan", "Kalan", "Fatura", "Açıklama"],
    rows.map((w) => {
      const paid = w.payments.reduce((s, p) => s + n(p.amount), 0);
      return [w.orderNo, d(w.createdAt), d(w.scheduledAt), w.customer.name, showPhone(w.customer.phone), w.address?.city, w.address?.district, w.service.name, w.partner?.name ?? "", w.technician?.name ?? "Merkez", WO_STATUS[w.status], n(w.totalAmount).toFixed(2).replace(".", ","), paid.toFixed(2).replace(".", ","), (["DONE", "COMPLETED"].includes(w.status) ? n(w.totalAmount) - paid : 0).toFixed(2).replace(".", ","), INVOICE_FLAG[w.invoiceStatus], w.description ?? ""];
    }));
}
