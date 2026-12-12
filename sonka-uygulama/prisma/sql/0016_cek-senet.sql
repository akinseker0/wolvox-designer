-- cek-senet (2026-12-12)
-- CreateTable
CREATE TABLE "Cheque" (
    "id" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "endorseeId" TEXT,
    "bordroId" TEXT,
    "serialNo" TEXT NOT NULL,
    "portfolioNo" TEXT NOT NULL,
    "issueDate" TIMESTAMP(3) NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "paidAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "closedAt" TIMESTAMP(3),
    "drawerBank" TEXT,
    "drawerBranch" TEXT,
    "drawerAccount" TEXT,
    "placeOfIssue" TEXT,
    "debtorName" TEXT,
    "guarantor" TEXT,
    "bankAccountId" TEXT,
    "chequeBookId" TEXT,
    "protested" BOOLEAN NOT NULL DEFAULT false,
    "protestCost" DECIMAL(14,2),
    "note" TEXT,
    "specialCode" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cheque_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChequeMovement" (
    "id" TEXT NOT NULL,
    "chequeId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "kind" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "customerId" TEXT,
    "bankAccountId" TEXT,
    "cashboxId" TEXT,
    "amount" DECIMAL(14,2),
    "bordroId" TEXT,
    "cashMovementId" TEXT,
    "note" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChequeMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChequeBordro" (
    "id" TEXT NOT NULL,
    "bordroNo" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "kind" TEXT NOT NULL,
    "customerId" TEXT,
    "note" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChequeBordro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChequeBook" (
    "id" TEXT NOT NULL,
    "bankAccountId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "prefix" TEXT NOT NULL DEFAULT '',
    "digits" INTEGER NOT NULL DEFAULT 7,
    "startNo" INTEGER NOT NULL,
    "endNo" INTEGER NOT NULL,
    "nextNo" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChequeBook_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Cheque_portfolioNo_key" ON "Cheque"("portfolioNo");

-- CreateIndex
CREATE INDEX "Cheque_customerId_idx" ON "Cheque"("customerId");

-- CreateIndex
CREATE INDEX "Cheque_status_dueDate_idx" ON "Cheque"("status", "dueDate");

-- CreateIndex
CREATE INDEX "Cheque_serialNo_idx" ON "Cheque"("serialNo");

-- CreateIndex
CREATE INDEX "ChequeMovement_chequeId_date_idx" ON "ChequeMovement"("chequeId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "ChequeBordro_bordroNo_key" ON "ChequeBordro"("bordroNo");

-- CreateIndex
CREATE INDEX "ChequeBordro_date_idx" ON "ChequeBordro"("date");

-- AddForeignKey
ALTER TABLE "Cheque" ADD CONSTRAINT "Cheque_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cheque" ADD CONSTRAINT "Cheque_endorseeId_fkey" FOREIGN KEY ("endorseeId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cheque" ADD CONSTRAINT "Cheque_bordroId_fkey" FOREIGN KEY ("bordroId") REFERENCES "ChequeBordro"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cheque" ADD CONSTRAINT "Cheque_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cheque" ADD CONSTRAINT "Cheque_chequeBookId_fkey" FOREIGN KEY ("chequeBookId") REFERENCES "ChequeBook"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeMovement" ADD CONSTRAINT "ChequeMovement_chequeId_fkey" FOREIGN KEY ("chequeId") REFERENCES "Cheque"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeMovement" ADD CONSTRAINT "ChequeMovement_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeMovement" ADD CONSTRAINT "ChequeMovement_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeMovement" ADD CONSTRAINT "ChequeMovement_cashboxId_fkey" FOREIGN KEY ("cashboxId") REFERENCES "Cashbox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeMovement" ADD CONSTRAINT "ChequeMovement_bordroId_fkey" FOREIGN KEY ("bordroId") REFERENCES "ChequeBordro"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeBordro" ADD CONSTRAINT "ChequeBordro_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChequeBook" ADD CONSTRAINT "ChequeBook_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
