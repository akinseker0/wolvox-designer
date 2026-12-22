import { requirePerm } from "@/lib/auth";
import { d } from "@/lib/format";
import { validMonth } from "@/lib/finance";
import { partnerStatement } from "@/lib/partnerStatement";
import { sheetResponse } from "@/lib/csv";

const f = (v: number) => Math.round(v * 100) / 100;
export async function GET(req: Request) {
  await requirePerm("finance.export");
  await requirePerm("finance.reports", "partners.manage");
  const q = new URL(req.url).searchParams;
  const month = validMonth(q.get("ay"));
  const st = await partnerStatement(q.get("partner") ?? "", month);
  if (!st) return new Response("Partner bulunamadı", { status: 404 });
  return sheetResponse(`partner-ozet-${month}.csv`, ["Tarih", "Servis", "Müşteri", "İlçe", "Hizmet / işlemler", "Tutar", "Biz aldık", "Partner aldı", "Kalan", "Firma hakedişi"],
    st.jobs.map((j) => [d(j.doneAt), j.orderNo, j.customer, j.district, j.what, f(j.total), f(j.us), f(j.them), f(j.remaining), f(j.share)]));
}
