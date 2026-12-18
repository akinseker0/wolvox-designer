import { requirePerm } from "@/lib/auth";
import { designXslt } from "@/lib/einvoice/xsltData";

export const runtime = "nodejs";

/** Fatura XSLT dosyası (entegratör portalına yüklemek için): kod ekranında kaydedilen şablon, yoksa tasarımdan üretilen.
 *  ?varsayilan=1 tasarım ayarlarından üretilen şablonu verir (kod ekranında "Varsayılanı yükle"). ?indir=1 dosya olarak indirir. */
export async function GET(req: Request) {
  await requirePerm("settings.general");
  const q = new URL(req.url).searchParams;
  return new Response(await designXslt(undefined, { varsayilan: q.has("varsayilan") }), {
    headers: {
      // text/plain: tarayıcı bu adresi doğrudan açarsa şablonu çalıştırmaz, yalnız metni gösterir
      "content-type": q.has("indir") ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8",
      ...(q.has("indir") ? { "content-disposition": 'attachment; filename="sonka-fatura.xslt"' } : {}),
      "cache-control": "private, no-store",
    },
  });
}
