import { requirePerm } from "@/lib/auth";
import { quotePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("quotes.manage");
  const { id } = await params;
  const r = await quotePdf(id);
  if (!r) return new Response("Teklif bulunamadı", { status: 404 });
  return pdfResponse(r.buf, `teklif-${r.no}.pdf`, new URL(req.url).searchParams.has("goster"));
}
