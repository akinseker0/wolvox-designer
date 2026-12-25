// [MÜŞTERİ 10b.18] Servis formu PDF indirme (sunucuda üretilir; müşteri imzası varsa basılır).
import { requireUser, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { canSee } from "@/lib/wo";
import { servicePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";
import { serviceDesignPdf } from "@/lib/serviceDocData";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const wo = await db.workOrder.findUnique({ where: { id } });
  if (!wo || !canSee(me, wo, { printForm: true })) return new Response("Servis bulunamadı", { status: 404 });
  // [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa PDF o tasarımla üretilir; sunucuda tarayıcı yoksa servis formu açılır ve
  // yazdırma penceresi gelir. ?hazir=1 hazır şablonun PDF'ini indirir.
  const sp = new URL(req.url).searchParams;
  // [MÜŞTERİ 2026-12-25] ücreti görmeyen (teknisyen) fiyatsız hazır fişi alır (tasarımda fiyat alanları var)
  const money = seesMoney(me);
  if (money && !sp.has("hazir")) {
    // [2026-12-21] Tasarımla doğrudan PDF (puppeteer); üretilemezse yazdırma sayfası
    const d = await serviceDesignPdf(id);
    if (d === null) return new Response(null, { status: 303, headers: { location: `/servis-formu/${id}?yazdir=1` } });
    if (d !== "tasarim-yok") return pdfResponse(d.buf, `servis-formu-${d.no}.pdf`, sp.has("goster"));
  }
  const r = await servicePdf(id, { noPrices: !money });
  if (!r) return new Response("Servis bulunamadı", { status: 404 });
  return pdfResponse(r.buf, `servis-formu-${r.no}.pdf`, sp.has("goster"));
}
