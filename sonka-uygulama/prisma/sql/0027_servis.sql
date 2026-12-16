-- servis (2026-12-15)
-- CreateEnum
CREATE TYPE "WoPriority" AS ENUM ('ACIL', 'YUKSEK', 'NORMAL', 'DUSUK');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PhotoType" ADD VALUE 'BEFORE';
ALTER TYPE "PhotoType" ADD VALUE 'AFTER';

-- AlterTable
ALTER TABLE "CustomerDevice" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "brand" TEXT,
ADD COLUMN     "capacity" TEXT,
ADD COLUMN     "commissionedAt" TIMESTAMP(3),
ADD COLUMN     "installedAt" TIMESTAMP(3),
ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'CIHAZ',
ADD COLUMN     "maintenanceMonths" INTEGER,
ADD COLUMN     "model" TEXT,
ADD COLUMN     "note" TEXT,
ADD COLUMN     "specs" TEXT,
ADD COLUMN     "warrantyEnd" TIMESTAMP(3),
ADD COLUMN     "warrantyStart" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'DIGER';

-- AlterTable
ALTER TABLE "WorkOrder" ADD COLUMN     "appointmentAt" TIMESTAMP(3),
ADD COLUMN     "appointmentEnd" TIMESTAMP(3),
ADD COLUMN     "diagnosis" TEXT,
ADD COLUMN     "maintenanceContractId" TEXT,
ADD COLUMN     "priority" "WoPriority" NOT NULL DEFAULT 'NORMAL',
ADD COLUMN     "requestType" TEXT NOT NULL DEFAULT 'TALEP',
ADD COLUMN     "signatureUrl" TEXT,
ADD COLUMN     "signedAt" TIMESTAMP(3),
ADD COLUMN     "signedName" TEXT,
ADD COLUMN     "startedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WorkOrderItem" ADD COLUMN     "costType" TEXT,
ADD COLUMN     "listPrice" DECIMAL(14,2),
ADD COLUMN     "warranty" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "MaintenanceReminder" ADD COLUMN     "contractId" TEXT,
ADD COLUMN     "deviceId" TEXT;

-- CreateTable
CREATE TABLE "DeviceComponent" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "periodMonths" INTEGER,
    "lastChangedAt" TIMESTAMP(3),
    "nextDueAt" TIMESTAMP(3),
    "lastWorkOrderId" TEXT,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceComponent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceContract" (
    "id" TEXT NOT NULL,
    "contractNo" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "addressId" TEXT,
    "title" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "periodMonths" INTEGER NOT NULL,
    "nextDueAt" TIMESTAMP(3),
    "amount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "serviceId" TEXT,
    "responsibleId" TEXT,
    "technicianId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AKTIF',
    "note" TEXT,
    "cancelReason" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaintenanceContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceContractDevice" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,

    CONSTRAINT "MaintenanceContractDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DeviceComponent_deviceId_idx" ON "DeviceComponent"("deviceId");

-- CreateIndex
CREATE INDEX "DeviceComponent_nextDueAt_idx" ON "DeviceComponent"("nextDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "MaintenanceContract_contractNo_key" ON "MaintenanceContract"("contractNo");

-- CreateIndex
CREATE INDEX "MaintenanceContract_customerId_idx" ON "MaintenanceContract"("customerId");

-- CreateIndex
CREATE INDEX "MaintenanceContract_nextDueAt_idx" ON "MaintenanceContract"("nextDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "MaintenanceContractDevice_contractId_deviceId_key" ON "MaintenanceContractDevice"("contractId", "deviceId");

-- CreateIndex
CREATE INDEX "CustomerDevice_warrantyEnd_idx" ON "CustomerDevice"("warrantyEnd");

-- CreateIndex
CREATE INDEX "WorkOrder_priority_idx" ON "WorkOrder"("priority");

-- CreateIndex
CREATE INDEX "WorkOrder_appointmentAt_idx" ON "WorkOrder"("appointmentAt");

-- AddForeignKey
ALTER TABLE "DeviceComponent" ADD CONSTRAINT "DeviceComponent_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "CustomerDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_maintenanceContractId_fkey" FOREIGN KEY ("maintenanceContractId") REFERENCES "MaintenanceContract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceReminder" ADD CONSTRAINT "MaintenanceReminder_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "CustomerDevice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceReminder" ADD CONSTRAINT "MaintenanceReminder_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "MaintenanceContract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceContract" ADD CONSTRAINT "MaintenanceContract_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceContractDevice" ADD CONSTRAINT "MaintenanceContractDevice_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "MaintenanceContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceContractDevice" ADD CONSTRAINT "MaintenanceContractDevice_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "CustomerDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
