-- cek-teminat (2026-12-15)
-- AlterTable
ALTER TABLE "Cheque" ADD COLUMN     "isCollateral" BOOLEAN NOT NULL DEFAULT false;
