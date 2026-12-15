-- tahsilat-iade (2026-12-15)
-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "accountMovementId" TEXT,
ADD COLUMN     "customerId" TEXT,
ADD COLUMN     "invoiceId" TEXT,
ADD COLUMN     "refundOfId" TEXT;
