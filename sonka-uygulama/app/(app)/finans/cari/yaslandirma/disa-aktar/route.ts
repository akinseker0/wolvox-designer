import { requirePerm } from "@/lib/auth";
import { isoDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { AGE_BUCKETS } from "@/lib/cari-aging";
import { agingList } from "../query";

export async function GET(req: Request) {
  await requirePerm("cari.view");
  const sp = new URL(req.url).searchParams;
  const { rows, side, names } = await agingList(sp.get("yon"), sp.get("tur"));
  return sheetResponse(`cari-yaslandirma-${side === "alacak" ? "borclu" : "alacakli"}-${isoDate(new Date())}.xlsx`, ["Cari", ...AGE_BUCKETS.map((b) => b.label), "Toplam"],
    rows.map((r) => [names.get(r.customerId), ...AGE_BUCKETS.map((b) => r[b.key]), r.total]));
}
