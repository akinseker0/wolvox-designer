import { getUser } from "@/lib/auth";
import { designText, designXslt, isXsltDoc, companyLogoData, fillLogo } from "@/lib/einvoice/xsltData";
import { xsltAccess, XSLT_PERM_MSG, XSLT_PHONE_MSG } from "@/lib/einvoice/xsltAccess";
import { checkXslt } from "@/lib/einvoice/xsltCheck";

export const runtime = "nodejs";

/** Fatura XSLT dosyası (entegratör portalına yüklemek için): faturada kullanılan tasarım, yoksa tasarım ayarlarından üretilen.
 *  ?varsayilan=1 tasarım ayarlarından üretilen şablonu verir (kod ekranında "Varsayılanı yükle"). ?tasarim=<id> kayıtlı bir tasarımı verir.
 *  ?indir=1 dosya olarak indirir. XSLT yetkisi gerekir; telefondan verilmez. */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return new Response(null, { status: 307, headers: { location: "/login" } });
  const a = await xsltAccess(u);
  if (a !== "ok") return new Response(a === "telefon" ? XSLT_PHONE_MSG : XSLT_PERM_MSG, { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" } });
  const q = new URL(req.url).searchParams;
  const id = q.get("tasarim");
  const b = q.get("belge");
  const doc = isXsltDoc(b) ? b : "fatura";
  const text = id ? await designText(id, doc) : await designXslt(undefined, { varsayilan: q.has("varsayilan"), doc, ham: !q.has("indir") });
  if (text === null) return new Response("Tasarım bulunamadı", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  // [DENETİM 2026-12-21] Kayıtlı tasarım, güncel denetimden geçmiyorsa indirilmez (kod ekranında hatasıyla açılır, düzeltilip kaydedilir)
  if (id && q.has("indir") && checkXslt(text, doc).errors.length) return new Response("Bu tasarım güvenlik denetiminden geçmiyor; kod ekranında düzeltip kaydedin", { status: 422, headers: { "content-type": "text/plain; charset=utf-8" } });
  // [2026-12-21] İndirilen dosyada (entegratör portalına yüklenir) firma logosu yer tutucusu güncel logoyla doldurulur;
  // kod ekranına giden metinde yer tutucu kalır
  const out = q.has("indir") ? fillLogo(text, await companyLogoData()) : text;
  return new Response(out, {
    headers: {
      // text/plain: tarayıcı bu adresi doğrudan açarsa şablonu çalıştırmaz, yalnız metni gösterir
      "content-type": q.has("indir") ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8",
      ...(q.has("indir") ? { "content-disposition": `attachment; filename="sonka-${doc}.xslt"` } : {}),
      "cache-control": "private, no-store",
    },
  });
}
