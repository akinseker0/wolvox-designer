-- kur-alis-bulten (2026-12-11)
-- AlterTable
ALTER TABLE "ExchangeRate" ADD COLUMN     "bulletinDate" TIMESTAMP(3),
ADD COLUMN     "buyRate" DECIMAL(12,4);
