-- cari-hesap (2026-12-11)
-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "isCustomer" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isSupplier" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "AccountMovement" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "dueDate" TIMESTAMP(3),
    "debit" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "credit" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "fxRate" DECIMAL(14,4),
    "fxDebit" DECIMAL(14,2),
    "fxCredit" DECIMAL(14,2),
    "kind" TEXT NOT NULL,
    "auto" BOOLEAN NOT NULL DEFAULT false,
    "refType" TEXT,
    "refId" TEXT,
    "sourceId" TEXT,
    "docNo" TEXT,
    "note" TEXT,
    "cashMovementId" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccountMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AccountMovement_customerId_date_idx" ON "AccountMovement"("customerId", "date");

-- CreateIndex
CREATE INDEX "AccountMovement_refType_refId_idx" ON "AccountMovement"("refType", "refId");

-- AddForeignKey
ALTER TABLE "AccountMovement" ADD CONSTRAINT "AccountMovement_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
