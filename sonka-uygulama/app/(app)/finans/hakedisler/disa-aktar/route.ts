import { requirePerm } from "@/lib/auth";
import { d, n } from "@/lib/format";
import { validMonth } from "@/lib/finance";
import { EARNING_TYPE, earningList } from "@/lib/earningQuery";
import { sheetResponse } from "@/lib/csv";

export async function GET(req: Request) {
  await requirePerm("finance.export");
  await requirePerm("earnings.all");
  const month = validMonth(new URL(req.url).searchParams.get("month"));
  const rows = await earningList(month, undefined, undefined);
  return sheetResponse(`hakedisler-${month}.csv`, ["Tarih", "Personel", "Tür", "İş no", "Müşteri", "Hizmet", "Tutar", "Durum", "Ödeme tarihi"],
    rows.map((e) => [d(e.createdAt), e.user?.name, EARNING_TYPE[e.type], e.workOrder?.orderNo, e.workOrder?.customer.name, e.workOrder?.service?.name ?? e.note, n(e.amount).toFixed(2).replace(".", ","), e.status === "PAID" ? "Ödendi" : "Bekliyor", e.paidAt ? d(e.paidAt) : ""]));
}
