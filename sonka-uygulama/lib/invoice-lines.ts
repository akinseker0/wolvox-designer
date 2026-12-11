// Fatura satır tablosu (Wolvox FATURAHR). "server-only" yok: prisma/demo-veri.ts (tsx) de kullanır.
// Geçiş süresince Invoice.lines JSON'u ekranların okuduğu kaynak olarak kalır; her kayıtta bu tablo JSON'dan yeniden yazılır.
import type { Prisma, PrismaClient } from "@prisma/client";
import { lineCalc, type QLine } from "./quoteCalc";

type Tx = Prisma.TransactionClient | PrismaClient;
type Line = QLine & { source?: string | null };

export async function writeInvoiceLines(tx: Tx, invoiceId: string, lines: Line[]) {
  await tx.invoiceLine.deleteMany({ where: { invoiceId } });
  if (!lines.length) return;
  await tx.invoiceLine.createMany({
    data: lines.map((l, i) => {
      const c = lineCalc(l, false);
      return {
        invoiceId, lineNo: i + 1, productId: l.productId || null, name: l.name, unit: l.unit || null,
        quantity: l.quantity, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct || 0,
        net: c.net, vat: c.vat, gross: c.gross, source: l.source ?? null,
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
