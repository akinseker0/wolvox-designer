import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { vatReport } from "@/lib/vatReport";

export const runtime = "nodejs";

export async function GET(req: Request) {
  await requirePerm("invoice.view", "invoice.issue", "finance.reports");
  const sp = new URL(req.url).searchParams;
  const ok = (s: string | null) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
  const bas = ok(sp.get("bas")), bit = ok(sp.get("bit"));
  if (!bas || !bit) return new Response("Tarih aralığı eksik", { status: 400 });
  const r = await vatReport(bas, bit);
  return sheetResponse(`kdv-raporu-${bas}-${bit}.xlsx`, ["Taraf", "KDV %", "Satır", "Matrah", "KDV", "Tevkifat"], [
    ...r.rows.map((x) => [x.side === "SATIS" ? "Satış" : "Alış / masraf", x.rate, x.count, x.base, x.vat, x.withholding]),
    ["Satış toplamı", null, null, r.sales.base, r.sales.vat, r.sales.withholding],
    ["Alış toplamı", null, null, r.purch.base, r.purch.vat, r.purch.withholding],
    ["Ödenecek (eksi: devreden)", null, null, null, r.payable, null],
  ]);
}
