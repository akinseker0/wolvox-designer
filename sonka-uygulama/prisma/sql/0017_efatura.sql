-- efatura (2026-12-12)
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "einvGibStatus" TEXT,
ADD COLUMN     "einvProvider" TEXT,
ADD COLUMN     "einvSentAt" TIMESTAMP(3),
ADD COLUMN     "einvStatus" TEXT,
ADD COLUMN     "receiverAlias" TEXT,
ADD COLUMN     "respondedAt" TIMESTAMP(3),
ADD COLUMN     "responseNote" TEXT,
ADD COLUMN     "scenario" TEXT;

-- AlterTable
ALTER TABLE "GibTaxpayer" ADD COLUMN     "isTaxpayer" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "Invoice_einvStatus_idx" ON "Invoice"("einvStatus");
