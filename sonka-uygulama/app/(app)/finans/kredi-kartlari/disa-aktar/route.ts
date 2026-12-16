import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n } from "@/lib/format";
import { period, rangeWhere } from "@/lib/finance";
import { CARD_TX_KIND } from "@/lib/cards";
import { sheetResponse } from "@/lib/csv";

export const runtime = "nodejs";

/** Kart hareketleri Excel'i (seçilen dönemde, bütün kartlar): kart × kategori raporunun ham satırları. */
export async function GET(req: Request) {
  await requirePerm("finance.allCash");
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const p = period({ ...sp, donem: sp.donem ?? "ay" });
  const rows = await db.cardTransaction.findMany({ where: { date: rangeWhere(p) }, orderBy: [{ date: "asc" }], take: 20000, include: { bankAccount: { select: { name: true } } } });
  return sheetResponse(`kredi-karti-hareketleri-${isoDate(new Date())}.xlsx`, ["Kart", "Tarih", "İşlem", "İşyeri / açıklama", "Kategori", "Taksit", "Ekstre ayı", "Son ödeme", "Tutar"],
    rows.map((r) => [r.bankAccount.name, d(r.date), CARD_TX_KIND[r.kind] ?? r.kind, r.merchant ?? "", r.category ?? "", r.installmentCount > 1 ? `${r.installmentNo}/${r.installmentCount}` : "", r.statementMonth, d(r.dueDate), n(r.amount)]));
}
