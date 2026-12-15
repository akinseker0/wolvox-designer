// Paylaşılan teklif / sipariş PDF'i (oturum gerekmez; imzalı, süreli, salt-okunur bağlantı; WhatsApp mesajındaki bağlantı).
import { readDocShareToken } from "@/lib/docSend";
import { quotePdf, orderPdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await readDocShareToken(token);
  const r = !t ? null : t.kind === "teklif" ? await quotePdf(t.id) : await orderPdf(t.id);
  if (!r) return new Response("Belge bağlantısının süresi dolmuş ya da bağlantı geçersiz. Yeni bağlantı için firmayla görüşün.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" } });
  const res = pdfResponse(r.buf, `${t!.kind}-${r.no}.pdf`, true);
  res.headers.set("x-robots-tag", "noindex");
  res.headers.set("referrer-policy", "no-referrer");
  res.headers.set("cache-control", "private, no-store");
  return res;
}
