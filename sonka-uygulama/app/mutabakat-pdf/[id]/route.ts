import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n } from "@/lib/format";
import { renderPdf, money, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { appBaseUrl } from "@/lib/pay/core";

export const runtime = "nodejs";

/** Cari mutabakat mektubu (BA/BS mutabakat mektubu düzeninde, yanıt bağlantısıyla). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("cari.view");
  const { id } = await params;
  const r = await db.cariReconciliation.findUnique({ where: { id }, include: { customer: { select: { name: true, taxNumber: true, taxOffice: true } } } });
  if (!r) return new Response("Mutabakat bulunamadı", { status: 404 });
  const b = n(r.balance);
  const url = `${await appBaseUrl()}/mutabakat/${r.token}`;
  const side = Math.abs(b) < 0.005 ? "bakiye sıfırdır" : b > 0 ? `${money(b)} firmamıza BORÇLU bakiye vermektedir` : `${money(-b)} firmamızdan ALACAKLI bakiye vermektedir`;
  const buf = await renderPdf({
    title: "CARİ HESAP MUTABAKAT MEKTUBU",
    company: await companyBlock(),
    meta: [["Tarih", d(r.createdAt)], ["Mutabakat tarihi", d(r.asOf)]],
    toLabel: "Sayın",
    to: { name: r.customer.name, lines: [r.customer.taxNumber ? `Vergi no: ${r.customer.taxNumber}${r.customer.taxOffice ? ` · ${r.customer.taxOffice}` : ""}` : ""].filter(Boolean) },
    subject: `Kayıtlarımıza göre ${d(r.asOf)} tarihi itibarıyla cari hesabınız ${side}.`,
    cols: [{ h: "Açıklama", w: 70 }, { h: "Tutar", w: 30, align: "right" }],
    rows: [{ cells: [`${d(r.asOf)} tarihli bakiye ${b > 0 ? "(B)" : b < 0 ? "(A)" : ""}`, money(Math.abs(b))] }],
    totals: [["Bakiye", money(Math.abs(b)), true]],
    notesLabel: "Yanıt",
    notes: `Kayıtlarınızla karşılaştırıp mutabık olup olmadığınızı bildirmenizi rica ederiz. Yanıt bağlantısı: ${url}\n\nMutabığız / Mutabık değiliz (fark: ______________)\n\nYetkili ad soyad, kaşe ve imza: ______________________________`,
    footer: "Mutabık olmamanız halinde kendi kayıtlarınızdaki bakiyeyi ve hesap ekstrenizi göndermenizi rica ederiz.",
  });
  return pdfResponse(buf, `mutabakat-${r.customer.name.replace(/[^\p{L}\d]+/gu, "-")}.pdf`, true);
}
