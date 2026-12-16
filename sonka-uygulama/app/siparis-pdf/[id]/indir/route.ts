import { requirePerm } from "@/lib/auth";
import { orderPdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("orders.manage");
  const { id } = await params;
  const r = await orderPdf(id);
  if (!r) return new Response("Sipariş bulunamadı", { status: 404 });
  return pdfResponse(r.buf, `siparis-${r.no}.pdf`, new URL(req.url).searchParams.has("goster"));
}
