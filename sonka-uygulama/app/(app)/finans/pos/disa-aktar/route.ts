import { requirePerm } from "@/lib/auth";
import { d, isoDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { posReport } from "../query";

export const runtime = "nodejs";

export async function GET(req: Request) {
  await requirePerm("finance.allCash");
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const { rows, devices } = await posReport(sp);
  const name = (id: string) => devices.find((x) => x.id === id)?.label ?? "";
  return sheetResponse(`pos-raporu-${isoDate(new Date())}.xlsx`, ["Tarih", "Banka", "Kaynak", "Taksit", "Tutar", "Komisyon oranı", "Komisyon", "Net", "Valör tarihi", "Blokede"],
    rows.map((r) => [d(r.date), name(r.posId), r.source, r.installments, r.amount, r.rate, r.commission, r.net, d(r.valor), r.blocked ? "Evet" : "Hayır"]));
}
