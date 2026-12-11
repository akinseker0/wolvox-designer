-- servis (2026-12-11)
-- AlterTable
ALTER TABLE "WorkOrder" ADD COLUMN     "accessories" TEXT,
ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "deliveredById" TEXT,
ADD COLUMN     "deliveredTo" TEXT,
ADD COLUMN     "faultText" TEXT,
ADD COLUMN     "receivedAt" TIMESTAMP(3),
ADD COLUMN     "receivedById" TEXT,
ADD COLUMN     "receivedFrom" TEXT,
ADD COLUMN     "underWarranty" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "WorkOrderExternal" (
    "id" TEXT NOT NULL,
    "workOrderId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL,
    "sentDocNo" TEXT,
    "returnedAt" TIMESTAMP(3),
    "returnedDocNo" TEXT,
    "cost" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "charge" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "itemId" TEXT,
    "note" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkOrderExternal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WorkOrderExternal_workOrderId_idx" ON "WorkOrderExternal"("workOrderId");

-- CreateIndex
CREATE INDEX "WorkOrderExternal_supplierId_idx" ON "WorkOrderExternal"("supplierId");

-- CreateIndex
CREATE INDEX "WorkOrderExternal_returnedAt_idx" ON "WorkOrderExternal"("returnedAt");

-- CreateIndex
CREATE INDEX "WorkOrder_receivedAt_idx" ON "WorkOrder"("receivedAt");

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_receivedById_fkey" FOREIGN KEY ("receivedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_deliveredById_fkey" FOREIGN KEY ("deliveredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrderExternal" ADD CONSTRAINT "WorkOrderExternal_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "WorkOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrderExternal" ADD CONSTRAINT "WorkOrderExternal_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrderExternal" ADD CONSTRAINT "WorkOrderExternal_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
