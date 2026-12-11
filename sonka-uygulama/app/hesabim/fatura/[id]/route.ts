import { db } from "@/lib/db";
import { getPortalPhone } from "@/lib/portal";
import { invoicePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

// Müşteri portalı: yalnız bu cep numarasına kayıtlı müşterinin gönderilmiş faturası indirilebilir.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const phone = await getPortalPhone();
  if (!phone) return new Response("Oturum yok", { status: 401 });
  const { id } = await params;
  const inv = await db.invoice.findFirst({
    where: { id, direction: "GIDEN", status: "SENT", customer: { deletedAt: null, OR: [{ phone }, { phone2: phone }] } },
  });
  if (!inv) return new Response("Fatura bulunamadı", { status: 404 });
  return pdfResponse(await invoicePdf(inv), `fatura-${inv.invoiceNo ?? ""}.pdf`);
}
