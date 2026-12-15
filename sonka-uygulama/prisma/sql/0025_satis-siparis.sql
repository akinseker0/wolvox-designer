-- satis-siparis (2026-12-15)
-- DropIndex
DROP INDEX "Quote_quoteNo_key";

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "priceListId" TEXT;

-- AlterTable
ALTER TABLE "AccountMovement" ADD COLUMN     "salesOrderId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "saleDiscountPct" DECIMAL(6,2);

-- AlterTable
ALTER TABLE "Quote" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'TRY',
ADD COLUMN     "deliveryTerms" TEXT,
ADD COLUMN     "fxRate" DECIMAL(14,6),
ADD COLUMN     "paymentTerms" TEXT,
ADD COLUMN     "rejectReason" TEXT,
ADD COLUMN     "revisionNo" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "rootQuoteId" TEXT,
ADD COLUMN     "showImages" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "supersededAt" TIMESTAMP(3),
ADD COLUMN     "warrantyTerms" TEXT;

-- AlterTable
ALTER TABLE "Production" ADD COLUMN     "salesOrderLineId" TEXT;

-- CreateTable
CREATE TABLE "QuoteTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subject" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "pricesIncludeVat" BOOLEAN NOT NULL DEFAULT true,
    "lines" JSONB NOT NULL,
    "notes" TEXT,
    "paymentTerms" TEXT,
    "deliveryTerms" TEXT,
    "warrantyTerms" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuoteTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceList" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "pricesIncludeVat" BOOLEAN NOT NULL DEFAULT false,
    "customerId" TEXT,
    "partnerId" TEXT,
    "isGeneral" BOOLEAN NOT NULL DEFAULT false,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PriceList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceListLine" (
    "id" TEXT NOT NULL,
    "priceListId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "price" DECIMAL(14,4) NOT NULL,
    "discountPct" DECIMAL(6,2) NOT NULL DEFAULT 0,

    CONSTRAINT "PriceListLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalesOrder" (
    "id" TEXT NOT NULL,
    "docNo" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "deliveryDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ACIK',
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "fxRate" DECIMAL(14,6),
    "pricesIncludeVat" BOOLEAN NOT NULL DEFAULT true,
    "generalDiscount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "shipAddress" TEXT,
    "quoteId" TEXT,
    "projectId" TEXT,
    "warehouseId" TEXT,
    "paymentTerms" TEXT,
    "deliveryTerms" TEXT,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledAt" TIMESTAMP(3),
    "cancelReason" TEXT,

    CONSTRAINT "SalesOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalesOrderLine" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "sort" INTEGER NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "quantity" DECIMAL(14,3) NOT NULL,
    "unit" TEXT,
    "unitPrice" DECIMAL(14,4) NOT NULL,
    "vatRate" INTEGER NOT NULL,
    "discountPct" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "deliveredQty" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "invoicedQty" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "cancelledQty" DECIMAL(14,3) NOT NULL DEFAULT 0,

    CONSTRAINT "SalesOrderLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocSendLog" (
    "id" TEXT NOT NULL,
    "refType" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "to" TEXT,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocSendLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PriceListLine_priceListId_productId_key" ON "PriceListLine"("priceListId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "SalesOrder_docNo_key" ON "SalesOrder"("docNo");

-- CreateIndex
CREATE INDEX "SalesOrder_customerId_idx" ON "SalesOrder"("customerId");

-- CreateIndex
CREATE INDEX "SalesOrder_status_idx" ON "SalesOrder"("status");

-- CreateIndex
CREATE INDEX "SalesOrderLine_orderId_idx" ON "SalesOrderLine"("orderId");

-- CreateIndex
CREATE INDEX "DocSendLog_refType_refId_idx" ON "DocSendLog"("refType", "refId");

-- CreateIndex
CREATE INDEX "Quote_rootQuoteId_idx" ON "Quote"("rootQuoteId");

-- CreateIndex
CREATE UNIQUE INDEX "Quote_quoteNo_revisionNo_key" ON "Quote"("quoteNo", "revisionNo");

-- AddForeignKey
ALTER TABLE "PriceListLine" ADD CONSTRAINT "PriceListLine_priceListId_fkey" FOREIGN KEY ("priceListId") REFERENCES "PriceList"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceListLine" ADD CONSTRAINT "PriceListLine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesOrder" ADD CONSTRAINT "SalesOrder_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesOrder" ADD CONSTRAINT "SalesOrder_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalesOrderLine" ADD CONSTRAINT "SalesOrderLine_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "SalesOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
