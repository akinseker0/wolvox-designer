import { requirePerm } from "@/lib/auth";
import { d, n } from "@/lib/format";
import { validMonth } from "@/lib/finance";
import { EARNING_TYPE, earningList } from "@/lib/earningQuery";
import { sheetResponse } from "@/lib/csv";

export async function GET(req: Request) {
  await requirePerm("finance.export");
  await requirePerm("earnings.all");
  const sp = new URL(req.url).searchParams;
  const month = validMonth(sp.get("month"));
  // [DENETİM 2026-12-28] ekrandaki durum ve personel süzgeci Excel'e de
  const st = sp.get("status");
  const rows = await earningList(month, st === "PENDING" || st === "PAID" ? st : undefined, sp.get("personel") || undefined);
  return sheetResponse(`hakedisler-${month}.csv`, ["Tarih", "Personel", "Tür", "Servis no", "Müşteri", "Servis türü", "Tutar", "Durum", "Ödeme tarihi"],
    rows.map((e) => [d(e.createdAt), e.user?.name, EARNING_TYPE[e.type], e.workOrder?.orderNo ?? (e.sale ? `Satış #${e.sale.saleNo}` : ""), e.workOrder?.customer.name ?? e.sale?.customer, e.workOrder?.service?.name ?? e.note, Math.round(n(e.amount) * 100) / 100, e.status === "PAID" ? "Ödendi" : "Bekliyor", e.paidAt ? d(e.paidAt) : ""]));
}
