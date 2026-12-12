-- iade-faturasi (2026-12-11)
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "refInvoiceDate" TIMESTAMP(3),
ADD COLUMN     "refInvoiceId" TEXT,
ADD COLUMN     "refInvoiceNo" TEXT;
