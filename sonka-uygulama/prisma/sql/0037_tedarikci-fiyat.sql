-- tedarikci-fiyat (2026-12-17)
-- AlterTable
ALTER TABLE "PriceList" ADD COLUMN     "supplierId" TEXT;

-- CreateIndex
CREATE INDEX "PriceList_supplierId_idx" ON "PriceList"("supplierId");
