-- iskonto-yuzde (2026-12-29)
-- AlterTable
ALTER TABLE `SaleLine` ADD COLUMN `discountPct` DECIMAL(6, 2) NULL;

-- AlterTable
ALTER TABLE `Quote` ADD COLUMN `generalDiscountPct` DECIMAL(6, 2) NULL;
