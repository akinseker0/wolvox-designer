import { requirePerm } from "@/lib/auth";
import { waybillPdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("waybills.manage");
  const { id } = await params;
  const r = await waybillPdf(id);
  if (!r) return new Response("İrsaliye bulunamadı", { status: 404 });
  return pdfResponse(r.buf, `irsaliye-${r.no}.pdf`, new URL(req.url).searchParams.has("goster"));
}
