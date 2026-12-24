-- kredi-erken-kapatma (2026-12-24)
-- AlterTable
ALTER TABLE `BankLoanInstallment` ADD COLUMN `cancelledAt` DATETIME(3) NULL,
    ADD COLUMN `earlyClose` BOOLEAN NOT NULL DEFAULT false;
