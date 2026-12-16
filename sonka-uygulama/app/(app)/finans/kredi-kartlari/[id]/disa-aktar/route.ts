import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, tl } from "@/lib/format";
import { monthLabel } from "@/lib/finance";
import { CARD_TX_KIND, cardSummaries, dueOfMonth, statementDate } from "@/lib/cards";
import { sheetResponse } from "@/lib/csv";
import { renderPdf, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";

export const runtime = "nodejs";

/** Kredi kartı dönem ekstresi: Excel ya da PDF (?bicim=pdf). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("finance.allCash");
  const { id } = await params;
  const sp = new URL(req.url).searchParams;
  const card = await db.bankAccount.findUnique({ where: { id } });
  if (!card || card.kind !== "KREDI_KARTI") return new Response("Kart bulunamadı", { status: 404 });
  const [s] = await cardSummaries({ id });
  const ay = /^\d{4}-\d{2}$/.test(sp.get("ay") ?? "") ? sp.get("ay")! : s.lastMonth;
  const rows = await db.cardTransaction.findMany({ where: { bankAccountId: id, statementMonth: ay }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] });
  const total = rows.reduce((t, r) => t + n(r.amount), 0);
  const inst = (r: (typeof rows)[number]) => (r.installmentCount > 1 ? `${r.installmentNo}/${r.installmentCount}` : "");
  const file = `kredi-karti-${ay}`;
  if (sp.get("bicim") === "pdf") {
    const buf = await renderPdf({
      title: "KREDİ KARTI EKSTRESİ", company: await companyBlock(),
      meta: [["Dönem", monthLabel(ay)], ["Kesim", d(statementDate(card, ay))], ["Son ödeme", d(dueOfMonth(card, ay))]],
      toLabel: "Kart", to: { name: card.name, lines: [card.bankName ?? "", card.last4 ? `•••• ${card.last4}` : ""].filter(Boolean) },
      cols: [{ h: "Tarih", w: 12 }, { h: "İşlem", w: 14 }, { h: "İşyeri / açıklama", w: 34 }, { h: "Kategori", w: 16 }, { h: "Taksit", w: 9 }, { h: "Tutar", w: 15, align: "right" }],
      rows: rows.map((r) => ({ cells: [d(r.date), CARD_TX_KIND[r.kind] ?? r.kind, r.merchant ?? r.note ?? "-", r.category ?? "-", inst(r), tl(r.amount)] })),
      totals: [["Dönem toplamı", tl(total), true], ["Toplam kart borcu", tl(s.debt)]],
      footer: "Borç +, ödeme ve iade −. Kart numarası tutulmaz.",
    });
    return pdfResponse(buf, `${file}.pdf`, true);
  }
  return sheetResponse(`${file}-${isoDate(new Date())}.xlsx`, ["Tarih", "İşlem", "İşyeri / açıklama", "Kategori", "Taksit", "Ekstre ayı", "Son ödeme", "Tutar", "Not"],
    rows.map((r) => [d(r.date), CARD_TX_KIND[r.kind] ?? r.kind, r.merchant ?? "", r.category ?? "", inst(r), r.statementMonth, d(r.dueDate), n(r.amount), r.note ?? ""]));
}
