-- musteri-grubu (2026-12-21)
-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "groupId" TEXT,
ADD COLUMN     "midGroupId" TEXT,
ADD COLUMN     "specialCode1" TEXT,
ADD COLUMN     "specialCode2" TEXT,
ADD COLUMN     "specialCode3" TEXT,
ADD COLUMN     "subGroupId" TEXT;

-- CreateTable
CREATE TABLE "CustomerGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "parentId" TEXT,
    "note" TEXT,
    "sortNo" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CustomerGroup_parentId_idx" ON "CustomerGroup"("parentId");

-- CreateIndex
CREATE INDEX "Customer_groupId_idx" ON "Customer"("groupId");

-- CreateIndex
CREATE INDEX "Customer_midGroupId_idx" ON "Customer"("midGroupId");

-- CreateIndex
CREATE INDEX "Customer_subGroupId_idx" ON "Customer"("subGroupId");

-- CreateIndex
CREATE INDEX "Customer_specialCode1_idx" ON "Customer"("specialCode1");

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "CustomerGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_midGroupId_fkey" FOREIGN KEY ("midGroupId") REFERENCES "CustomerGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_subGroupId_fkey" FOREIGN KEY ("subGroupId") REFERENCES "CustomerGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerGroup" ADD CONSTRAINT "CustomerGroup_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "CustomerGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
