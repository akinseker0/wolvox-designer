-- cihaz-fatura (2026-12-24)
-- AlterTable
ALTER TABLE `CustomerDevice` ADD COLUMN `editedAt` DATETIME(3) NULL,
    ADD COLUMN `invoiceId` MEDIUMTEXT NULL;
