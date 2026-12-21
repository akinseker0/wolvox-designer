// [2026-12-21] Paylaşılan servis formu, servis fişinde kullanılan XSLT tasarımıyla (sunucuda çizilmiş). /belge/<token> buraya yönlendirir.
// Ayrı adres: yanıt korumalı alanda açılmalı (next.config.ts'te bu yola özel CSP sandbox); PDF yanıtlarına sandbox konamaz.
import { readDocShareToken } from "@/lib/docSend";
import { serviceDesignHtml } from "@/lib/serviceDocData";
import { renderedHtmlResponse } from "@/lib/xsltServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await readDocShareToken(token);
  const h = t?.kind === "servis" ? await serviceDesignHtml(t.id).catch(() => null) : null;
  // Tasarım yoksa (ya da çizilemezse) hazır şablonun PDF'i
  if (!h) return new Response(null, { status: 303, headers: { location: `/belge/${encodeURIComponent(token)}?hazir=1`, "referrer-policy": "no-referrer" } });
  return renderedHtmlResponse(h.html, { "x-robots-tag": "noindex" });
}
