import { requirePerm } from "@/lib/auth";
import { sheetResponse } from "@/lib/csv";
import { monthKey, validMonth } from "@/lib/finance";
import { incomeExpenseReport, LEDGER_KIND, type Donem } from "@/lib/incomeExpense";

/** [MÜŞTERİ 12c.2] Gelir / gider raporu Excel: dönem satırları, ardından kırılım (önceki dönem ve bütçe ile). */
export async function GET(req: Request) {
  await requirePerm("finance.incomeExpense");
  const sp = new URL(req.url).searchParams;
  const donem: Donem = sp.get("donem") === "gun" || sp.get("donem") === "yil" ? (sp.get("donem") as Donem) : "ay";
  const ay = validMonth(sp.get("ay"));
  const yil = /^\d{4}$/.test(sp.get("yil") ?? "") ? Number(sp.get("yil")) : Number(monthKey().slice(0, 4));
  const grup = sp.get("grup") === "merkez" ? "merkez" : "kategori";
  const r = await incomeExpenseReport({ donem, ay, yil, grup });
  const rows: (string | number | null)[][] = r.rows.filter((x) => donem !== "gun" || x.income || x.expense).map((x) => [x.label, x.income, x.expense, x.net]);
  rows.push(["Toplam", r.totals.income, r.totals.expense, r.totals.net], [null, null, null, null]);
  rows.push([grup === "kategori" ? "Kategori" : "Masraf merkezi", "Tür", r.title, r.prevTitle, "Bütçe", "Bütçe farkı"]);
  for (const b of r.breakdown) rows.push([b.label, LEDGER_KIND[b.kind], b.cur, b.prev, b.budget, b.budget != null ? Math.round((b.budget - b.cur) * 100) / 100 : null]);
  // [DENETİM 2026-12-28] ekrandaki gibi kırılımın gider ve gelir toplamı
  const sum = (k: string, f: "cur" | "prev") => Math.round(r.breakdown.filter((b) => b.kind === k).reduce((a, b) => a + (b[f] ?? 0), 0) * 100) / 100;
  for (const k of ["EXPENSE", "INCOME"]) if (r.breakdown.some((b) => b.kind === k)) rows.push([`Toplam · ${LEDGER_KIND[k]}`, null, sum(k, "cur"), sum(k, "prev"), null, null]);
  return sheetResponse(`gelir-gider-${donem}-${donem === "gun" ? ay : yil}`, ["Dönem", "Gelir", "Gider", "Fark", "", ""], rows);
}
