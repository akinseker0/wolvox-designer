import { requirePerm } from "@/lib/auth";
import { dt, isoDate, n } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { INVOICE_STATUS, INVOICE_TYPE, INVOICE_KIND, totalsOf } from "@/lib/invoice";
import { invoiceListQuery } from "@/lib/invoiceList";

export const runtime = "nodejs";

/** Giden faturalar Excel'i: listedeki süzgeçlerle. */
export async function GET(req: Request) {
  await requirePerm("invoice.view", "invoice.issue");
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const kind = sp.kind === "EFATURA" || sp.kind === "EARSIV" ? sp.kind : undefined;
  const rows = await invoiceListQuery({ kind, q: sp.q, durum: sp.durum, tip: sp.tip, bas: sp.bas, bit: sp.bit });
  return sheetResponse(`faturalar-${isoDate(new Date())}.xlsx`,
    ["Tarih", "Fatura no", "Belge no", "Alıcı", "Vergi / TC no", "Tür", "Tip", "Durum", "Para birimi", "Kur", "Ara toplam", "İskonto", "KDV", "Toplam", "Tevkifat", "Ödenecek", "TL karşılığı"],
    rows.map((r) => {
      const t = totalsOf(r.totals), rate = r.currency === "TRY" ? 1 : n(r.fxRate);
      return [dt(r.issuedAt ?? r.createdAt), r.invoiceNo ?? "", r.docNo ?? "", r.buyerName ?? "", r.buyerTaxNo ?? "", r.kind ? INVOICE_KIND[r.kind] : "", INVOICE_TYPE[r.type], INVOICE_STATUS[r.status] + (r.einvProvider === "HARICI" ? " (başka yerde kesildi)" : ""), r.currency, rate, t.subtotal, t.discount, t.vat, t.total, t.withholding, t.payable, Math.round(t.payable * rate * 100) / 100];
    }), { noTotal: true }); // durum, para birimi ve iade karışık: otomatik toplam yanıltır
}
