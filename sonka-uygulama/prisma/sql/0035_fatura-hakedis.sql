-- fatura-hakedis (2026-12-17)
-- AlterTable
ALTER TABLE "Earning" ADD COLUMN     "invoiceId" TEXT;

-- CreateIndex
CREATE INDEX "Earning_invoiceId_idx" ON "Earning"("invoiceId");
