-- belge-sayaci (2026-12-11)
-- CreateTable
CREATE TABLE "DocCounter" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "series" TEXT,
    "prefix" TEXT NOT NULL DEFAULT '',
    "suffix" TEXT NOT NULL DEFAULT '',
    "digits" INTEGER NOT NULL DEFAULT 6,
    "next" INTEGER NOT NULL DEFAULT 1,
    "yearly" BOOLEAN NOT NULL DEFAULT false,
    "year" INTEGER,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocCounter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DocCounter_code_key" ON "DocCounter"("code");

-- CreateIndex
CREATE INDEX "DocCounter_docType_idx" ON "DocCounter"("docType");

-- CreateIndex
CREATE INDEX "AccountMovement_docNo_idx" ON "AccountMovement"("docNo");
