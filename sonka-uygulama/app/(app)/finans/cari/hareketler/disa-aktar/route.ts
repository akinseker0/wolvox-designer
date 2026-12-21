import { requirePerm } from "@/lib/auth";
import { d } from "@/lib/format";
import { dateRange } from "@/lib/range";
import { sheetResponse } from "@/lib/csv";
import { renderPdf, money, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { cariMovements, cariMonthly } from "@/lib/cariMovements";
import { monthLabel } from "@/lib/salesReport";

export const runtime = "nodejs";
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Cari hareket raporu / aylık analiz Excel ve PDF (ekrandaki süzgeçlerle). */
export async function GET(req: Request) {
  await requirePerm("cari.view");
  const sp = new URL(req.url).searchParams;
  const g = (k: string) => sp.get(k)?.slice(0, 120) || null;
  const r = dateRange(g("bas"), g("bit"));
  const f = { from: r.from, to: r.to, tur: g("tur"), kind: g("kind"), yon: g("yon"), q: g("q"), belge: g("belge"), mgrup: g("mgrup"), ok1: g("ok1") };
  const pdf = sp.get("bicim") === "pdf";
  const period = `${d(r.from)} - ${d(new Date(r.to.getTime() - 1))}`;
  if (sp.get("gorunum") === "aylik") {
    const olcu = g("olcu") === "alacak" || g("olcu") === "net" ? (g("olcu") as "alacak" | "net") : "borc";
    const m = await cariMonthly(f, olcu);
    if (m.tooLong) return new Response("Aylık analiz en çok 24 ay gösterir; tarih aralığını daraltın.", { status: 400 });
    const head = ["Cari", ...m.months.map(monthLabel), "Toplam"];
    const rows = m.rows.map((x) => [x.name, ...x.cells.map((v) => v || null), x.total]);
    const name = `cari-aylik-${olcu}-${r.bas}-${r.bit}`;
    if (pdf) {
      const buf = await renderPdf({
        title: "CARİ HAREKET ANALİZİ", company: await companyBlock(), landscape: head.length > 8, scale: head.length > 14 ? 0.75 : undefined,
        meta: [["Dönem", period], ["Değer", olcu === "borc" ? "Borç" : olcu === "alacak" ? "Alacak" : "Net"], ["Tarih", d(new Date())]],
        toLabel: "Rapor", to: { name: "Aylık cari hareket analizi", lines: [] },
        cols: head.map((h, i) => ({ h, w: i === 0 ? 20 : 8, align: i ? "right" as const : "left" as const })),
        rows: rows.map((c) => ({ cells: c.map((v, i) => (i === 0 ? String(v ?? "") : v == null ? "" : money(Number(v)).replace(" TL", ""))) })),
        totals: [["Toplam", money(m.total), true]], footer: "Tutarlar TL.",
      });
      return pdfResponse(buf, `${name}.pdf`, true);
    }
    return sheetResponse(`${name}.xlsx`, head, [...rows, ["Toplam", ...m.totals, m.total]]);
  }
  const list = await cariMovements(f, 50000);
  const name = `cari-hareketleri-${r.bas}-${r.bit}`;
  if (pdf) {
    const buf = await renderPdf({
      title: "CARİ HAREKET RAPORU", company: await companyBlock(), landscape: true,
      meta: [["Dönem", period], ["Hareket", String(list.count)], ["Tarih", d(new Date())]],
      toLabel: "Rapor", to: { name: "Cari hareketleri", lines: [] },
      cols: [{ h: "Tarih", w: 9 }, { h: "Cari", w: 22 }, { h: "Tür", w: 15 }, { h: "Belge", w: 12 }, { h: "Açıklama", w: 20 }, { h: "Borç", w: 11, align: "right" }, { h: "Alacak", w: 11, align: "right" }],
      rows: list.rows.map((x) => ({ cells: [d(x.date), x.customer.name, x.kindLabel, x.docNo ?? "", x.note ?? "", x.debit ? money(x.debit) : "", x.credit ? money(x.credit) : ""] })),
      totals: [["Borç toplamı", money(list.debit)], ["Alacak toplamı", money(list.credit)], ["Fark", money(r2(list.debit - list.credit)), true]],
      footer: list.count > list.rows.length ? `İlk ${list.rows.length} hareket yazıldı; toplamlar hepsinin.` : null,
    });
    return pdfResponse(buf, `${name}.pdf`, true);
  }
  return sheetResponse(`${name}.xlsx`, ["Tarih", "Vade", "Cari no", "Cari", "İşlem türü", "Belge no", "Açıklama", "Borç", "Alacak", "Döviz", "Döviz tutarı"],
    list.rows.map((x) => [d(x.date), x.dueDate ? d(x.dueDate) : "", x.customer.customerNo, x.customer.name, x.kindLabel, x.docNo, x.note, x.debit ? r2(x.debit) : null, x.credit ? r2(x.credit) : null, x.currency !== "TRY" ? x.currency : null, x.currency !== "TRY" ? (x.fxDebit || x.fxCredit) : null]));
}
