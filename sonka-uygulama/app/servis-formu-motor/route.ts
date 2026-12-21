import { requireUser } from "@/lib/auth";
import { engineHtml } from "@/lib/einvoice/xsltEngine";

export const runtime = "nodejs";

/** [2026-12-21] Servis formunu XSLT tasarımıyla çizen yazdırma motoru (lib/einvoice/xsltEngine.ts, print modu).
 *  Kod ya da veri içermez; servis formu sayfası tasarımı ve fişin XML'ini mesajla yollar. CSP başlığı next.config.ts'te. */
export async function GET() {
  await requireUser();
  return new Response(engineHtml({ print: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" } });
}
