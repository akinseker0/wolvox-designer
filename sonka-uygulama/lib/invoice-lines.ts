// Fatura satır tablosu (Wolvox FATURAHR). "server-only" yok: prisma/demo-veri.ts (tsx) de kullanır.
// Geçiş süresince Invoice.lines JSON'u ekranların okuduğu kaynak olarak kalır; her kayıtta bu tablo JSON'dan yeniden yazılır.
import type { Prisma, PrismaClient } from "@prisma/client";
import { invCalc, type InvLine } from "./invoiceCalc";

type Tx = Prisma.TransactionClient | PrismaClient;
type Line = InvLine & { unit?: string | null };
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Satır tablosunu JSON'dan yeniden yazar. Genel iskonto satırlara dağıtılır, tevkifat hesaplanır;
 *  dövizli faturada tutarlar fatura kuruyla TL'ye çevrilir (raporlar, cari, stok maliyeti TL okur). */
export async function writeInvoiceLines(tx: Tx, invoiceId: string, lines: Line[]) {
  await tx.invoiceLine.deleteMany({ where: { invoiceId } });
  if (!lines.length) return;
  const h = await tx.invoice.findUnique({ where: { id: invoiceId }, select: { currency: true, fxRate: true, discountPct: true, discountAmount: true } });
  const rate = h && h.currency !== "TRY" ? Number(h.fxRate ?? 0) || 1 : 1;
  const c = invCalc(lines, { discountPct: h?.discountPct == null ? null : Number(h.discountPct), discountAmount: h?.discountAmount == null ? null : Number(h.discountAmount) });
  await tx.invoiceLine.createMany({
    data: lines.map((l, i) => {
      const x = c.rows[i];
      return {
        invoiceId, lineNo: i + 1, productId: l.productId || null, name: l.name, unit: l.unit || null,
        quantity: l.quantity, unitPrice: Math.round(l.unitPrice * rate * 10000) / 10000, vatRate: l.vatRate, discountPct: l.discountPct || 0,
        net: r2(x.net * rate), vat: r2(x.vat * rate), gross: r2(x.gross * rate), source: l.source ?? null,
        exemptionCode: l.exemptionCode || null, withholdingCode: l.withholdingCode || null,
        withholdingRate: l.withholdingCode && l.withholdingRate ? l.withholdingRate : null, withholdingAmount: r2(x.withholding * rate),
        discountShare: r2(x.share * rate), costCenterId: l.costCenterId || null, projectId: l.projectId || null,
      };
    }),
  });
}

/** Satır tablosu boş olan faturaları JSON'dan doldurur (demo ve eski kayıtlar; canlıda SQL adımı 0011 aynısını yapar). */
export async function backfillInvoiceLines(db: PrismaClient) {
  const list = await db.invoice.findMany({ where: { items: { none: {} } }, select: { id: true, lines: true } });
  for (const f of list) if (Array.isArray(f.lines) && f.lines.length) await writeInvoiceLines(db, f.id, f.lines as unknown as Line[]);
  return list.length;
}
