-- olay-sms (2026-12-11)
-- AlterTable
ALTER TABLE "WorkOrderEvent" ADD COLUMN     "smsAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "WorkOrderEvent_smsAt_createdAt_idx" ON "WorkOrderEvent"("smsAt", "createdAt");
