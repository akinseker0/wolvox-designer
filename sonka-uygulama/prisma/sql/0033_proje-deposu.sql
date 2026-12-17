-- proje-deposu (2026-12-17)
-- AlterEnum
ALTER TYPE "WarehouseType" ADD VALUE 'PROJE';

-- AlterTable
ALTER TABLE "Warehouse" ADD COLUMN     "projectId" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "targetMargin" DECIMAL(6,2);

-- CreateIndex
CREATE UNIQUE INDEX "Warehouse_projectId_key" ON "Warehouse"("projectId");

-- AddForeignKey
ALTER TABLE "Warehouse" ADD CONSTRAINT "Warehouse_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
