-- alis-faturasi (2026-12-11)
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "docType" TEXT,
ADD COLUMN     "supplierInvoiceNo" TEXT;

-- CreateIndex
CREATE INDEX "Invoice_docType_idx" ON "Invoice"("docType");
