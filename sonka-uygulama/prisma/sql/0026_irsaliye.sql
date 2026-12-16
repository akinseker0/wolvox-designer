-- irsaliye (2026-12-15)
-- AlterTable
ALTER TABLE "SalesOrderLine" ADD COLUMN     "invoiceShippedQty" DECIMAL(14,3) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "plate" TEXT NOT NULL,
    "trailerPlate" TEXT,
    "name" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Waybill" (
    "id" TEXT NOT NULL,
    "docNo" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SEVK',
    "customerId" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "shipDate" TIMESTAMP(3),
    "warehouseId" TEXT NOT NULL,
    "toWarehouseId" TEXT,
    "shipAddress" TEXT,
    "deliveryMethod" TEXT,
    "vehicleId" TEXT,
    "plate" TEXT,
    "trailerPlate" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "cargoCompany" TEXT,
    "cargoTrackNo" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "receivedBy" TEXT,
    "receivedNote" TEXT,
    "salesOrderId" TEXT,
    "projectId" TEXT,
    "supplierDocNo" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "fxRate" DECIMAL(14,6),
    "note" TEXT,
    "einvStatus" TEXT,
    "einvUuid" TEXT,
    "einvNo" TEXT,
    "einvSentAt" TIMESTAMP(3),
    "einvError" TEXT,
    "cancelReason" TEXT,
    "cancelledAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Waybill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaybillLine" (
    "id" TEXT NOT NULL,
    "waybillId" TEXT NOT NULL,
    "sort" INTEGER NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "quantity" DECIMAL(14,3) NOT NULL,
    "unit" TEXT,
    "unitPrice" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "vatRate" INTEGER NOT NULL DEFAULT 20,
    "discountPct" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "salesOrderLineId" TEXT,
    "projectItemId" TEXT,
    "serials" TEXT,
    "invoicedQty" DECIMAL(14,3) NOT NULL DEFAULT 0,

    CONSTRAINT "WaybillLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaybillPhoto" (
    "id" TEXT NOT NULL,
    "waybillId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "note" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WaybillPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_plate_key" ON "Vehicle"("plate");

-- CreateIndex
CREATE UNIQUE INDEX "Waybill_docNo_key" ON "Waybill"("docNo");

-- CreateIndex
CREATE INDEX "Waybill_customerId_idx" ON "Waybill"("customerId");

-- CreateIndex
CREATE INDEX "Waybill_type_status_idx" ON "Waybill"("type", "status");

-- CreateIndex
CREATE INDEX "Waybill_salesOrderId_idx" ON "Waybill"("salesOrderId");

-- CreateIndex
CREATE INDEX "Waybill_projectId_idx" ON "Waybill"("projectId");

-- CreateIndex
CREATE INDEX "WaybillLine_waybillId_idx" ON "WaybillLine"("waybillId");

-- CreateIndex
CREATE INDEX "WaybillLine_salesOrderLineId_idx" ON "WaybillLine"("salesOrderLineId");

-- CreateIndex
CREATE INDEX "WaybillPhoto_waybillId_idx" ON "WaybillPhoto"("waybillId");

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_toWarehouseId_fkey" FOREIGN KEY ("toWarehouseId") REFERENCES "Warehouse"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_salesOrderId_fkey" FOREIGN KEY ("salesOrderId") REFERENCES "SalesOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Waybill" ADD CONSTRAINT "Waybill_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaybillLine" ADD CONSTRAINT "WaybillLine_waybillId_fkey" FOREIGN KEY ("waybillId") REFERENCES "Waybill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaybillPhoto" ADD CONSTRAINT "WaybillPhoto_waybillId_fkey" FOREIGN KEY ("waybillId") REFERENCES "Waybill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Mevcut siparişlerde doğrudan faturalanan miktar sevk edilmiş sayılır
UPDATE "SalesOrderLine" SET "invoiceShippedQty" = "invoicedQty" WHERE "invoiceShippedQty" = 0 AND "invoicedQty" > 0;
