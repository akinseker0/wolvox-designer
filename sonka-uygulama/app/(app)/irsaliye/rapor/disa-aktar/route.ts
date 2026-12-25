import { requirePerm, can, seesMoney } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { reportSheetRows } from "@/components/doc-report";
import { baseFilter } from "@/lib/docReports";
import { waybillReport } from "@/lib/docReports";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const u = await requirePerm("waybills.manage");
  if (!seesMoney(u)) return new Response("Yetki yok", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>;
  const rep = await waybillReport(sp);
  const f = baseFilter(sp);
  return sheetResponse(`irsaliye-raporu-${f.bas}-${f.bit}.xlsx`, rep.head, reportSheetRows(rep), { title: "İrsaliye raporu", info: [`${f.bas} – ${f.bit}`] });
}
