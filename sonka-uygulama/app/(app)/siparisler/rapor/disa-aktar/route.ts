import { requirePerm, can, seesMoney } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { reportSheetRows } from "@/components/doc-report";
import { baseFilter } from "@/lib/docReports";
import { orderReport } from "@/lib/docReports";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const u = await requirePerm("orders.manage", "purchase.manage");
  if (!seesMoney(u)) return new Response("Yetki yok", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>;
  const opt = { sales: can(u, "orders.manage"), purchase: can(u, "purchase.manage") };
  const rep = await orderReport(sp, opt);
  const f = baseFilter(sp);
  return sheetResponse(`siparis-raporu-${f.bas}-${f.bit}.xlsx`, rep.head, reportSheetRows(rep), { title: "Sipariş raporu", info: [`${f.bas} – ${f.bit}`] });
}
