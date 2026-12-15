-- kredi-karti (2026-12-15)
-- AlterTable
ALTER TABLE "BankAccount" ADD COLUMN     "cardHolderUserId" TEXT,
ADD COLUMN     "dueDay" INTEGER,
ADD COLUMN     "last4" TEXT,
ADD COLUMN     "statementDay" INTEGER;

-- CreateTable
CREATE TABLE "CardTransaction" (
    "id" TEXT NOT NULL,
    "bankAccountId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "kind" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "groupNo" TEXT,
    "installmentNo" INTEGER NOT NULL DEFAULT 1,
    "installmentCount" INTEGER NOT NULL DEFAULT 1,
    "statementMonth" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "merchant" TEXT,
    "category" TEXT,
    "costCenterId" TEXT,
    "projectId" TEXT,
    "invoiceId" TEXT,
    "ledgerItemId" TEXT,
    "cashMovementId" TEXT,
    "importKey" TEXT,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CardTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CardTransaction_bankAccountId_statementMonth_idx" ON "CardTransaction"("bankAccountId", "statementMonth");

-- CreateIndex
CREATE INDEX "CardTransaction_groupNo_idx" ON "CardTransaction"("groupNo");

-- AddForeignKey
ALTER TABLE "CardTransaction" ADD CONSTRAINT "CardTransaction_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
