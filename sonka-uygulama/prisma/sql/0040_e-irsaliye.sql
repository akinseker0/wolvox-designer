-- e-irsaliye (2026-12-21)
-- AlterTable
ALTER TABLE "GibTaxpayer" ADD COLUMN     "despatchAlias" TEXT,
ADD COLUMN     "isDespatchUser" BOOLEAN;

-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "driverTckn" TEXT;

-- AlterTable
ALTER TABLE "Waybill" ADD COLUMN     "carrierName" TEXT,
ADD COLUMN     "carrierTaxNo" TEXT,
ADD COLUMN     "driverTckn" TEXT,
ADD COLUMN     "einvAlias" TEXT,
ADD COLUMN     "einvArchived" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "einvEnv" TEXT,
ADD COLUMN     "einvGibStatus" TEXT,
ADD COLUMN     "einvProvider" TEXT;
