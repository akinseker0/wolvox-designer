-- satis-faturasi (2026-12-11)
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "docNo" TEXT,
ADD COLUMN     "dueDate" TIMESTAMP(3),
ADD COLUMN     "note" TEXT;

-- CreateTable
CREATE TABLE "InvoiceLine" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "lineNo" INTEGER NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "unit" TEXT,
    "quantity" DECIMAL(14,3) NOT NULL,
    "unitPrice" DECIMAL(14,4) NOT NULL,
    "vatRate" INTEGER NOT NULL,
    "discountPct" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "net" DECIMAL(14,2) NOT NULL,
    "vat" DECIMAL(14,2) NOT NULL,
    "gross" DECIMAL(14,2) NOT NULL,
    "source" TEXT,

    CONSTRAINT "InvoiceLine_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InvoiceLine_invoiceId_idx" ON "InvoiceLine"("invoiceId");

-- CreateIndex
CREATE INDEX "InvoiceLine_productId_idx" ON "InvoiceLine"("productId");

-- CreateIndex
CREATE INDEX "Invoice_docNo_idx" ON "Invoice"("docNo");

-- AddForeignKey
ALTER TABLE "InvoiceLine" ADD CONSTRAINT "InvoiceLine_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Veri: mevcut faturaların lines JSON'undan satır tablosu (yalnız satırı olmayan faturalar; iki kez çalışsa da çoğaltmaz).
-- Tutar hesabı lib/quoteCalc.ts lineCalc (KDV hariç) ile aynı: net = round(miktar × fiyat × (1 − ind%/100), 2), KDV = round(net × oran / 100, 2).
INSERT INTO "InvoiceLine" ("id", "invoiceId", "lineNo", "productId", "name", "unit", "quantity", "unitPrice", "vatRate", "discountPct", "net", "vat", "gross", "source")
SELECT gen_random_uuid()::text, i."id", e.ord::int, NULLIF(e.l->>'productId', ''), COALESCE(e.l->>'name', ''), NULLIF(e.l->>'unit', ''),
       x.q, x.p, x.v, x.d, y.net, round(y.net * x.v / 100, 2), y.net + round(y.net * x.v / 100, 2), NULLIF(e.l->>'source', '')
FROM "Invoice" i
CROSS JOIN LATERAL jsonb_array_elements(i."lines") WITH ORDINALITY AS e(l, ord)
CROSS JOIN LATERAL (SELECT COALESCE(NULLIF(e.l->>'quantity', '')::numeric, 0) AS q, COALESCE(NULLIF(e.l->>'unitPrice', '')::numeric, 0) AS p,
                           COALESCE(NULLIF(e.l->>'vatRate', '')::numeric, 0)::int AS v, COALESCE(NULLIF(e.l->>'discountPct', '')::numeric, 0) AS d) x
CROSS JOIN LATERAL (SELECT round(x.q * x.p * (1 - x.d / 100), 2) AS net) y
WHERE jsonb_typeof(i."lines") = 'array'
  AND NOT EXISTS (SELECT 1 FROM "InvoiceLine" il WHERE il."invoiceId" = i."id");
