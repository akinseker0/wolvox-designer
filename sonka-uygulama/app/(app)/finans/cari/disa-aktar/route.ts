import { requirePerm } from "@/lib/auth";
import { d, isoDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { renderPdf, money, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { cariList, cariType } from "../query";

export const runtime = "nodejs";
const r2 = (x: number) => Math.round(x * 100) / 100;
const bal = (v: number) => (Math.abs(v) < 0.005 ? money(0) : `${money(Math.abs(v))} ${v > 0 ? "(B)" : "(A)"}`);

/** Cari bakiye listesi Excel / PDF (borçlu, alacaklı, tür süzgeçleriyle). */
export async function GET(req: Request) {
  await requirePerm("cari.view");
  const sp = new URL(req.url).searchParams;
  const { rows, yon } = await cariList({ tur: sp.get("tur"), q: sp.get("q"), sifir: sp.get("sifir"), yon: sp.get("yon") });
  const title = yon === "borclu" ? "Borçlu cariler (alacaklarımız)" : yon === "alacakli" ? "Alacaklı cariler (borçlarımız)" : "Cari bakiye listesi";
  if (sp.get("bicim") === "pdf") {
    const rec = rows.reduce((a, x) => a + Math.max(0, x.b.balance), 0), pay = rows.reduce((a, x) => a + Math.max(0, -x.b.balance), 0);
    const buf = await renderPdf({
      title: title.toLocaleUpperCase("tr"), company: await companyBlock(), meta: [["Tarih", d(new Date())], ["Cari sayısı", String(rows.length)]],
      toLabel: "Liste", to: { name: title, lines: [] },
      cols: [{ h: "Cari", w: 34 }, { h: "Tür", w: 14 }, { h: "Borç", w: 17, align: "right" }, { h: "Alacak", w: 17, align: "right" }, { h: "Bakiye", w: 18, align: "right" }],
      rows: rows.map(({ c, b }) => ({ cells: [c.name, cariType(c), money(b.debit), money(b.credit), bal(b.balance)] })),
      totals: [["Carilerden alacağımız", money(rec)], ["Carilere borcumuz", money(pay)], ["Net", bal(rec - pay), true]],
      footer: "(B) cari bize borçlu, (A) biz cariye borçluyuz.",
    });
    return pdfResponse(buf, `cari-bakiye-${isoDate(new Date())}.pdf`, true);
  }
  return sheetResponse(`cari-bakiye-${isoDate(new Date())}.xlsx`, ["Cari no", "Cari", "Tür", "Telefon", "Döviz", "Vade (gün)", "Borç", "Alacak", "Bakiye", "B/A", "İleri tarihli"],
    rows.map(({ c, b }) => [c.customerNo, c.name, cariType(c), c.phone, c.currency, c.dueDays, r2(b.debit), r2(b.credit), r2(Math.abs(b.balance)), b.balance > 0.004 ? "B" : b.balance < -0.004 ? "A" : "", r2(b.future)]));
}
