import { requirePerm } from "@/lib/auth";
import { d, isoDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { CARI_KIND } from "@/lib/cari-core";
import { vadeList } from "../query";

const r2 = (x: number) => Math.round(x * 100) / 100;
export async function GET(req: Request) {
  await requirePerm("cari.view");
  const sp = new URL(req.url).searchParams;
  const { rows, names } = await vadeList({ yon: sp.get("yon"), durum: sp.get("durum"), gun: sp.get("gun") });
  return sheetResponse(`cari-vade-${isoDate(new Date())}.xlsx`, ["Cari", "Telefon", "Tarih", "Vade", "Gecikme (gün)", "Tür", "Belge", "Kalem tutarı", "Açık tutar"],
    rows.map((r) => [names.get(r.customerId)?.name, names.get(r.customerId)?.phone, d(r.date), d(r.due), r.days, CARI_KIND[r.kind] ?? r.kind, r.docNo, r2(Math.abs(r.amount)), r2(Math.abs(r.open))]));
}
