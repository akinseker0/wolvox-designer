import { requirePerm } from "@/lib/auth";
import { parseDate, parseDateEnd, isoDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { COST_CAT, PROJECT_STATUS } from "@/lib/project";
import { projectReport } from "@/lib/projectReport";

export async function GET(req: Request) {
  await requirePerm("projects.manage", "projects.delete");
  const u = new URL(req.url).searchParams;
  const rows = await projectReport({ durum: u.get("durum") ?? undefined, q: u.get("q") ?? undefined, bas: parseDate(u.get("bas") ?? ""), bit: parseDateEnd(u.get("bit") ?? "") });
  const cats = Object.keys(COST_CAT);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return sheetResponse(`proje-raporu-${isoDate(new Date())}`,
    ["Proje kodu", "Proje", "Müşteri", "Sorumlu", "Durum", "Başlangıç", "Bitiş", "Tamamlanma %", "Sözleşme bedeli", ...cats.map((k) => `Gider: ${COST_CAT[k]}`), "Toplam gider", "Bütçe", "Bütçe kalan", "Gelir", "Kâr", "Onaylı hakediş (net)", "Tahsil edilen", "Kalan alacak", "Avans bakiyesi"],
    rows.map((r) => [r.code, r.name, r.customer.name, r.manager, PROJECT_STATUS[r.status], isoDate(r.startDate), r.endDate ? isoDate(r.endDate) : null, r.progress, r2(r.contract), ...cats.map((k) => r2(r.cat[k])), r2(r.cost), r2(r.budget), r.budgetLeft != null ? r2(r.budgetLeft) : null, r2(r.income), r2(r.profit), r2(r.billed), r2(r.collected), r2(r.rest), r2(r.advance)]));
}
