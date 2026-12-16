-- musteri-yarimlar (2026-12-16)
-- AlterTable
ALTER TABLE "WorkOrderItem" ADD COLUMN     "serials" TEXT;

-- AlterTable
ALTER TABLE "SalesOrderLine" ADD COLUMN     "returnedQty" DECIMAL(14,3) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "installmentCount" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "installmentMonths" INTEGER NOT NULL DEFAULT 1;
