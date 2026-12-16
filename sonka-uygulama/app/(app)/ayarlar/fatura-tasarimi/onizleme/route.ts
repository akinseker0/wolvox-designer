import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { invoicePdf } from "@/lib/pdfDocs";
import { pdfResponse } from "@/lib/pdf";
import { sampleInvoice } from "@/lib/invoiceView";
import { lookFromParams } from "@/lib/invoiceDesign";

export const runtime = "nodejs";

/** Fatura tasarımı önizlemesi: adresteki (kaydedilmemiş) görünümle örnek ya da son kesilen faturanın PDF'i. Hiçbir şey kaydedilmez. */
export async function GET(req: Request) {
  await requirePerm("settings.general");
  const sp = new URL(req.url).searchParams;
  const base = lookFromParams((k) => sp.get(k), (k) => sp.has(k));
  const ids = sp.getAll("banks").filter((x) => /^[a-z0-9]{8,40}$/i.test(x)).slice(0, 20);
  const look = { ...base, bankIds: ids };
  const which = sp.get("ornek");
  const last = which === "son" ? await db.invoice.findFirst({ where: { direction: "GIDEN", status: { in: ["SENT", "ERROR"] } }, orderBy: { issuedAt: "desc" } }) : null;
  const inv = last ?? sampleInvoice(which === "doviz" ? "USD" : "TRY");
  return pdfResponse(await invoicePdf(inv, { look }), "fatura-onizleme.pdf", true);
}
