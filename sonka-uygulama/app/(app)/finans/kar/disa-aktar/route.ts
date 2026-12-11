import { requirePerm } from "@/lib/auth";
import { d } from "@/lib/format";
import { profit } from "@/lib/profit";
import { dateRange } from "@/lib/range";
import { sheetResponse } from "@/lib/csv";

const f = (v: number) => v.toFixed(2).replace(".", ",");
export async function GET(req: Request) {
  await requirePerm("finance.export");
  await requirePerm("finance.reports");
  const q = new URL(req.url).searchParams;
  const r = dateRange(q.get("bas"), q.get("bit"));
  const p = await profit(r.from, r.to);
  return sheetResponse(`kar-zarar-${r.bas}-${r.bit}.csv`, ["Tarih", "Tür", "No", "Müşteri", "Müşteri grubu", "Hizmet", "Ciro", "Maliyet", "Hakediş", "Prim", "Net"],
    p.rows.map((x) => [d(x.at), x.kind === "WO" ? "İş emri" : "Satış", x.no, x.customer, x.group, x.service, f(x.revenue), f(x.cost), f(x.earning), f(x.bonus), f(x.net)]));
}
