// Entegratördeki resmi belge: ?tur=pdf (varsayılan) ya da ?tur=xml (UBL). Giden ve gelen e-Fatura / e-Arşiv için.
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/upload";
import { einvProvider, EINV_ARCHIVE } from "@/lib/einvoice/manager";
import { EInvoiceError, type EinvKind } from "@/lib/einvoice/types";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const { id } = await params;
  const tur = new URL(req.url).searchParams.get("tur") === "xml" ? "xml" : "pdf";
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv?.uuid || !inv.einvProvider || inv.einvProvider === "SIMULASYON") return new Response("Bu fatura entegratörde değil", { status: 404 });
  if (inv.direction === "GIDEN" && inv.einvStatus !== "GONDERILDI") return new Response("Fatura henüz entegratöre gönderilmedi", { status: 409 });
  const name = `${(inv.invoiceNo ?? inv.uuid).replace(/[^A-Za-z0-9_-]/g, "")}.${tur}`;
  // Sonka'daki kopya (gönderimden sonra arşivlenir); yoksa entegratörden indirilir
  if (inv.xmlUrl === "arsiv") {
    try {
      const bytes = await readFile(path.join(UPLOAD_DIR, EINV_ARCHIVE, `${inv.id.replace(/[^a-z0-9]/gi, "")}.${tur}`));
      return new Response(new Uint8Array(bytes), { headers: { "content-type": tur === "pdf" ? "application/pdf" : "application/xml", "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    } catch { /* kopya yoksa entegratörden */ }
  }
  try {
    const p = await einvProvider({ provider: inv.einvProvider as "BIRFATURA" | "EDM", testMode: inv.environment !== "LIVE" });
    const f = await p.download(inv.uuid, (inv.kind ?? "EARSIV") as EinvKind, tur, inv.direction === "GELEN" ? "IN" : "OUT");
    return new Response(new Uint8Array(f.bytes), { headers: { "content-type": f.contentType, "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store" } });
  } catch (e) {
    return new Response(e instanceof EInvoiceError ? `İndirilemedi: ${e.message}` : "İndirilemedi", { status: 502, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
