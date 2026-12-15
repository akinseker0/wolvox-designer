import { requirePerm } from "@/lib/auth";
import { isoDate, parseDate } from "@/lib/format";
import { sheetResponse } from "@/lib/csv";
import { pdfResponse } from "@/lib/pdf";
import { cariStatement, statementCells, statementPdf, STATEMENT_HEAD } from "@/lib/cari-statement";

export const runtime = "nodejs";

/** Cari ekstre Excel / PDF (ekrandaki tarih ve açık / kapalı süzgeçleriyle). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("cari.view");
  const { id } = await params;
  const sp = new URL(req.url).searchParams;
  const durum = sp.get("durum") === "acik" ? "acik" : sp.get("durum") === "kapali" ? "kapali" : null;
  const s = await cariStatement(id, { from: parseDate(sp.get("bas")), to: parseDate(sp.get("bit")), durum });
  if (!s) return new Response("Cari bulunamadı", { status: 404 });
  const base = `ekstre-${s.c.name.replace(/[^\p{L}\d]+/gu, "-")}-${isoDate(new Date())}`;
  if (sp.get("bicim") === "pdf") return pdfResponse(await statementPdf(s), `${base}.pdf`, true);
  return sheetResponse(`${base}.xlsx`, STATEMENT_HEAD, statementCells(s));
}
