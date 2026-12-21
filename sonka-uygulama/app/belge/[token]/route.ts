// Paylaşılan teklif / sipariş PDF'i (oturum gerekmez; imzalı, süreli, salt-okunur bağlantı; WhatsApp mesajındaki bağlantı).
import { readDocShareToken } from "@/lib/docSend";
import { quotePdf, orderPdf, servicePdf, invoicePdf } from "@/lib/pdfDocs";
import { db } from "@/lib/db";
import { pdfResponse } from "@/lib/pdf";
import { serviceDesignPdf } from "@/lib/serviceDocData";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await readDocShareToken(token);
  // [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa bağlantı servis formunu o tasarımla verir. ?hazir=1 hazır şablonun PDF'i
  // (tasarım çizilemediğinde de oraya dönülür).
  // Tasarımla PDF üretilebiliyorsa (puppeteer) PDF verilir, üretilemezse tasarımlı yazdırma sayfasına gidilir.
  if (t?.kind === "servis" && !new URL(req.url).searchParams.has("hazir")) {
    const d = await serviceDesignPdf(t.id);
    if (d === null) return new Response(null, { status: 303, headers: { location: `/belge/${encodeURIComponent(token)}/tasarim`, "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } });
    if (d !== "tasarim-yok") return shared(pdfResponse(d.buf, `servis-${d.no}.pdf`, true));
  }
  const r = !t ? null : t.kind === "teklif" ? await quotePdf(t.id) : t.kind === "siparis" ? await orderPdf(t.id) : t.kind === "servis" ? await servicePdf(t.id) : await faturaPdf(t.id);
  if (!r) return new Response("Belge bağlantısının süresi dolmuş, bağlantı iptal edilmiş ya da geçersiz. Yeni bağlantı için firmayla görüşün.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" } });
  return shared(pdfResponse(r.buf, `${t!.kind}-${r.no}.pdf`, true));
}

function shared(res: Response) {
  res.headers.set("x-robots-tag", "noindex");
  res.headers.set("referrer-policy", "no-referrer");
  res.headers.set("cache-control", "private, no-store");
  return res;
}

/** Paylaşılan fatura çıktısı: yalnız kesilmiş (taslak olmayan, iptal edilmemiş) fatura. */
async function faturaPdf(id: string) {
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv || !inv.invoiceNo || inv.status === "DRAFT" || inv.status === "CANCELLED") return null;
  return { buf: await invoicePdf(inv), no: inv.invoiceNo };
}
