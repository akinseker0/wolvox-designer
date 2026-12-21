import { requirePerm, can } from "@/lib/auth";
import { d } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { renderPdf, pdfResponse, money } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { exportRows, fmt, readSp, TABS } from "../query";

export const runtime = "nodejs";

/** Satış raporu Excel / PDF: ekrandaki sekme ve süzgeçlerle. Maliyet ve kâr sütunları yalnız yetkiliye. */
export async function GET(req: Request) {
  const u = await requirePerm("reports.sales");
  await requirePerm("finance.export");
  const sp = readSp(new URL(req.url).searchParams);
  const profit = can(u, "reports.salesProfit");
  if (sp.olcu === "kar" && !profit) delete sp.olcu;
  const { tab, rep, totals: t, range } = await exportRows(sp, profit);
  const tabName = TABS.find(([k]) => k === tab)?.[1] ?? "Özet";
  const base = `satis-raporu-${tab}-${range.bas}-${range.bit}`;
  const head = [...rep.cols.map((c) => c.h)];
  // ilk sütunun altındaki açıklama (kod, kategori, grup) Excel'de ayrı sütun
  const withSub = tab !== "satirlar" && tab !== "aylik" && rep.rows.some((r) => r.sub);
  if (new URL(req.url).searchParams.get("bicim") === "pdf") {
    const many = rep.cols.length > 8;
    const first = tab === "satirlar" ? 0 : 1;
    const buf = await renderPdf({
      title: "SATIŞ RAPORU", company: await companyBlock(), landscape: many, scale: rep.cols.length > 14 ? 0.75 : undefined,
      meta: [["Dönem", `${d(range.from)} - ${d(new Date(range.to.getTime() - 1))}`], ["Rapor", tabName], ["Tarih", d(new Date())]],
      toLabel: "Rapor", to: { name: rep.title, lines: [] },
      cols: rep.cols.map((c, i) => ({ h: c.h, w: i === 0 && first ? (many ? 18 : 30) : tab === "satirlar" && (i === 3 || i === 4) ? 16 : 10, align: c.num ? "right" as const : "left" as const })),
      rows: rep.rows.map((r) => ({ cells: r.cells.map((v, i) => fmt(v, rep.cols[i]).replace(/₺/g, "") ), sub: r.sub ?? null })),
      totals: [["Satış (KDV hariç)", money(t.net)], ["KDV", money(t.vat)], ...(profit ? [["Alış maliyeti", money(t.cost)] as [string, string], ["Brüt kâr", money(t.profit)] as [string, string]] : []), ["Satış (KDV dahil)", money(t.gross), true]],
      footer: "Satış tutarları KDV hariçtir. İş emri, mağaza satışı, proje satışı ve kesilen satış faturaları; iadeler düşülür.",
    });
    return pdfResponse(buf, `${base}.pdf`, true);
  }
  return sheetResponse(`${base}.xlsx`, withSub ? [head[0], "Açıklama", ...head.slice(1)] : head,
    [...rep.rows.map((r) => (withSub ? [r.cells[0], r.sub ?? "", ...r.cells.slice(1)] : r.cells)), ...(rep.foot ? [withSub ? [rep.foot[0], "", ...rep.foot.slice(1)] : rep.foot] : [])]);
}
