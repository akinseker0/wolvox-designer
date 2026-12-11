-- partner-odunc (2026-12-11)
-- AlterTable
ALTER TABLE "PartnerLoan" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "warehouseId" TEXT,
ADD COLUMN     "workOrderItemId" TEXT;
