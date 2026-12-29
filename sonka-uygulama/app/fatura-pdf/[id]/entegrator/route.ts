// Entegratördeki resmi belge: ?tur=pdf (varsayılan) ya da ?tur=xml (UBL). Giden ve gelen e-Fatura / e-Arşiv için.
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/upload";
import { einvProvider, viaIntegrator, archiveEinv, EINV_ARCHIVE } from "@/lib/einvoice/manager";
import { EInvoiceError, type EinvKind } from "@/lib/einvoice/types";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const { id } = await params;
  const tur = new URL(req.url).searchParams.get("tur") === "xml" ? "xml" : "pdf";
  const inv = await db.invoice.findUnique({ where: { id } });
  if (!inv?.uuid || !viaIntegrator(inv.einvProvider)) return new Response("Bu fatura entegratörde değil", { status: 404 });
  if (inv.direction === "GIDEN" && inv.einvStatus !== "GONDERILDI") return new Response("Fatura henüz entegratöre gönderilmedi", { status: 409 });
  const name = `${(inv.invoiceNo ?? inv.uuid).replace(/[^A-Za-z0-9_-]/g, "")}.${tur}`;
  const kind = (inv.kind ?? "EARSIV") as EinvKind;
  const local = async () => {
    try {
      const bytes = await readFile(path.join(UPLOAD_DIR, EINV_ARCHIVE, `${inv.id.replace(/[^a-z0-9]/gi, "")}.${tur}`));
      return new Response(new Uint8Array(bytes), { headers: { "content-type": tur === "pdf" ? "application/pdf" : "application/xml", "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    } catch { return null; }
  };
  // [2026-12-29] Sonka'daki son, imzalı kopya (xmlUrl = "arsiv"). Gönderim anındaki ara kopya EDM'de imzasız olabilir:
  // önce durum sorulur, başarılıysa son hâl saklanıp verilir; değilse entegratördeki o anki belge verilir.
  if (inv.xmlUrl === "arsiv") { const r = await local(); if (r) return r; }
  const p = await einvProvider({ provider: inv.einvProvider, testMode: inv.environment !== "LIVE" }).catch(() => null);
  if (p && inv.xmlUrl !== "arsiv" && inv.direction === "GIDEN") {
    const q = await p.status(inv.uuid, kind).catch(() => null);
    if (q?.state === "OK" && await archiveEinv(inv.id, true)) {
      const again = await db.invoice.findUnique({ where: { id }, select: { xmlUrl: true } });
      if (again?.xmlUrl === "arsiv") { const r = await local(); if (r) return r; }
    }
  }
  try {
    if (!p) throw new EInvoiceError("Entegratöre bağlanılamadı");
    const f = await p.download(inv.uuid, kind, tur, inv.direction === "GELEN" ? "IN" : "OUT");
    return new Response(new Uint8Array(f.bytes), { headers: { "content-type": f.contentType, "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store" } });
  } catch (e) {
    const r = inv.xmlUrl ? await local() : null; // entegratöre ulaşılamazsa ara kopya
    if (r) return r;
    return new Response(e instanceof EInvoiceError ? `İndirilemedi: ${e.message}` : "İndirilemedi", { status: 502, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
