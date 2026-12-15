import { requirePerm } from "@/lib/auth";
import { dt, isoDate, n } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { CATEGORY_LABEL } from "@/lib/bank-labels";
import { bankCosts } from "../query";

export const runtime = "nodejs";

export async function GET(req: Request) {
  await requirePerm("finance.allCash");
  const { rows } = await bankCosts(Object.fromEntries(new URL(req.url).searchParams.entries()));
  return sheetResponse(`banka-masraf-${isoDate(new Date())}.xlsx`, ["Tarih", "Banka", "Tür", "Açıklama", "Masraf merkezi", "Tutar", "Para birimi"],
    rows.map((r) => [dt(r.createdAt), r.bankAccount?.name ?? "", CATEGORY_LABEL[r.category ?? ""] ?? r.category ?? "", r.note ?? "", r.costCenter?.name ?? "", n(r.amount), r.bankAccount?.currency ?? "TRY"]));
}
