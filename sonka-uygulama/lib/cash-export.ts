import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { d, dtText as dt, isoDate, money as moneyCur, n } from "./format";
import { sheetResponse } from "./csv";
import { renderPdf, pdfResponse } from "./pdf";
import { companyBlock } from "./pdfDocs";
import { CASH_KIND, balanceBefore, period } from "./finance";
import { CATEGORY_LABEL } from "./bank-labels";

const METHOD_TR: Record<string, string> = { CASH: "Nakit", CARD: "Kredi kartı", TRANSFER: "Havale / EFT", OTHER: "Diğer", CHEQUE: "Çek / senet", OPEN: "Açık hesap" };

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Kasa / banka hesap ekstresi: Excel ya da PDF (?bicim=pdf), dönem seçimiyle. */
export async function cashStatement(req: Request, where: Prisma.CashMovementWhereInput, name: string, currency: string, file: string) {
  const qs = new URL(req.url).searchParams;
  const sp = Object.fromEntries(qs.entries());
  const p = period(sp);
  const rows = await db.cashMovement.findMany({ where: { ...where, createdAt: { ...(p.from ? { gte: p.from } : {}), ...(p.to ? { lt: p.to } : {}) } }, orderBy: { createdAt: "asc" }, take: 20000 });
  const start = await balanceBefore(where, p.from);
  let run = start;
  const lines = rows.map((m) => {
    const a = n(m.amount);
    run = r2(run + a);
    return { m, a, run, what: (m.category && CATEGORY_LABEL[m.category]) || CASH_KIND[m.kind] || m.kind };
  });
  const inSum = lines.filter((l) => l.a > 0).reduce((s, l) => s + l.a, 0), outSum = lines.filter((l) => l.a < 0).reduce((s, l) => s - l.a, 0);
  if (qs.get("bicim") === "pdf") {
    const mc = (v: number) => moneyCur(v, currency);
    const buf = await renderPdf({
      title: "HESAP EKSTRESİ", company: await companyBlock(),
      meta: [["Hesap", name], ["Dönem", p.label], ["Tarih", d(new Date())]],
      toLabel: "Hesap", to: { name, lines: [`Dönem başı bakiye: ${mc(start)}`] },
      cols: [{ h: "Tarih", w: 14 }, { h: "Tür", w: 16 }, { h: "Açıklama", w: 34 }, { h: "Tutar", w: 18, align: "right" }, { h: "Bakiye", w: 18, align: "right" }],
      rows: lines.map((l) => ({ cells: [dt(l.m.createdAt), l.what, [l.m.docNo, l.m.note].filter(Boolean).join(" · "), mc(l.a), mc(l.run)] })),
      totals: [["Giren", mc(inSum)], ["Çıkan", mc(outSum)], ["Dönem sonu bakiye", mc(run), true]],
      footer: "Bakiye sistemden geçen hareketlerle hesaplanır.",
    });
    return pdfResponse(buf, `${file}-${isoDate(new Date())}.pdf`, true);
  }
  return sheetResponse(`${file}-${isoDate(new Date())}.xlsx`, ["Tarih", "Tür", "Belge no", "Açıklama", "Ödeme şekli", "Giren", "Çıkan", "Bakiye", "Para birimi"],
    [["", "Dönem başı", "", "", "", "", "", r2(start), currency], ...lines.map((l) => [dt(l.m.createdAt), l.what, l.m.docNo ?? "", l.m.note ?? "", METHOD_TR[l.m.method] ?? l.m.method, l.a > 0 ? l.a : "", l.a < 0 ? -l.a : "", l.run, currency])]);
}
