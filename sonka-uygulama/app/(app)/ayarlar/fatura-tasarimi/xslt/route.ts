import { requirePerm } from "@/lib/auth";
import { designXslt } from "@/lib/einvoice/xsltData";

export const runtime = "nodejs";

/** Kayıtlı fatura tasarımının XSLT dosyası (entegratör portalına yüklemek için). ?goster=1 tarayıcıda şablon olarak kullanılır. */
export async function GET(req: Request) {
  await requirePerm("settings.general");
  const show = new URL(req.url).searchParams.has("goster");
  return new Response(await designXslt(), {
    headers: {
      "content-type": show ? "text/xsl; charset=utf-8" : "application/xml; charset=utf-8",
      ...(show ? {} : { "content-disposition": 'attachment; filename="sonka-fatura.xslt"' }),
      "cache-control": "private, no-store",
    },
  });
}
