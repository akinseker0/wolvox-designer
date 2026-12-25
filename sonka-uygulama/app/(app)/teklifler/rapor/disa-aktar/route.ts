import { requirePerm, can, seesMoney } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { reportSheetRows } from "@/components/doc-report";
import { baseFilter } from "@/lib/docReports";
import { quoteReport } from "@/lib/docReports";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const u = await requirePerm("quotes.manage");
  if (!seesMoney(u)) return new Response("Yetki yok", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>;
  const rep = await quoteReport(sp);
  const f = baseFilter(sp);
  return sheetResponse(`teklif-raporu-${f.bas}-${f.bit}.xlsx`, rep.head, reportSheetRows(rep), { title: "Teklif raporu", info: [`${f.bas} – ${f.bit}`] });
}
