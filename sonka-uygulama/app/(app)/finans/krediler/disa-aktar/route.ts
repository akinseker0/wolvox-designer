import { requirePerm } from "@/lib/auth";
import { d, isoDate, n } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { loans } from "../query";

export const runtime = "nodejs";

/** Kredi raporu Excel: her taksit bir satır */
export async function GET(req: Request) {
  await requirePerm("finance.allCash");
  const durum = new URL(req.url).searchParams.get("durum");
  const rows = await loans(durum === "kapali" ? false : durum === "tumu" ? undefined : true);
  return sheetResponse(`kredi-raporu-${isoDate(new Date())}.xlsx`, ["Kredi", "Kredi no", "Banka", "Kullanım", "Taksit no", "Vade", "Anapara", "Faiz", "Vergi", "Taksit tutarı", "Ödendi", "Ödeme tarihi"],
    rows.flatMap(({ l }) => l.installments.map((i) => [l.name, l.loanNo ?? "", l.bankAccount.name, d(l.startDate), i.earlyClose ? "Erken kapatma" : i.no, d(i.dueDate), n(i.principal), n(i.interest), n(i.tax), n(i.total), i.earlyClose ? "Erken kapatıldı" : i.cancelledAt ? "Erken kapatmayla kapandı" : i.paidAt ? "Evet" : "Hayır", i.paidAt ? d(i.paidAt) : ""])));
}
