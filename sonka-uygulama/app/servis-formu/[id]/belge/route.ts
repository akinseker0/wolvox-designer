// [2026-12-21] Servis formu, servis fişinde kullanılan XSLT tasarımıyla sunucuda çizilmiş hâli (servis formu sayfasındaki çerçeve).
// Tasarımın kodu tarayıcıya gitmez; sayfa korumalı alanda (CSP sandbox) açılır.
import { requireUser, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { canSee } from "@/lib/wo";
import { serviceDesignHtml } from "@/lib/serviceDocData";
import { renderedHtmlResponse, XsltRenderError } from "@/lib/xsltServer";

export const runtime = "nodejs";

const text = (msg: string, status: number) => new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const wo = await db.workOrder.findUnique({ where: { id } });
  if (!wo || !canSee(me, wo, { printForm: true })) return text("Servis bulunamadı", 404);
  if (!seesMoney(me)) return text("Fiyatlı fiş için yetkiniz yok", 403); // [MÜŞTERİ 2026-12-25] teknisyen fiyat görmez
  try {
    const r = await serviceDesignHtml(id);
    if (!r) return text("Servis fişinde XSLT tasarımı kullanılmıyor", 404);
    return renderedHtmlResponse(r.html, { "x-frame-options": "SAMEORIGIN" });
  } catch (e) {
    return text(e instanceof XsltRenderError ? e.message : "Servis fişi çizilemedi", 422);
  }
}
