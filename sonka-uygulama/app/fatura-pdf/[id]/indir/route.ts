import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoicePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("invoice.view", "invoice.draft", "invoice.issue");
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv) return new Response("Fatura bulunamadı", { status: 404 });
  const inline = new URL(req.url).searchParams.has("goster");
  return pdfResponse(await invoicePdf(inv), `fatura-${inv.invoiceNo ?? "taslak"}.pdf`, inline);
}
