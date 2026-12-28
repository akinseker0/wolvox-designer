-- fatura-kapama (2026-12-28)
-- AlterTable
ALTER TABLE `AccountMovement` ADD COLUMN `invoiceId` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `AccountMovement_invoiceId_idx` ON `AccountMovement`(`invoiceId`);
