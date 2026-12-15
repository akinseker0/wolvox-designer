// [MÜŞTERİ 10b.18] Servis formu PDF indirme (sunucuda üretilir; müşteri imzası varsa basılır).
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canSee } from "@/lib/wo";
import { servicePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const wo = await db.workOrder.findUnique({ where: { id } });
  if (!wo || !canSee(me, wo, { printForm: true })) return new Response("İş emri bulunamadı", { status: 404 });
  const r = await servicePdf(id);
  if (!r) return new Response("İş emri bulunamadı", { status: 404 });
  return pdfResponse(r.buf, `servis-formu-${r.no}.pdf`, new URL(req.url).searchParams.has("goster"));
}
