import { requirePerm, can, seesMoney } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { reportSheetRows } from "@/components/doc-report";
import { baseFilter } from "@/lib/docReports";
import { invoiceReport } from "@/lib/docReports";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const u = await requirePerm("invoice.view", "invoice.issue", "finance.reports", "purchase.manage");
  if (!seesMoney(u)) return new Response("Yetki yok", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>;
  const opt = { sales: can(u, "invoice.view", "invoice.issue", "finance.reports"), purchase: can(u, "purchase.manage", "finance.reports") };
  const rep = await invoiceReport(sp, opt);
  const f = baseFilter(sp);
  return sheetResponse(`fatura-raporu-${f.bas}-${f.bit}.xlsx`, rep.head, reportSheetRows(rep), { title: "Fatura raporu", info: [`${f.bas} – ${f.bit}`] });
}
