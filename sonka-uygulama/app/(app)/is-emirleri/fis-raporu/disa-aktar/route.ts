import { requirePerm, can, seesMoney } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { reportSheetRows } from "@/components/doc-report";
import { baseFilter } from "@/lib/docReports";
import { fisReport } from "@/lib/docReports";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const u = await requirePerm("finance.reports", "invoice.view", "invoice.issue");
  if (!seesMoney(u)) return new Response("Yetki yok", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>;
  const staff = can(u, "workorders.viewAll");
  const rep = await fisReport(sp, { staff });
  const f = baseFilter(sp);
  return sheetResponse(`servis-fisi-raporu-${f.bas}-${f.bit}.xlsx`, rep.head, reportSheetRows(rep), { title: "Servis fişi raporu", info: [`${f.bas} – ${f.bit}`] });
}
