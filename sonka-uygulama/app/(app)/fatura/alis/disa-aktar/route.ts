import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, isoDate, n, parseDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { totalsOf } from "@/lib/invoice";
import { PURCHASE_TYPES, PURCHASE_STATUS, purchaseListWhere } from "@/lib/purchase";

export const runtime = "nodejs";

/** Alış, alış iade ve masraf faturaları Excel'i: listedeki süzgeçlerle. */
export async function GET(req: Request) {
  await requirePerm("purchase.manage");
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const rows = await db.invoice.findMany({ where: purchaseListWhere(sp, parseDate), orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }], take: 5000 });
  return sheetResponse(`alis-faturalari-${isoDate(new Date())}.xlsx`,
    ["Tarih", "Belge no", "Tür", "Tedarikçi", "Vergi / TC no", "Tedarikçi fatura no", "Vade", "Durum", "Para birimi", "Kur", "Ara toplam", "İskonto", "KDV", "Toplam", "Tevkifat", "Ödenecek", "TL karşılığı"],
    rows.map((r) => {
      const t = totalsOf(r.totals), rate = r.currency === "TRY" ? 1 : n(r.fxRate);
      return [dt(r.issuedAt ?? r.createdAt), r.docNo ?? "taslak", PURCHASE_TYPES[r.docType as keyof typeof PURCHASE_TYPES] ?? r.docType ?? "", r.buyerName ?? "", r.buyerTaxNo ?? "", r.supplierInvoiceNo ?? "", r.dueDate ? dt(r.dueDate) : "", PURCHASE_STATUS[r.status] ?? r.status, r.currency, rate, t.subtotal, t.discount, t.vat, t.total, t.withholding, t.payable, Math.round(t.payable * rate * 100) / 100];
    }), { noTotal: true }); // durum, para birimi ve iade karışık: otomatik toplam yanıltır
}
