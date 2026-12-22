import { NextResponse } from "next/server";
import { can, requirePerm } from "@/lib/auth";
import { isoDate, parseDate } from "@/lib/format";
import { dayStart } from "@/lib/finance";
import { dailyCash } from "@/lib/dailyCash";
import { sheetResponse } from "@/lib/csv";

export async function GET(req: Request) {
  const u = await requirePerm("finance.export");
  if (!can(u, "finance.reports", "finance.allCash")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const day = dayStart(parseDate(new URL(req.url).searchParams.get("tarih") ?? undefined) ?? new Date());
  const r = await dailyCash(day);
  const f = (v: number) => Math.round(v * 100) / 100;
  return sheetResponse(`gunluk-kasa-${isoDate(day)}.csv`, ["Kasa", "Servisten tahsilat", "Gün başı", "Tahsilat", "Teslim edilen", "Gelen teslim", "Hakediş ödemesi", "Diğer", "Gün sonu"],
    r.rows.map((x) => [x.name, x.jobs, f(x.start), f(x.collected), f(x.handOut), f(x.handIn), f(x.earning), f(x.other), f(x.end)]));
}
