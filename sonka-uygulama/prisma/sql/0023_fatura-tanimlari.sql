-- fatura-tanimlari (2026-12-15)
-- AlterEnum
ALTER TYPE "InvoiceType" ADD VALUE 'IHRACAT';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "vatExemptionCode" TEXT,
ADD COLUMN     "withholdingCode" TEXT;

-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "costCenterId" TEXT,
ADD COLUMN     "counterId" TEXT,
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'TRY',
ADD COLUMN     "discountAmount" DECIMAL(14,2),
ADD COLUMN     "discountPct" DECIMAL(6,2),
ADD COLUMN     "expenseCategory" TEXT,
ADD COLUMN     "exportInfo" JSONB,
ADD COLUMN     "fxRate" DECIMAL(14,6),
ADD COLUMN     "kurFarkiOfId" TEXT,
ADD COLUMN     "objectionAt" TIMESTAMP(3),
ADD COLUMN     "objectionNote" TEXT,
ADD COLUMN     "objectionStatus" TEXT,
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "xmlUrl" TEXT;

-- AlterTable
ALTER TABLE "InvoiceLine" ADD COLUMN     "costCenterId" TEXT,
ADD COLUMN     "discountShare" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "exemptionCode" TEXT,
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "withholdingAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "withholdingCode" TEXT,
ADD COLUMN     "withholdingRate" DECIMAL(6,4);

-- CreateTable
CREATE TABLE "TaxCode" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rate" DECIMAL(8,4),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaxCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TaxCode_kind_code_key" ON "TaxCode"("kind", "code");
