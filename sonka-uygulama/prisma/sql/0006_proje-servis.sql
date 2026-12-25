-- proje-servis (2026-12-25)
-- AlterTable
ALTER TABLE `WorkOrder` ADD COLUMN `projectId` VARCHAR(191) NULL,
    ADD COLUMN `projectMode` VARCHAR(10) NULL;

-- CreateIndex
CREATE INDEX `WorkOrder_projectId_idx` ON `WorkOrder`(`projectId`);

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
