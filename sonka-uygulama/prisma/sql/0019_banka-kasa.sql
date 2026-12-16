-- banka-kasa (2026-12-15)
-- AlterTable
ALTER TABLE "Cashbox" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isOfficial" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "note" TEXT;

-- AlterTable
ALTER TABLE "BankAccount" ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "closedAt" TIMESTAMP(3),
ADD COLUMN     "creditLimit" DECIMAL(14,2),
ADD COLUMN     "interestRate" DECIMAL(7,4),
ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'VADESIZ',
ADD COLUMN     "openedAt" TIMESTAMP(3),
ADD COLUMN     "parentId" TEXT;

-- AlterTable
ALTER TABLE "PosDevice" ADD COLUMN     "commissionRate" DECIMAL(5,2),
ADD COLUMN     "valorDays" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "CashMovement" ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "category" TEXT,
ADD COLUMN     "costCenterId" TEXT,
ADD COLUMN     "currency" TEXT,
ADD COLUMN     "customerId" TEXT,
ADD COLUMN     "docNo" TEXT,
ADD COLUMN     "fxAmount" DECIMAL(14,2),
ADD COLUMN     "fxRate" DECIMAL(14,6),
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "staffUserId" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "installments" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "LedgerItem" ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "costCenterId" TEXT,
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "staffUserId" TEXT;

-- AlterTable
ALTER TABLE "RentalPayment" ADD COLUMN     "installments" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "BankLoan" (
    "id" TEXT NOT NULL,
    "bankAccountId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "loanNo" TEXT,
    "principal" DECIMAL(14,2) NOT NULL,
    "interest" DECIMAL(14,2) NOT NULL,
    "tax" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "fee" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "annualRate" DECIMAL(7,4),
    "startDate" TIMESTAMP(3) NOT NULL,
    "installmentCount" INTEGER NOT NULL,
    "note" TEXT,
    "cashMovementId" TEXT,
    "closedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BankLoan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BankLoanInstallment" (
    "id" TEXT NOT NULL,
    "loanId" TEXT NOT NULL,
    "no" INTEGER NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "principal" DECIMAL(14,2) NOT NULL,
    "interest" DECIMAL(14,2) NOT NULL,
    "tax" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(14,2) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "paidAmount" DECIMAL(14,2),
    "cashMovementId" TEXT,

    CONSTRAINT "BankLoanInstallment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CostCenter" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CostCenter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PosRate" (
    "id" TEXT NOT NULL,
    "posDeviceId" TEXT NOT NULL,
    "installments" INTEGER NOT NULL,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "valorDays" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PosRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BankLoanInstallment_loanId_no_idx" ON "BankLoanInstallment"("loanId", "no");

-- CreateIndex
CREATE UNIQUE INDEX "CostCenter_name_key" ON "CostCenter"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PosRate_posDeviceId_installments_key" ON "PosRate"("posDeviceId", "installments");

-- CreateIndex
CREATE INDEX "CashMovement_bankAccountId_createdAt_idx" ON "CashMovement"("bankAccountId", "createdAt");

-- CreateIndex
CREATE INDEX "CashMovement_cashboxId_createdAt_idx" ON "CashMovement"("cashboxId", "createdAt");

-- AddForeignKey
ALTER TABLE "BankAccount" ADD CONSTRAINT "BankAccount_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BankLoan" ADD CONSTRAINT "BankLoan_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BankLoanInstallment" ADD CONSTRAINT "BankLoanInstallment_loanId_fkey" FOREIGN KEY ("loanId") REFERENCES "BankLoan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PosRate" ADD CONSTRAINT "PosRate_posDeviceId_fkey" FOREIGN KEY ("posDeviceId") REFERENCES "PosDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CashMovement" ADD CONSTRAINT "CashMovement_costCenterId_fkey" FOREIGN KEY ("costCenterId") REFERENCES "CostCenter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LedgerItem" ADD CONSTRAINT "LedgerItem_costCenterId_fkey" FOREIGN KEY ("costCenterId") REFERENCES "CostCenter"("id") ON DELETE SET NULL ON UPDATE CASCADE;
