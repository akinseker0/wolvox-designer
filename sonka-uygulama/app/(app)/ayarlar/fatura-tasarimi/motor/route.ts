import { requirePerm } from "@/lib/auth";
import { engineHtml } from "@/lib/einvoice/xsltEngine";

export const runtime = "nodejs";

/** XSLT önizleme motoru (lib/einvoice/xsltEngine.ts). CSP başlığı next.config.ts'te. */
export async function GET() {
  await requirePerm("settings.general");
  return new Response(engineHtml(), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" } });
}
