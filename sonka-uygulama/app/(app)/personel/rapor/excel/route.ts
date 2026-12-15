import { requirePerm } from "@/lib/auth";
import { validMonth } from "@/lib/finance";
import { sheetResponse } from "@/lib/csv";
import { personnelCost } from "@/lib/hr";

/** [MÜŞTERİ 13c.3] Aylık personel maliyeti Excel */
export async function GET(req: Request) {
  await requirePerm("hr.salary");
  const month = validMonth(new URL(req.url).searchParams.get("ay"));
  const rows = await personnelCost(month);
  return sheetResponse(`personel-maliyeti-${month}`, ["Personel", "Departman", "Maaş", "Prim / ek ödeme", "Fazla mesai", "Masraf", "SGK / işveren", "Hakediş", "Toplam"],
    rows.map((r) => [r.name, r.department, r.salary, r.prim, r.overtime, r.expense, r.sgk, r.earnings, r.total]));
}
