-- bir-sey-sor (2026-12-22)
-- AlterTable
ALTER TABLE "AiQuestion" ADD COLUMN     "ms" INTEGER,
ADD COLUMN     "queryKey" TEXT,
ADD COLUMN     "source" TEXT;

-- CreateIndex
CREATE INDEX "AiQuestion_createdAt_idx" ON "AiQuestion"("createdAt");
