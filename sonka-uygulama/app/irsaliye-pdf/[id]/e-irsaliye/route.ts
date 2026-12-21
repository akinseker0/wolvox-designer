// e-İrsaliye belgeleri: ?tur=pdf (entegratördeki resmi PDF, varsayılan), ?tur=xml (entegratördeki resmi UBL) ya da
// ?tur=ubl (Sonka'nın ürettiği UBL; göndermeden önce kontrol için, imzasız). Hepsi indirme olarak verilir, sayfada açılmaz.
import { readFile } from "node:fs/promises";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { despatchProvider, despatchOutFor, despatchArchivePath, archiveDespatch } from "@/lib/einvoice/despatchManager";
import { companyPartyLoose } from "@/lib/einvoice/manager";
import { buildDespatchUbl, GIB_DESPATCH_PK } from "@/lib/einvoice/despatch";
import { EInvoiceError } from "@/lib/einvoice/types";

export const runtime = "nodejs";

const file = (bytes: Uint8Array<ArrayBuffer>, type: string, name: string) =>
  new Response(bytes, { headers: { "content-type": type, "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
const err = (msg: string, status: number) => new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("waybills.edespatch");
  const { id } = await params;
  const t = new URL(req.url).searchParams.get("tur");
  const tur = t === "xml" || t === "ubl" ? t : "pdf";
  const w = await db.waybill.findUnique({ where: { id }, include: { lines: { orderBy: { sort: "asc" } } } });
  if (!w) return err("İrsaliye bulunamadı", 404);
  const base = (w.einvNo ?? w.docNo).replace(/[^A-Za-z0-9_-]/g, "");

  if (tur === "ubl") {
    if (!w.customerId || (w.type !== "SATIS" && w.type !== "ALIS_IADE")) return err("Bu irsaliye e-İrsaliye olarak gönderilmez", 409);
    try {
      // Firma bilgisi eksikse "-" ile doldurulur (kontrol amaçlı); gönderimde eksik bilgi ayrıca durdurur.
      const { party } = await companyPartyLoose();
      const out = await despatchOutFor(w, { id: w.einvNo, uuid: w.einvUuid ?? "00000000-0000-0000-0000-000000000000", alias: w.einvAlias ?? GIB_DESPATCH_PK, supplier: party, issueDate: w.einvSentAt ?? new Date(), noXslt: true });
      // [DENETİM 2026-12-21] noXslt: bu adres yalnız irsaliye yetkisi ister; gömülü XSLT kodu XSLT yetkisi ve bilgisayar ister
      return file(new TextEncoder().encode(buildDespatchUbl(out)), "application/xml; charset=utf-8", `${base}-ubl.xml`);
    } catch (e) {
      return err(e instanceof EInvoiceError ? e.message : "UBL hazırlanamadı", 422);
    }
  }

  if (!w.einvUuid || !w.einvProvider || w.einvProvider === "SIMULASYON") return err("Bu irsaliye entegratöre gönderilmedi", 404);
  if (w.einvStatus !== "GONDERILDI") return err("e-İrsaliye henüz entegratöre ulaşmadı", 409);
  const type = tur === "pdf" ? "application/pdf" : "application/xml";
  const local = w.einvArchived ? await despatchArchivePath(w.id, tur) : null;
  if (local) {
    try { return file(new Uint8Array(await readFile(local)), type, `${base}.${tur}`); } catch { /* entegratörden */ }
  }
  try {
    const p = await despatchProvider({ provider: w.einvProvider as "BIRFATURA" | "EDM", testMode: w.einvEnv !== "LIVE" });
    const f = await p.downloadDespatch(w.einvUuid, tur);
    if (tur === "pdf" && f.bytes.subarray(0, 4).toString() !== "%PDF") return err("Entegratör PDF vermedi", 502);
    if (!w.einvArchived) await archiveDespatch(w.id);
    return file(new Uint8Array(f.bytes), type, `${base}.${tur}`);
  } catch (e) {
    return err(e instanceof EInvoiceError ? `İndirilemedi: ${e.message}` : "İndirilemedi", 502);
  }
}
