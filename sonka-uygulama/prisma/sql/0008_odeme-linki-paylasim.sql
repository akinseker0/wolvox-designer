-- odeme-linki-paylasim (2026-12-11)
-- AlterTable
ALTER TABLE "PaymentLink" ADD COLUMN     "sharedAt" TIMESTAMP(3),
ADD COLUMN     "sharedVia" TEXT;
