-- cevrimdisi-islem (2026-12-16)
-- CreateTable
CREATE TABLE "OfflineOp" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "message" TEXT,
    "entityId" TEXT,
    "path" TEXT,
    "doneAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OfflineOp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OfflineOp_clientId_key" ON "OfflineOp"("clientId");

-- CreateIndex
CREATE INDEX "OfflineOp_userId_createdAt_idx" ON "OfflineOp"("userId", "createdAt");
