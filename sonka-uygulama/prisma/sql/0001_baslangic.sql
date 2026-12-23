-- Sonka veritabanı ilk kurulum, MySQL / MariaDB (prisma migrate diff ile üretildi, Türkçe harf düzeni utf8mb4_turkish_ci). Elle değiştirmeyin.
-- CreateTable
CREATE TABLE `Setting` (
    `key` VARCHAR(191) NOT NULL,
    `value` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Branch` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `isMain` BOOLEAN NOT NULL DEFAULT false,
    `managerId` VARCHAR(191) NULL,
    `phone` MEDIUMTEXT NULL,
    `phone2` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `province` MEDIUMTEXT NULL,
    `district` MEDIUMTEXT NULL,
    `neighborhood` MEDIUMTEXT NULL,
    `street` MEDIUMTEXT NULL,
    `alley` MEDIUMTEXT NULL,
    `buildingName` MEDIUMTEXT NULL,
    `buildingNo` MEDIUMTEXT NULL,
    `floor` MEDIUMTEXT NULL,
    `apartmentNo` MEDIUMTEXT NULL,
    `directions` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Role` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `description` MEDIUMTEXT NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `Role_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RolePermission` (
    `roleId` VARCHAR(191) NOT NULL,
    `permission` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`roleId`, `permission`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `UserPermission` (
    `userId` VARCHAR(191) NOT NULL,
    `permission` VARCHAR(191) NOT NULL,
    `granted` BOOLEAN NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`userId`, `permission`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `partnerId` VARCHAR(191) NULL,
    `name` MEDIUMTEXT NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` MEDIUMTEXT NULL,
    `passwordHash` MEDIUMTEXT NOT NULL,
    `sessionsValidAfter` DATETIME(3) NULL,
    `smsOtpEnabled` BOOLEAN NOT NULL DEFAULT false,
    `totpEnabled` BOOLEAN NOT NULL DEFAULT false,
    `totpSecret` MEDIUMTEXT NULL,
    `totpConfirmed` BOOLEAN NOT NULL DEFAULT false,
    `totpLastStep` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `uiSkin` ENUM('KLASIK', 'MODERN', 'RENKLI') NOT NULL DEFAULT 'KLASIK',
    `uiPreference` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PushSubscription` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `endpoint` VARCHAR(191) NOT NULL,
    `keys` JSON NOT NULL,
    `userAgent` MEDIUMTEXT NULL,

    UNIQUE INDEX `PushSubscription_endpoint_key`(`endpoint`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MenuLayout` (
    `id` VARCHAR(191) NOT NULL,
    `items` JSON NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Customer` (
    `id` VARCHAR(191) NOT NULL,
    `customerNo` INTEGER NULL,
    `name` MEDIUMTEXT NOT NULL,
    `isCompany` BOOLEAN NOT NULL DEFAULT false,
    `partnerId` VARCHAR(191) NULL,
    `phone` MEDIUMTEXT NULL,
    `phone2` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `taxNumber` MEDIUMTEXT NULL,
    `taxOffice` MEDIUMTEXT NULL,
    `nationalId` MEDIUMTEXT NULL,
    `notes` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3) NULL,
    `companyTitle` MEDIUMTEXT NULL,
    `isCustomer` BOOLEAN NOT NULL DEFAULT true,
    `isSupplier` BOOLEAN NOT NULL DEFAULT false,
    `dueDays` INTEGER NULL,
    `discountRate` DECIMAL(5, 2) NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `isEmployee` BOOLEAN NOT NULL DEFAULT false,
    `priceListId` MEDIUMTEXT NULL,
    `groupId` VARCHAR(191) NULL,
    `midGroupId` VARCHAR(191) NULL,
    `subGroupId` VARCHAR(191) NULL,
    `specialCode1` VARCHAR(191) NULL,
    `specialCode2` MEDIUMTEXT NULL,
    `specialCode3` MEDIUMTEXT NULL,

    UNIQUE INDEX `Customer_customerNo_key`(`customerNo`),
    INDEX `Customer_groupId_idx`(`groupId`),
    INDEX `Customer_midGroupId_idx`(`midGroupId`),
    INDEX `Customer_subGroupId_idx`(`subGroupId`),
    INDEX `Customer_specialCode1_idx`(`specialCode1`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerGroup` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `level` INTEGER NOT NULL DEFAULT 1,
    `parentId` VARCHAR(191) NULL,
    `note` MEDIUMTEXT NULL,
    `sortNo` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomerGroup_parentId_idx`(`parentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerContact` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `title` MEDIUMTEXT NULL,
    `phone` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomerContact_customerId_idx`(`customerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CariReconciliation` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `asOf` DATETIME(3) NOT NULL,
    `balance` DECIMAL(14, 2) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'HAZIR',
    `channel` MEDIUMTEXT NULL,
    `sentAt` DATETIME(3) NULL,
    `answeredAt` DATETIME(3) NULL,
    `answerName` MEDIUMTEXT NULL,
    `answerNote` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `CariReconciliation_token_key`(`token`),
    INDEX `CariReconciliation_customerId_idx`(`customerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Attachment` (
    `id` VARCHAR(191) NOT NULL,
    `entityType` VARCHAR(191) NOT NULL,
    `entityId` VARCHAR(191) NOT NULL,
    `url` MEDIUMTEXT NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `mime` MEDIUMTEXT NOT NULL,
    `size` INTEGER NOT NULL,
    `kind` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Attachment_entityType_entityId_idx`(`entityType`, `entityId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CurrencyRate` (
    `id` VARCHAR(191) NOT NULL,
    `currency` VARCHAR(191) NOT NULL,
    `rate` DECIMAL(14, 4) NOT NULL,
    `buyRate` DECIMAL(14, 4) NULL,
    `bulletinDate` DATETIME(3) NULL,
    `source` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CurrencyRate_currency_createdAt_idx`(`currency`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `DocCounter` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `docType` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `series` MEDIUMTEXT NULL,
    `prefix` VARCHAR(191) NOT NULL DEFAULT '',
    `suffix` VARCHAR(191) NOT NULL DEFAULT '',
    `digits` INTEGER NOT NULL DEFAULT 6,
    `next` INTEGER NOT NULL DEFAULT 1,
    `yearly` BOOLEAN NOT NULL DEFAULT false,
    `year` INTEGER NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `DocCounter_code_key`(`code`),
    INDEX `DocCounter_docType_idx`(`docType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `AccountMovement` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `dueDate` DATETIME(3) NULL,
    `debit` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `credit` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `fxRate` DECIMAL(14, 4) NULL,
    `fxDebit` DECIMAL(14, 2) NULL,
    `fxCredit` DECIMAL(14, 2) NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `auto` BOOLEAN NOT NULL DEFAULT false,
    `refType` VARCHAR(191) NULL,
    `refId` VARCHAR(191) NULL,
    `sourceId` MEDIUMTEXT NULL,
    `docNo` VARCHAR(191) NULL,
    `note` MEDIUMTEXT NULL,
    `cashMovementId` MEDIUMTEXT NULL,
    `pairId` VARCHAR(191) NULL,
    `salesOrderId` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AccountMovement_customerId_date_idx`(`customerId`, `date`),
    INDEX `AccountMovement_pairId_idx`(`pairId`),
    INDEX `AccountMovement_docNo_idx`(`docNo`),
    INDEX `AccountMovement_refType_refId_idx`(`refType`, `refId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerAddress` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `label` MEDIUMTEXT NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `city` MEDIUMTEXT NOT NULL,
    `district` MEDIUMTEXT NOT NULL,
    `neighborhood` MEDIUMTEXT NULL,
    `avenue` MEDIUMTEXT NULL,
    `street` MEDIUMTEXT NULL,
    `apartmentName` MEDIUMTEXT NULL,
    `buildingNo` MEDIUMTEXT NULL,
    `floor` MEDIUMTEXT NULL,
    `apartmentNo` MEDIUMTEXT NULL,
    `addressNote` MEDIUMTEXT NULL,
    `lat` DOUBLE NULL,
    `lng` DOUBLE NULL,
    `geoPrecision` ENUM('EXACT', 'STREET', 'NEIGHBORHOOD', 'DISTRICT', 'NONE') NOT NULL DEFAULT 'NONE',
    `geoSource` ENUM('GOOGLE', 'OSM', 'MANUAL', 'TECHNICIAN') NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerDevice` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `addressId` MEDIUMTEXT NULL,
    `productId` MEDIUMTEXT NULL,
    `label` MEDIUMTEXT NOT NULL,
    `serialNo` MEDIUMTEXT NULL,
    `saleId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `kind` VARCHAR(191) NOT NULL DEFAULT 'CIHAZ',
    `brand` MEDIUMTEXT NULL,
    `model` MEDIUMTEXT NULL,
    `capacity` MEDIUMTEXT NULL,
    `specs` MEDIUMTEXT NULL,
    `installedAt` DATETIME(3) NULL,
    `commissionedAt` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `maintenanceMonths` INTEGER NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `note` MEDIUMTEXT NULL,

    INDEX `CustomerDevice_warrantyEnd_idx`(`warrantyEnd`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `DeviceComponent` (
    `id` VARCHAR(191) NOT NULL,
    `deviceId` VARCHAR(191) NOT NULL,
    `productId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `periodMonths` INTEGER NULL,
    `lastChangedAt` DATETIME(3) NULL,
    `nextDueAt` DATETIME(3) NULL,
    `lastWorkOrderId` MEDIUMTEXT NULL,
    `sort` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `DeviceComponent_deviceId_idx`(`deviceId`),
    INDEX `DeviceComponent_nextDueAt_idx`(`nextDueAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerNote` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `authorId` VARCHAR(191) NOT NULL,
    `text` MEDIUMTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Category` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `parentId` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Brand` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Unit` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `decimals` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `code` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `code` VARCHAR(191) NULL,
    `barcode` VARCHAR(191) NULL,
    `unitId` VARCHAR(191) NULL,
    `categoryId` VARCHAR(191) NULL,
    `brandId` VARCHAR(191) NULL,
    `shelf` MEDIUMTEXT NULL,
    `purchasePrice` DECIMAL(14, 4) NULL,
    `purchaseCurrency` ENUM('TRY', 'USD') NOT NULL DEFAULT 'TRY',
    `salePrice` DECIMAL(14, 2) NULL,
    `vatRate` INTEGER NOT NULL DEFAULT 20,
    `vatExemptionCode` MEDIUMTEXT NULL,
    `withholdingCode` MEDIUMTEXT NULL,
    `pricesIncludeVat` BOOLEAN NOT NULL DEFAULT true,
    `salesBonus` DECIMAL(14, 2) NULL,
    `imageUrl` MEDIUMTEXT NULL,
    `kind` VARCHAR(191) NOT NULL DEFAULT 'TICARI',
    `description` MEDIUMTEXT NULL,
    `model` MEDIUMTEXT NULL,
    `unit2Id` MEDIUMTEXT NULL,
    `unit2Factor` DECIMAL(14, 4) NULL,
    `trackMode` MEDIUMTEXT NULL,
    `minQty` DECIMAL(14, 3) NULL,
    `maxQty` DECIMAL(14, 3) NULL,
    `warranty` BOOLEAN NOT NULL DEFAULT false,
    `warrantyMonths` INTEGER NULL,
    `warrantyUntil` DATETIME(3) NULL,
    `deletedAt` DATETIME(3) NULL,
    `purchasePriceUsd` DECIMAL(14, 4) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `saleDiscountPct` DECIMAL(6, 2) NULL,

    UNIQUE INDEX `Product_code_key`(`code`),
    UNIQUE INDEX `Product_barcode_key`(`barcode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Service` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `code` MEDIUMTEXT NULL,
    `unitName` MEDIUMTEXT NULL,
    `defaultPrice` DECIMAL(14, 2) NULL,
    `maintenanceMonths` INTEGER NULL,
    `vatRate` INTEGER NOT NULL DEFAULT 20,
    `needsTargetAddress` BOOLEAN NOT NULL DEFAULT false,
    `kind` VARCHAR(191) NOT NULL DEFAULT 'DIGER',
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ExchangeRate` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `usdTry` DECIMAL(12, 4) NOT NULL,
    `buyRate` DECIMAL(12, 4) NULL,
    `bulletinDate` DATETIME(3) NULL,
    `source` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WorkOrder` (
    `id` VARCHAR(191) NOT NULL,
    `orderNo` INTEGER NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `partnerId` VARCHAR(191) NULL,
    `addressId` VARCHAR(191) NULL,
    `addressSnapshot` JSON NULL,
    `targetAddressId` MEDIUMTEXT NULL,
    `customerDeviceId` VARCHAR(191) NULL,
    `serviceId` VARCHAR(191) NOT NULL,
    `technicianId` VARCHAR(191) NULL,
    `sellerId` VARCHAR(191) NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `status` ENUM('CENTER', 'ASSIGNED', 'DONE', 'COMPLETED', 'CANCELLED', 'POSTPONED') NOT NULL DEFAULT 'CENTER',
    `scheduledAt` DATETIME(3) NULL,
    `description` MEDIUMTEXT NULL,
    `notes` MEDIUMTEXT NULL,
    `totalAmount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `invoiceStatus` ENUM('NONE', 'PENDING', 'SENT', 'ISSUED') NOT NULL DEFAULT 'NONE',
    `externalInvoiceNo` MEDIUMTEXT NULL,
    `saleId` MEDIUMTEXT NULL,
    `rentalId` VARCHAR(191) NULL,
    `reminderId` MEDIUMTEXT NULL,
    `doneAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `cancelReason` MEDIUMTEXT NULL,
    `gpsLat` DOUBLE NULL,
    `gpsLng` DOUBLE NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `gpsAccuracy` DOUBLE NULL,
    `closeNote` MEDIUMTEXT NULL,
    `statusNote` MEDIUMTEXT NULL,
    `paymentPromiseDate` DATETIME(3) NULL,
    `layout` MEDIUMTEXT NULL,
    `feeServiceId` MEDIUMTEXT NULL,
    `feeAmount` DECIMAL(14, 2) NULL,
    `feeName` MEDIUMTEXT NULL,
    `companyShare` DECIMAL(14, 2) NULL,
    `sellerFee` DECIMAL(14, 2) NULL,
    `remainderMethod` ENUM('CASH', 'CARD', 'TRANSFER', 'OPEN', 'OTHER') NULL,
    `partnerCollectedAt` DATETIME(3) NULL,
    `collectorId` MEDIUMTEXT NULL,
    `receivedAt` DATETIME(3) NULL,
    `receivedById` VARCHAR(191) NULL,
    `receivedFrom` MEDIUMTEXT NULL,
    `deliveredAt` DATETIME(3) NULL,
    `deliveredById` VARCHAR(191) NULL,
    `deliveredTo` MEDIUMTEXT NULL,
    `faultText` MEDIUMTEXT NULL,
    `accessories` MEDIUMTEXT NULL,
    `underWarranty` BOOLEAN NOT NULL DEFAULT false,
    `requestType` VARCHAR(191) NOT NULL DEFAULT 'TALEP',
    `priority` ENUM('ACIL', 'YUKSEK', 'NORMAL', 'DUSUK') NOT NULL DEFAULT 'NORMAL',
    `appointmentAt` DATETIME(3) NULL,
    `appointmentEnd` DATETIME(3) NULL,
    `startedAt` DATETIME(3) NULL,
    `diagnosis` MEDIUMTEXT NULL,
    `signatureUrl` MEDIUMTEXT NULL,
    `signedName` MEDIUMTEXT NULL,
    `signedAt` DATETIME(3) NULL,
    `maintenanceContractId` VARCHAR(191) NULL,

    UNIQUE INDEX `WorkOrder_orderNo_key`(`orderNo`),
    INDEX `WorkOrder_priority_idx`(`priority`),
    INDEX `WorkOrder_appointmentAt_idx`(`appointmentAt`),
    INDEX `WorkOrder_receivedAt_idx`(`receivedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WorkOrderExternal` (
    `id` VARCHAR(191) NOT NULL,
    `workOrderId` VARCHAR(191) NOT NULL,
    `supplierId` VARCHAR(191) NOT NULL,
    `sentAt` DATETIME(3) NOT NULL,
    `sentDocNo` MEDIUMTEXT NULL,
    `returnedAt` DATETIME(3) NULL,
    `returnedDocNo` MEDIUMTEXT NULL,
    `cost` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `charge` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `itemId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WorkOrderExternal_workOrderId_idx`(`workOrderId`),
    INDEX `WorkOrderExternal_supplierId_idx`(`supplierId`),
    INDEX `WorkOrderExternal_returnedAt_idx`(`returnedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WorkOrderItem` (
    `id` VARCHAR(191) NOT NULL,
    `workOrderId` VARCHAR(191) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `catalogId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unitPrice` DECIMAL(14, 2) NOT NULL,
    `unitCost` DECIMAL(14, 2) NULL,
    `fromSale` BOOLEAN NOT NULL DEFAULT false,
    `result` ENUM('DONE', 'NOT_DONE', 'CANCELLED') NULL,
    `costType` MEDIUMTEXT NULL,
    `warranty` BOOLEAN NOT NULL DEFAULT false,
    `listPrice` DECIMAL(14, 2) NULL,
    `serials` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WorkOrderPhoto` (
    `id` VARCHAR(191) NOT NULL,
    `workOrderId` VARCHAR(191) NOT NULL,
    `type` ENUM('INSTALL', 'MOUNT', 'FILTER', 'OTHER', 'BEFORE', 'AFTER') NOT NULL,
    `url` MEDIUMTEXT NOT NULL,
    `uploadedById` MEDIUMTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WorkOrderEvent` (
    `id` VARCHAR(191) NOT NULL,
    `workOrderId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `type` MEDIUMTEXT NOT NULL,
    `description` MEDIUMTEXT NULL,
    `plannedAt` DATETIME(3) NULL,
    `data` JSON NULL,
    `smsAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WorkOrderEvent_smsAt_createdAt_idx`(`smsAt`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Cashbox` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('CENTER', 'TECHNICIAN', 'PARTNER') NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `iban` MEDIUMTEXT NULL,
    `technicianId` VARCHAR(191) NULL,
    `partnerId` VARCHAR(191) NULL,
    `isOfficial` BOOLEAN NOT NULL DEFAULT true,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `branchId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,

    UNIQUE INDEX `Cashbox_technicianId_key`(`technicianId`),
    UNIQUE INDEX `Cashbox_partnerId_key`(`partnerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `BankAccount` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `branch` MEDIUMTEXT NULL,
    `accountHolder` MEDIUMTEXT NULL,
    `currency` ENUM('TRY', 'USD', 'EUR', 'GBP') NOT NULL DEFAULT 'TRY',
    `accountNo` MEDIUMTEXT NULL,
    `iban` MEDIUMTEXT NULL,
    `showOnDocs` BOOLEAN NOT NULL DEFAULT true,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `notes` MEDIUMTEXT NULL,
    `kind` VARCHAR(191) NOT NULL DEFAULT 'VADESIZ',
    `bankName` MEDIUMTEXT NULL,
    `parentId` VARCHAR(191) NULL,
    `creditLimit` DECIMAL(14, 2) NULL,
    `interestRate` DECIMAL(7, 4) NULL,
    `openedAt` DATETIME(3) NULL,
    `closedAt` DATETIME(3) NULL,
    `statementDay` INTEGER NULL,
    `dueDay` INTEGER NULL,
    `cardHolderUserId` MEDIUMTEXT NULL,
    `last4` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CardTransaction` (
    `id` VARCHAR(191) NOT NULL,
    `bankAccountId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `groupNo` VARCHAR(191) NULL,
    `installmentNo` INTEGER NOT NULL DEFAULT 1,
    `installmentCount` INTEGER NOT NULL DEFAULT 1,
    `statementMonth` VARCHAR(191) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `merchant` MEDIUMTEXT NULL,
    `category` MEDIUMTEXT NULL,
    `costCenterId` MEDIUMTEXT NULL,
    `projectId` MEDIUMTEXT NULL,
    `invoiceId` MEDIUMTEXT NULL,
    `ledgerItemId` MEDIUMTEXT NULL,
    `cashMovementId` MEDIUMTEXT NULL,
    `importKey` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CardTransaction_bankAccountId_statementMonth_idx`(`bankAccountId`, `statementMonth`),
    INDEX `CardTransaction_groupNo_idx`(`groupNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `BankLoan` (
    `id` VARCHAR(191) NOT NULL,
    `bankAccountId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `loanNo` MEDIUMTEXT NULL,
    `principal` DECIMAL(14, 2) NOT NULL,
    `interest` DECIMAL(14, 2) NOT NULL,
    `tax` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `fee` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `annualRate` DECIMAL(7, 4) NULL,
    `startDate` DATETIME(3) NOT NULL,
    `installmentCount` INTEGER NOT NULL,
    `note` MEDIUMTEXT NULL,
    `cashMovementId` MEDIUMTEXT NULL,
    `closedAt` DATETIME(3) NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `BankLoanInstallment` (
    `id` VARCHAR(191) NOT NULL,
    `loanId` VARCHAR(191) NOT NULL,
    `no` INTEGER NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `principal` DECIMAL(14, 2) NOT NULL,
    `interest` DECIMAL(14, 2) NOT NULL,
    `tax` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `total` DECIMAL(14, 2) NOT NULL,
    `paidAt` DATETIME(3) NULL,
    `paidAmount` DECIMAL(14, 2) NULL,
    `cashMovementId` MEDIUMTEXT NULL,

    INDEX `BankLoanInstallment_loanId_no_idx`(`loanId`, `no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CostCenter` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` MEDIUMTEXT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `CostCenter_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PosDevice` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `bankAccountId` VARCHAR(191) NOT NULL,
    `terminalNo` MEDIUMTEXT NULL,
    `notes` MEDIUMTEXT NULL,
    `commissionRate` DECIMAL(5, 2) NULL,
    `valorDays` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PosRate` (
    `id` VARCHAR(191) NOT NULL,
    `posDeviceId` VARCHAR(191) NOT NULL,
    `installments` INTEGER NOT NULL,
    `commissionRate` DECIMAL(5, 2) NOT NULL,
    `valorDays` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `PosRate_posDeviceId_installments_key`(`posDeviceId`, `installments`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CashMovement` (
    `id` VARCHAR(191) NOT NULL,
    `cashboxId` VARCHAR(191) NULL,
    `bankAccountId` VARCHAR(191) NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `method` ENUM('CASH', 'CARD', 'TRANSFER', 'OPEN', 'OTHER') NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `refType` MEDIUMTEXT NULL,
    `refId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `docNo` MEDIUMTEXT NULL,
    `category` MEDIUMTEXT NULL,
    `currency` MEDIUMTEXT NULL,
    `fxRate` DECIMAL(14, 6) NULL,
    `fxAmount` DECIMAL(14, 2) NULL,
    `costCenterId` VARCHAR(191) NULL,
    `projectId` MEDIUMTEXT NULL,
    `branchId` MEDIUMTEXT NULL,
    `staffUserId` MEDIUMTEXT NULL,
    `customerId` MEDIUMTEXT NULL,

    INDEX `CashMovement_bankAccountId_createdAt_idx`(`bankAccountId`, `createdAt`),
    INDEX `CashMovement_cashboxId_createdAt_idx`(`cashboxId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CashPeriod` (
    `id` VARCHAR(191) NOT NULL,
    `cashboxId` VARCHAR(191) NOT NULL,
    `from` DATETIME(3) NOT NULL,
    `to` DATETIME(3) NOT NULL,
    `expected` DECIMAL(14, 2) NOT NULL,
    `counted` DECIMAL(14, 2) NULL,
    `note` MEDIUMTEXT NULL,
    `undoneAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Payment` (
    `id` VARCHAR(191) NOT NULL,
    `workOrderId` VARCHAR(191) NULL,
    `saleId` VARCHAR(191) NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `method` ENUM('CASH', 'CARD', 'TRANSFER', 'OPEN', 'OTHER') NOT NULL,
    `cashboxId` MEDIUMTEXT NULL,
    `posDeviceId` MEDIUMTEXT NULL,
    `bankAccountId` MEDIUMTEXT NULL,
    `collectedByPartner` BOOLEAN NOT NULL DEFAULT false,
    `installments` INTEGER NOT NULL DEFAULT 1,
    `customerId` MEDIUMTEXT NULL,
    `accountMovementId` MEDIUMTEXT NULL,
    `invoiceId` MEDIUMTEXT NULL,
    `refundOfId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `reversedAt` DATETIME(3) NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PaymentLink` (
    `id` VARCHAR(191) NOT NULL,
    `provider` ENUM('ODEAL', 'PAYTR', 'IYZICO') NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `providerPaymentNo` MEDIUMTEXT NULL,
    `bankAccountId` MEDIUMTEXT NULL,
    `paidAt` DATETIME(3) NULL,
    `paidAmount` DECIMAL(14, 2) NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `sentTo` MEDIUMTEXT NULL,
    `sharedAt` DATETIME(3) NULL,
    `sharedVia` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PaymentLink_token_key`(`token`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PaymentAttempt` (
    `id` VARCHAR(191) NOT NULL,
    `linkId` VARCHAR(191) NOT NULL,
    `provider` ENUM('ODEAL', 'PAYTR', 'IYZICO') NOT NULL,
    `providerRef` VARCHAR(191) NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `testMode` BOOLEAN NOT NULL DEFAULT true,
    `status` ENUM('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `providerPaymentNo` MEDIUMTEXT NULL,
    `failReason` MEDIUMTEXT NULL,
    `ip` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paidAt` DATETIME(3) NULL,
    `checkedAt` DATETIME(3) NULL,

    UNIQUE INDEX `PaymentAttempt_providerRef_key`(`providerRef`),
    INDEX `PaymentAttempt_linkId_createdAt_idx`(`linkId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Earning` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('IS_EMRI', 'SATICI_PRIMI', 'SATIS_PRIMI', 'FIRMA_PAYI') NOT NULL,
    `userId` VARCHAR(191) NULL,
    `partnerId` MEDIUMTEXT NULL,
    `workOrderId` VARCHAR(191) NULL,
    `saleId` MEDIUMTEXT NULL,
    `invoiceId` VARCHAR(191) NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `status` ENUM('PENDING', 'PAID') NOT NULL DEFAULT 'PENDING',
    `paidAt` DATETIME(3) NULL,
    `paidFrom` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `history` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Earning_invoiceId_idx`(`invoiceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `EarningLine` (
    `id` VARCHAR(191) NOT NULL,
    `earningId` VARCHAR(191) NOT NULL,
    `serviceId` MEDIUMTEXT NULL,
    `label` MEDIUMTEXT NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LedgerItem` (
    `id` VARCHAR(191) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `title` MEDIUMTEXT NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `period` MEDIUMTEXT NOT NULL,
    `dueDate` DATETIME(3) NULL,
    `recurring` BOOLEAN NOT NULL DEFAULT false,
    `settledAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cashboxId` MEDIUMTEXT NULL,
    `category` MEDIUMTEXT NULL,
    `paid` BOOLEAN NOT NULL DEFAULT false,
    `source` MEDIUMTEXT NULL,
    `costCenterId` VARCHAR(191) NULL,
    `projectId` MEDIUMTEXT NULL,
    `branchId` MEDIUMTEXT NULL,
    `staffUserId` MEDIUMTEXT NULL,
    `categoryId` VARCHAR(191) NULL,
    `date` DATETIME(3) NULL,
    `vehicleId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LedgerCategory` (
    `id` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `LedgerCategory_kind_name_key`(`kind`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LedgerBudget` (
    `id` VARCHAR(191) NOT NULL,
    `period` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `LedgerBudget_period_categoryId_key`(`period`, `categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LedgerAllocation` (
    `id` VARCHAR(191) NOT NULL,
    `ledgerItemId` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `pct` DECIMAL(6, 2) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,

    UNIQUE INDEX `LedgerAllocation_ledgerItemId_projectId_key`(`ledgerItemId`, `projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Partner` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `city` MEDIUMTEXT NULL,
    `phone` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `notes` MEDIUMTEXT NULL,
    `autoStockTransfer` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PartnerSettlement` (
    `id` VARCHAR(191) NOT NULL,
    `partnerId` VARCHAR(191) NOT NULL,
    `direction` MEDIUMTEXT NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `cashboxId` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Warehouse` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('MERKEZ', 'SUBE', 'ARAC', 'PARTNER', 'PROJE') NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `branchId` VARCHAR(191) NULL,
    `vanOwnerId` VARCHAR(191) NULL,
    `partnerId` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `purpose` MEDIUMTEXT NULL,
    `plate` MEDIUMTEXT NULL,
    `projectId` VARCHAR(191) NULL,

    UNIQUE INDEX `Warehouse_vanOwnerId_key`(`vanOwnerId`),
    UNIQUE INDEX `Warehouse_partnerId_key`(`partnerId`),
    UNIQUE INDEX `Warehouse_projectId_key`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockLevel` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `owner` ENUM('FIRMA', 'PARTNER') NOT NULL,
    `ownerPartnerId` VARCHAR(191) NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,

    UNIQUE INDEX `StockLevel_productId_warehouseId_owner_ownerPartnerId_key`(`productId`, `warehouseId`, `owner`, `ownerPartnerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockMovement` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `owner` ENUM('FIRMA', 'PARTNER') NOT NULL,
    `ownerPartnerId` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `kind` ENUM('IN', 'OUT', 'TRANSFER', 'ADJUST', 'LOAN') NOT NULL,
    `manual` BOOLEAN NOT NULL DEFAULT false,
    `refType` MEDIUMTEXT NULL,
    `refId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `unitCost` DECIMAL(14, 4) NULL,
    `amount` DECIMAL(14, 2) NULL,
    `date` DATETIME(3) NULL,
    `docLineId` MEDIUMTEXT NULL,
    `reason` MEDIUMTEXT NULL,

    INDEX `StockMovement_productId_createdAt_idx`(`productId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PartnerLoan` (
    `id` VARCHAR(191) NOT NULL,
    `partnerId` MEDIUMTEXT NOT NULL,
    `productId` MEDIUMTEXT NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `workOrderItemId` MEDIUMTEXT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `closedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Sale` (
    `id` VARCHAR(191) NOT NULL,
    `saleNo` INTEGER NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `sellerId` VARCHAR(191) NOT NULL,
    `total` DECIMAL(14, 2) NOT NULL,
    `discount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `note` MEDIUMTEXT NULL,
    `cancelledAt` DATETIME(3) NULL,
    `cancelReason` MEDIUMTEXT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `sellerBonus` DECIMAL(14, 2) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `invoiceStatus` ENUM('NONE', 'PENDING', 'SENT', 'ISSUED') NOT NULL DEFAULT 'NONE',
    `externalInvoiceNo` MEDIUMTEXT NULL,

    UNIQUE INDEX `Sale_saleNo_key`(`saleNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SaleLine` (
    `id` VARCHAR(191) NOT NULL,
    `saleId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NULL,
    `serviceId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unitPrice` DECIMAL(14, 2) NOT NULL,
    `unitCost` DECIMAL(14, 2) NULL,
    `discount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `addAsDevice` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Quote` (
    `id` VARCHAR(191) NOT NULL,
    `quoteNo` INTEGER NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `manualCustomer` JSON NULL,
    `subject` MEDIUMTEXT NULL,
    `validUntil` DATETIME(3) NULL,
    `pricesIncludeVat` BOOLEAN NOT NULL DEFAULT true,
    `generalDiscount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `notes` MEDIUMTEXT NULL,
    `status` ENUM('DRAFT', 'SENT', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'DRAFT',
    `projectId` VARCHAR(191) NULL,
    `createdById` MEDIUMTEXT NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `fxRate` DECIMAL(14, 6) NULL,
    `paymentTerms` MEDIUMTEXT NULL,
    `deliveryTerms` MEDIUMTEXT NULL,
    `warrantyTerms` MEDIUMTEXT NULL,
    `showImages` BOOLEAN NOT NULL DEFAULT false,
    `approvedAt` DATETIME(3) NULL,
    `rejectReason` MEDIUMTEXT NULL,
    `revisionNo` INTEGER NOT NULL DEFAULT 0,
    `rootQuoteId` VARCHAR(191) NULL,
    `supersededAt` DATETIME(3) NULL,

    INDEX `Quote_customerId_idx`(`customerId`),
    INDEX `Quote_rootQuoteId_idx`(`rootQuoteId`),
    UNIQUE INDEX `Quote_quoteNo_revisionNo_key`(`quoteNo`, `revisionNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `QuoteTemplate` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `subject` MEDIUMTEXT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `pricesIncludeVat` BOOLEAN NOT NULL DEFAULT true,
    `lines` JSON NOT NULL,
    `notes` MEDIUMTEXT NULL,
    `paymentTerms` MEDIUMTEXT NULL,
    `deliveryTerms` MEDIUMTEXT NULL,
    `warrantyTerms` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PriceList` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `pricesIncludeVat` BOOLEAN NOT NULL DEFAULT false,
    `customerId` MEDIUMTEXT NULL,
    `partnerId` MEDIUMTEXT NULL,
    `isGeneral` BOOLEAN NOT NULL DEFAULT false,
    `supplierId` VARCHAR(191) NULL,
    `startsAt` DATETIME(3) NULL,
    `endsAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PriceList_supplierId_idx`(`supplierId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PriceListLine` (
    `id` VARCHAR(191) NOT NULL,
    `priceListId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `price` DECIMAL(14, 4) NOT NULL,
    `discountPct` DECIMAL(6, 2) NOT NULL DEFAULT 0,

    UNIQUE INDEX `PriceListLine_priceListId_productId_key`(`priceListId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SalesOrder` (
    `id` VARCHAR(191) NOT NULL,
    `docNo` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `deliveryDate` DATETIME(3) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'ACIK',
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `fxRate` DECIMAL(14, 6) NULL,
    `pricesIncludeVat` BOOLEAN NOT NULL DEFAULT true,
    `generalDiscount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `shipAddress` MEDIUMTEXT NULL,
    `quoteId` VARCHAR(191) NULL,
    `projectId` MEDIUMTEXT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `paymentTerms` MEDIUMTEXT NULL,
    `deliveryTerms` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cancelledAt` DATETIME(3) NULL,
    `cancelReason` MEDIUMTEXT NULL,

    UNIQUE INDEX `SalesOrder_docNo_key`(`docNo`),
    INDEX `SalesOrder_customerId_idx`(`customerId`),
    INDEX `SalesOrder_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SalesOrderLine` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL,
    `productId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `description` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unit` MEDIUMTEXT NULL,
    `unitPrice` DECIMAL(14, 4) NOT NULL,
    `vatRate` INTEGER NOT NULL,
    `discountPct` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `deliveredQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `invoicedQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `invoiceShippedQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `cancelledQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `returnedQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,

    INDEX `SalesOrderLine_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `QuoteLine` (
    `id` VARCHAR(191) NOT NULL,
    `quoteId` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL,
    `productId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `description` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unit` MEDIUMTEXT NULL,
    `unitPrice` DECIMAL(14, 2) NOT NULL,
    `vatRate` INTEGER NOT NULL,
    `discountPct` DECIMAL(5, 2) NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RentalContract` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `months` INTEGER NOT NULL,
    `paymentDay` INTEGER NOT NULL,
    `monthlyAmount` DECIMAL(14, 2) NOT NULL,
    `deposit` DECIMAL(14, 2) NULL,
    `maintenanceMonths` INTEGER NULL,
    `notes` MEDIUMTEXT NULL,
    `contractNo` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` ENUM('ACTIVE', 'ENDED', 'CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    `items` JSON NOT NULL,
    `endedAt` DATETIME(3) NULL,
    `createdById` MEDIUMTEXT NULL,

    UNIQUE INDEX `RentalContract_contractNo_key`(`contractNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RentalPayment` (
    `id` VARCHAR(191) NOT NULL,
    `contractId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `paidAt` DATETIME(3) NOT NULL,
    `method` ENUM('CASH', 'CARD', 'TRANSFER', 'OPEN', 'OTHER') NOT NULL,
    `cashboxId` MEDIUMTEXT NULL,
    `bankAccountId` MEDIUMTEXT NULL,
    `posDeviceId` MEDIUMTEXT NULL,
    `installments` INTEGER NOT NULL DEFAULT 1,
    `allocations` JSON NOT NULL,
    `createdById` MEDIUMTEXT NOT NULL,
    `reversedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RentalInstallment` (
    `id` VARCHAR(191) NOT NULL,
    `contractId` VARCHAR(191) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `paid` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `status` ENUM('ODENMEDI', 'KISMI', 'ODENDI') NOT NULL DEFAULT 'ODENMEDI',

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Project` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NULL,
    `description` MEDIUMTEXT NULL,
    `status` ENUM('DEVAM', 'TAMAMLANDI', 'IPTAL') NOT NULL DEFAULT 'DEVAM',
    `code` VARCHAR(191) NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `managerId` VARCHAR(191) NULL,
    `contractAmount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `targetMargin` DECIMAL(6, 2) NULL,

    UNIQUE INDEX `Project_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProjectBudgetLine` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `category` MEDIUMTEXT NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProjectBudgetLine_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProjectPhase` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `sort` INTEGER NOT NULL DEFAULT 0,
    `plannedStart` DATETIME(3) NULL,
    `plannedEnd` DATETIME(3) NULL,
    `actualStart` DATETIME(3) NULL,
    `actualEnd` DATETIME(3) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'BEKLIYOR',
    `percent` INTEGER NOT NULL DEFAULT 0,
    `note` MEDIUMTEXT NULL,

    INDEX `ProjectPhase_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProjectProgressBill` (
    `id` VARCHAR(191) NOT NULL,
    `billNo` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `periodStart` DATETIME(3) NULL,
    `periodEnd` DATETIME(3) NULL,
    `percent` DECIMAL(6, 2) NULL,
    `workAmount` DECIMAL(14, 2) NOT NULL,
    `advanceDeduction` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `retention` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `otherDeduction` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `status` VARCHAR(191) NOT NULL DEFAULT 'TASLAK',
    `invoiceId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ProjectProgressBill_billNo_key`(`billNo`),
    INDEX `ProjectProgressBill_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProjectItem` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `kind` ENUM('PRODUCT_SALE', 'PRODUCT_USE', 'LABOR', 'EXPENSE', 'SUBCONTRACT') NOT NULL,
    `productId` MEDIUMTEXT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `title` MEDIUMTEXT NULL,
    `supplier` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unitPrice` DECIMAL(14, 2) NOT NULL,
    `unitCost` DECIMAL(14, 2) NULL,
    `date` DATETIME(3) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `paidFromCashboxId` MEDIUMTEXT NULL,
    `paid` BOOLEAN NOT NULL DEFAULT false,
    `source` MEDIUMTEXT NULL,
    `paidFromBankId` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `phaseId` VARCHAR(191) NULL,
    `expenseType` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProjectCollection` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `cashboxId` MEDIUMTEXT NULL,
    `bankAccountId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `type` VARCHAR(191) NOT NULL DEFAULT 'DIGER',
    `progressBillId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MaintenanceReminder` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `addressId` VARCHAR(191) NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `status` ENUM('OPEN', 'CONVERTED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
    `closeReason` MEDIUMTEXT NULL,
    `sourceWorkOrderId` MEDIUMTEXT NULL,
    `convertedWorkOrderId` MEDIUMTEXT NULL,
    `lastSmsAt` DATETIME(3) NULL,
    `deviceId` VARCHAR(191) NULL,
    `contractId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MaintenanceCallNote` (
    `id` VARCHAR(191) NOT NULL,
    `reminderId` VARCHAR(191) NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `result` ENUM('ALACAK', 'DUSUNECEK', 'ULASILAMADI', 'ISTEMIYOR') NOT NULL,
    `note` MEDIUMTEXT NULL,
    `callbackTaskId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Task` (
    `id` VARCHAR(191) NOT NULL,
    `title` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `dueAt` DATETIME(3) NOT NULL,
    `assignedToId` VARCHAR(191) NOT NULL,
    `createdById` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `source` ENUM('MANUAL', 'MAINTENANCE', 'LEAD_APPOINTMENT') NOT NULL DEFAULT 'MANUAL',
    `maintenanceReminderId` MEDIUMTEXT NULL,
    `leadId` MEDIUMTEXT NULL,
    `status` ENUM('OPEN', 'DONE', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Reminder` (
    `id` VARCHAR(191) NOT NULL,
    `title` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `remindAt` DATETIME(3) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdById` MEDIUMTEXT NOT NULL,
    `customerId` MEDIUMTEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'OPEN',
    `notifiedAt` DATETIME(3) NULL,
    `doneAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Reminder_userId_status_remindAt_idx`(`userId`, `status`, `remindAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `TaskActivity` (
    `id` VARCHAR(191) NOT NULL,
    `taskId` VARCHAR(191) NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `result` ENUM('GORUSULDU', 'ULASILAMADI', 'MESGUL', 'DUSUNECEK', 'OLUMLU', 'OLUMSUZ') NULL,
    `note` MEDIUMTEXT NULL,
    `postponedTo` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LeadList` (
    `id` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `createdById` MEDIUMTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Lead` (
    `id` VARCHAR(191) NOT NULL,
    `listId` VARCHAR(191) NOT NULL,
    `companyName` MEDIUMTEXT NOT NULL,
    `phone` MEDIUMTEXT NOT NULL,
    `otherPhones` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `website` MEDIUMTEXT NULL,
    `category` MEDIUMTEXT NULL,
    `address` MEDIUMTEXT NULL,
    `neighborhood` MEDIUMTEXT NULL,
    `district` MEDIUMTEXT NULL,
    `province` MEDIUMTEXT NULL,
    `lat` DOUBLE NULL,
    `lng` DOUBLE NULL,
    `assigneeId` MEDIUMTEXT NULL,
    `status` ENUM('NEW', 'NO_ANSWER', 'CALLBACK', 'NOT_INTERESTED', 'WRONG_NUMBER', 'APPOINTMENT', 'CUSTOMER') NOT NULL DEFAULT 'NEW',
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `lastCallAt` DATETIME(3) NULL,
    `callbackAt` DATETIME(3) NULL,
    `customerId` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LeadActivity` (
    `id` VARCHAR(191) NOT NULL,
    `leadId` VARCHAR(191) NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `result` ENUM('NEW', 'NO_ANSWER', 'CALLBACK', 'NOT_INTERESTED', 'WRONG_NUMBER', 'APPOINTMENT', 'CUSTOMER') NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Invoice` (
    `id` VARCHAR(191) NOT NULL,
    `direction` MEDIUMTEXT NOT NULL,
    `kind` ENUM('EFATURA', 'EARSIV') NULL,
    `type` ENUM('SATIS', 'IADE', 'ISTISNA', 'TEVKIFAT', 'IHRAC_KAYITLI', 'IHRACAT') NOT NULL DEFAULT 'SATIS',
    `status` ENUM('DRAFT', 'SENT', 'ERROR', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `invoiceNo` MEDIUMTEXT NULL,
    `uuid` MEDIUMTEXT NULL,
    `customerId` VARCHAR(191) NULL,
    `workOrderIds` JSON NULL,
    `saleId` MEDIUMTEXT NULL,
    `lines` JSON NOT NULL,
    `totals` JSON NOT NULL,
    `pdfUrl` MEDIUMTEXT NULL,
    `responseStatus` MEDIUMTEXT NULL,
    `issuedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `buyerName` MEDIUMTEXT NULL,
    `buyerTaxNo` MEDIUMTEXT NULL,
    `buyerTaxOffice` MEDIUMTEXT NULL,
    `buyerAddress` MEDIUMTEXT NULL,
    `environment` MEDIUMTEXT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `errorMessage` MEDIUMTEXT NULL,
    `cancelledAt` DATETIME(3) NULL,
    `createdById` MEDIUMTEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `refInvoiceId` MEDIUMTEXT NULL,
    `refInvoiceNo` MEDIUMTEXT NULL,
    `refInvoiceDate` DATETIME(3) NULL,
    `docNo` VARCHAR(191) NULL,
    `dueDate` DATETIME(3) NULL,
    `installmentCount` INTEGER NOT NULL DEFAULT 1,
    `installmentMonths` INTEGER NOT NULL DEFAULT 1,
    `note` MEDIUMTEXT NULL,
    `docType` VARCHAR(191) NULL,
    `supplierInvoiceNo` MEDIUMTEXT NULL,
    `einvProvider` MEDIUMTEXT NULL,
    `einvStatus` VARCHAR(191) NULL,
    `einvSentAt` DATETIME(3) NULL,
    `einvGibStatus` MEDIUMTEXT NULL,
    `scenario` MEDIUMTEXT NULL,
    `receiverAlias` MEDIUMTEXT NULL,
    `responseNote` MEDIUMTEXT NULL,
    `respondedAt` DATETIME(3) NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `fxRate` DECIMAL(14, 6) NULL,
    `discountPct` DECIMAL(6, 2) NULL,
    `discountAmount` DECIMAL(14, 2) NULL,
    `projectId` MEDIUMTEXT NULL,
    `costCenterId` MEDIUMTEXT NULL,
    `ledgerCategoryId` VARCHAR(191) NULL,
    `expenseCategory` MEDIUMTEXT NULL,
    `counterId` MEDIUMTEXT NULL,
    `exportInfo` JSON NULL,
    `saleInfo` JSON NULL,
    `kurFarkiOfId` MEDIUMTEXT NULL,
    `objectionAt` DATETIME(3) NULL,
    `objectionNote` MEDIUMTEXT NULL,
    `objectionStatus` MEDIUMTEXT NULL,
    `xmlUrl` MEDIUMTEXT NULL,

    INDEX `Invoice_docNo_idx`(`docNo`),
    INDEX `Invoice_docType_idx`(`docType`),
    INDEX `Invoice_einvStatus_idx`(`einvStatus`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `TaxCode` (
    `id` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `rate` DECIMAL(8, 4) NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `TaxCode_kind_code_key`(`kind`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `InvoiceLine` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceId` VARCHAR(191) NOT NULL,
    `lineNo` INTEGER NOT NULL,
    `productId` VARCHAR(191) NULL,
    `name` MEDIUMTEXT NOT NULL,
    `unit` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unitPrice` DECIMAL(14, 4) NOT NULL,
    `vatRate` INTEGER NOT NULL,
    `discountPct` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `net` DECIMAL(14, 2) NOT NULL,
    `vat` DECIMAL(14, 2) NOT NULL,
    `gross` DECIMAL(14, 2) NOT NULL,
    `source` MEDIUMTEXT NULL,
    `exemptionCode` MEDIUMTEXT NULL,
    `withholdingCode` MEDIUMTEXT NULL,
    `withholdingRate` DECIMAL(6, 4) NULL,
    `withholdingAmount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `discountShare` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `costCenterId` MEDIUMTEXT NULL,
    `projectId` MEDIUMTEXT NULL,

    INDEX `InvoiceLine_invoiceId_idx`(`invoiceId`),
    INDEX `InvoiceLine_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PbxSetting` (
    `id` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(191) NOT NULL DEFAULT 'NCVAV',
    `apiUrl` MEDIUMTEXT NOT NULL,
    `token` MEDIUMTEXT NOT NULL,
    `callerLine` MEDIUMTEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT false,
    `webhookRegisteredAt` DATETIME(3) NULL,
    `lastSyncAt` DATETIME(3) NULL,
    `config` JSON NOT NULL,
    `webhookSecret` MEDIUMTEXT NULL,
    `syncStatus` MEDIUMTEXT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Call` (
    `id` VARCHAR(191) NOT NULL,
    `externalId` VARCHAR(191) NULL,
    `direction` MEDIUMTEXT NOT NULL,
    `line` MEDIUMTEXT NULL,
    `fromNumber` MEDIUMTEXT NOT NULL,
    `toNumber` MEDIUMTEXT NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `ringSeconds` INTEGER NULL,
    `talkSeconds` INTEGER NULL,
    `answered` BOOLEAN NOT NULL DEFAULT false,
    `answeredByUserId` MEDIUMTEXT NULL,
    `ringingUserIds` JSON NULL,
    `recordingUrl` MEDIUMTEXT NULL,
    `topic` ENUM('ARIZA', 'RANDEVU', 'FIYAT', 'SIKAYET', 'ODEME', 'DIGER') NULL,
    `note` MEDIUMTEXT NULL,
    `callbackDoneAt` DATETIME(3) NULL,
    `callbackClaimedById` MEDIUMTEXT NULL,
    `liveState` MEDIUMTEXT NULL,
    `liveAt` DATETIME(3) NULL,

    UNIQUE INDEX `Call_externalId_key`(`externalId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CallRecordingListen` (
    `id` VARCHAR(191) NOT NULL,
    `callId` MEDIUMTEXT NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CallTask` (
    `id` VARCHAR(191) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `customerId` MEDIUMTEXT NOT NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `dueAt` DATETIME(3) NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `result` MEDIUMTEXT NULL,
    `score` INTEGER NULL,
    `note` MEDIUMTEXT NULL,
    `nextCallAt` DATETIME(3) NULL,
    `closedAt` DATETIME(3) NULL,
    `userId` MEDIUMTEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ClickToCall` (
    `id` VARCHAR(191) NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `customerId` MEDIUMTEXT NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `number` MEDIUMTEXT NOT NULL,
    `startedOk` BOOLEAN NOT NULL,
    `error` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SmsProviderSetting` (
    `id` VARCHAR(191) NOT NULL,
    `provider` ENUM('OZTEK', 'NETGSM', 'VERIMOR', 'POSTAGUVERCINI', 'ILETIMERKEZI') NOT NULL,
    `username` MEDIUMTEXT NULL,
    `password` MEDIUMTEXT NULL,
    `sender` MEDIUMTEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `SmsProviderSetting_provider_key`(`provider`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SmsLog` (
    `id` VARCHAR(191) NOT NULL,
    `provider` ENUM('OZTEK', 'NETGSM', 'VERIMOR', 'POSTAGUVERCINI', 'ILETIMERKEZI') NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `to` MEDIUMTEXT NOT NULL,
    `message` MEDIUMTEXT NOT NULL,
    `status` MEDIUMTEXT NOT NULL,
    `error` MEDIUMTEXT NULL,
    `customerId` MEDIUMTEXT NULL,
    `workOrderId` MEDIUMTEXT NULL,
    `sentById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SmsTemplate` (
    `id` VARCHAR(191) NOT NULL,
    `title` MEDIUMTEXT NOT NULL,
    `body` MEDIUMTEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `AutoSmsRule` (
    `id` VARCHAR(191) NOT NULL,
    `event` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT false,
    `groups` JSON NULL,
    `body` MEDIUMTEXT NOT NULL,

    UNIQUE INDEX `AutoSmsRule_event_key`(`event`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MaintenanceSmsSetting` (
    `id` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT false,
    `offsets` JSON NULL,
    `hour` INTEGER NOT NULL,
    `template` MEDIUMTEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MissedCallSmsSetting` (
    `id` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT false,
    `workStart` MEDIUMTEXT NOT NULL,
    `workEnd` MEDIUMTEXT NOT NULL,
    `saturdayOff` BOOLEAN NOT NULL,
    `sundayOff` BOOLEAN NOT NULL,
    `templateInHours` MEDIUMTEXT NOT NULL,
    `templateOutHours` MEDIUMTEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `SatisfactionSmsSetting` (
    `id` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT false,
    `delayHours` INTEGER NOT NULL,
    `template` MEDIUMTEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PortalTestNumber` (
    `id` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `PortalTestNumber_phone_key`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `IntegrationSetting` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `enabled` BOOLEAN NOT NULL DEFAULT false,
    `testMode` BOOLEAN NOT NULL DEFAULT true,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `config` JSON NOT NULL,

    UNIQUE INDEX `IntegrationSetting_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `GibTaxpayer` (
    `vkn` VARCHAR(191) NOT NULL,
    `title` MEDIUMTEXT NOT NULL,
    `alias` MEDIUMTEXT NULL,
    `isTaxpayer` BOOLEAN NOT NULL DEFAULT true,
    `despatchAlias` MEDIUMTEXT NULL,
    `isDespatchUser` BOOLEAN NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`vkn`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `AiQuestion` (
    `id` VARCHAR(191) NOT NULL,
    `userId` MEDIUMTEXT NOT NULL,
    `question` MEDIUMTEXT NOT NULL,
    `answer` MEDIUMTEXT NULL,
    `tokensIn` INTEGER NULL,
    `tokensOut` INTEGER NULL,
    `costUsd` DECIMAL(10, 5) NULL,
    `helpful` BOOLEAN NULL,
    `error` MEDIUMTEXT NULL,
    `queryKey` MEDIUMTEXT NULL,
    `source` MEDIUMTEXT NULL,
    `ms` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AiQuestion_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userId` VARCHAR(191) NULL,
    `userRole` MEDIUMTEXT NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `action` ENUM('CREATE', 'UPDATE', 'DELETE', 'BULK_CREATE', 'LOGIN', 'LOGOUT', 'LOGIN_FAILED', 'VIEW') NOT NULL,
    `entityType` VARCHAR(191) NOT NULL,
    `entityId` VARCHAR(191) NULL,
    `entityLabel` MEDIUMTEXT NULL,
    `customerId` MEDIUMTEXT NULL,
    `count` INTEGER NULL,
    `changes` JSON NULL,
    `ip` MEDIUMTEXT NULL,
    `userAgent` MEDIUMTEXT NULL,
    `path` MEDIUMTEXT NULL,

    INDEX `AuditLog_entityType_entityId_idx`(`entityType`, `entityId`),
    INDEX `AuditLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LocationPing` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `lat` DOUBLE NOT NULL,
    `lng` DOUBLE NOT NULL,
    `accuracy` DOUBLE NULL,
    `speed` DOUBLE NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LocationPing_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `CustomerPortalOtp` (
    `id` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `codeHash` MEDIUMTEXT NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomerPortalOtp_phone_createdAt_idx`(`phone`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LoginOtp` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `codeHash` MEDIUMTEXT NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LoginOtp_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RateHit` (
    `id` VARCHAR(191) NOT NULL,
    `bucket` VARCHAR(191) NOT NULL,
    `at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RateHit_bucket_at_idx`(`bucket`, `at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Recipe` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `baseQty` DECIMAL(14, 3) NOT NULL DEFAULT 1,
    `otherCosts` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `warehouseId` VARCHAR(191) NULL,
    `note` MEDIUMTEXT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Recipe_productId_key`(`productId`),
    UNIQUE INDEX `Recipe_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `RecipeLine` (
    `id` VARCHAR(191) NOT NULL,
    `recipeId` VARCHAR(191) NOT NULL,
    `lineNo` INTEGER NOT NULL,
    `productId` VARCHAR(191) NULL,
    `serviceId` VARCHAR(191) NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `scrapQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `fixedQty` BOOLEAN NOT NULL DEFAULT false,
    `warehouseId` VARCHAR(191) NULL,
    `unitPrice` DECIMAL(14, 4) NULL,

    INDEX `RecipeLine_recipeId_idx`(`recipeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Production` (
    `id` VARCHAR(191) NOT NULL,
    `docNo` VARCHAR(191) NOT NULL,
    `recipeId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `scrapQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `netQty` DECIMAL(14, 3) NOT NULL,
    `materialCost` DECIMAL(14, 2) NOT NULL,
    `otherCost` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `totalCost` DECIMAL(14, 2) NOT NULL,
    `unitCost` DECIMAL(14, 4) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `cancelledAt` DATETIME(3) NULL,
    `cancelledById` VARCHAR(191) NULL,
    `cancelNote` MEDIUMTEXT NULL,
    `salesOrderLineId` MEDIUMTEXT NULL,
    `projectId` VARCHAR(191) NULL,

    UNIQUE INDEX `Production_docNo_key`(`docNo`),
    INDEX `Production_date_idx`(`date`),
    INDEX `Production_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProductionLine` (
    `id` VARCHAR(191) NOT NULL,
    `productionId` VARCHAR(191) NOT NULL,
    `lineNo` INTEGER NOT NULL,
    `productId` VARCHAR(191) NULL,
    `serviceId` VARCHAR(191) NULL,
    `name` MEDIUMTEXT NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `scrapQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,
    `warehouseId` VARCHAR(191) NULL,
    `unitCost` DECIMAL(14, 4) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `costSource` MEDIUMTEXT NOT NULL,

    INDEX `ProductionLine_productionId_idx`(`productionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Cheque` (
    `id` VARCHAR(191) NOT NULL,
    `docType` MEDIUMTEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `endorseeId` VARCHAR(191) NULL,
    `bordroId` VARCHAR(191) NULL,
    `serialNo` VARCHAR(191) NOT NULL,
    `portfolioNo` VARCHAR(191) NOT NULL,
    `issueDate` DATETIME(3) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `paidAmount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `closedAt` DATETIME(3) NULL,
    `drawerBank` MEDIUMTEXT NULL,
    `drawerBranch` MEDIUMTEXT NULL,
    `drawerAccount` MEDIUMTEXT NULL,
    `placeOfIssue` MEDIUMTEXT NULL,
    `debtorName` MEDIUMTEXT NULL,
    `guarantor` MEDIUMTEXT NULL,
    `bankAccountId` VARCHAR(191) NULL,
    `chequeBookId` VARCHAR(191) NULL,
    `protested` BOOLEAN NOT NULL DEFAULT false,
    `isCollateral` BOOLEAN NOT NULL DEFAULT false,
    `isOpening` BOOLEAN NOT NULL DEFAULT false,
    `protestCost` DECIMAL(14, 2) NULL,
    `note` MEDIUMTEXT NULL,
    `specialCode` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Cheque_portfolioNo_key`(`portfolioNo`),
    INDEX `Cheque_customerId_idx`(`customerId`),
    INDEX `Cheque_status_dueDate_idx`(`status`, `dueDate`),
    INDEX `Cheque_serialNo_idx`(`serialNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ChequeMovement` (
    `id` VARCHAR(191) NOT NULL,
    `chequeId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `fromStatus` MEDIUMTEXT NULL,
    `toStatus` MEDIUMTEXT NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `bankAccountId` VARCHAR(191) NULL,
    `cashboxId` VARCHAR(191) NULL,
    `amount` DECIMAL(14, 2) NULL,
    `bordroId` VARCHAR(191) NULL,
    `cashMovementId` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ChequeMovement_chequeId_date_idx`(`chequeId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ChequeBordro` (
    `id` VARCHAR(191) NOT NULL,
    `bordroNo` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `customerId` VARCHAR(191) NULL,
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ChequeBordro_bordroNo_key`(`bordroNo`),
    INDEX `ChequeBordro_date_idx`(`date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ChequeBook` (
    `id` VARCHAR(191) NOT NULL,
    `bankAccountId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `prefix` VARCHAR(191) NOT NULL DEFAULT '',
    `digits` INTEGER NOT NULL DEFAULT 7,
    `startNo` INTEGER NOT NULL,
    `endNo` INTEGER NOT NULL,
    `nextNo` INTEGER NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProductLocation` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `aisle` MEDIUMTEXT NULL,
    `rack` MEDIUMTEXT NULL,
    `bin` MEDIUMTEXT NULL,
    `minQty` DECIMAL(14, 3) NULL,
    `maxQty` DECIMAL(14, 3) NULL,

    UNIQUE INDEX `ProductLocation_productId_warehouseId_key`(`productId`, `warehouseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockSerial` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `expiry` DATETIME(3) NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `StockSerial_productId_code_key`(`productId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockSerialMove` (
    `id` VARCHAR(191) NOT NULL,
    `serialId` VARCHAR(191) NOT NULL,
    `movementId` VARCHAR(191) NULL,
    `warehouseId` MEDIUMTEXT NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `StockSerialMove_serialId_idx`(`serialId`),
    INDEX `StockSerialMove_movementId_idx`(`movementId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockReservation` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `refType` VARCHAR(191) NULL,
    `refId` VARCHAR(191) NULL,
    `refLabel` MEDIUMTEXT NULL,
    `customerId` MEDIUMTEXT NULL,
    `validUntil` DATETIME(3) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `closedAt` DATETIME(3) NULL,

    INDEX `StockReservation_productId_status_idx`(`productId`, `status`),
    INDEX `StockReservation_refType_refId_idx`(`refType`, `refId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockCount` (
    `id` VARCHAR(191) NOT NULL,
    `no` MEDIUMTEXT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `countedBy` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
    `userId` MEDIUMTEXT NULL,
    `appliedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `StockCountLine` (
    `id` VARCHAR(191) NOT NULL,
    `countId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `systemQty` DECIMAL(14, 3) NOT NULL,
    `countedQty` DECIMAL(14, 3) NULL,
    `unitCost` DECIMAL(14, 4) NULL,

    UNIQUE INDEX `StockCountLine_countId_productId_key`(`countId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `ProductPriceLog` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `field` MEDIUMTEXT NOT NULL,
    `oldValue` DECIMAL(14, 4) NULL,
    `newValue` DECIMAL(14, 4) NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProductPriceLog_productId_createdAt_idx`(`productId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `DocSendLog` (
    `id` VARCHAR(191) NOT NULL,
    `refType` VARCHAR(191) NOT NULL,
    `refId` VARCHAR(191) NOT NULL,
    `channel` MEDIUMTEXT NOT NULL,
    `to` MEDIUMTEXT NULL,
    `status` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `DocSendLog_refType_refId_idx`(`refType`, `refId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Vehicle` (
    `id` VARCHAR(191) NOT NULL,
    `plate` VARCHAR(191) NOT NULL,
    `trailerPlate` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NULL,
    `driverName` MEDIUMTEXT NULL,
    `driverPhone` MEDIUMTEXT NULL,
    `driverTckn` MEDIUMTEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Vehicle_plate_key`(`plate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Waybill` (
    `id` VARCHAR(191) NOT NULL,
    `docNo` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'SEVK',
    `customerId` VARCHAR(191) NULL,
    `date` DATETIME(3) NOT NULL,
    `shipDate` DATETIME(3) NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `toWarehouseId` VARCHAR(191) NULL,
    `shipAddress` MEDIUMTEXT NULL,
    `deliveryMethod` MEDIUMTEXT NULL,
    `vehicleId` VARCHAR(191) NULL,
    `plate` MEDIUMTEXT NULL,
    `trailerPlate` MEDIUMTEXT NULL,
    `driverName` MEDIUMTEXT NULL,
    `driverPhone` MEDIUMTEXT NULL,
    `driverTckn` MEDIUMTEXT NULL,
    `cargoCompany` MEDIUMTEXT NULL,
    `carrierTaxNo` MEDIUMTEXT NULL,
    `carrierName` MEDIUMTEXT NULL,
    `cargoTrackNo` MEDIUMTEXT NULL,
    `deliveredAt` DATETIME(3) NULL,
    `receivedBy` MEDIUMTEXT NULL,
    `receivedNote` MEDIUMTEXT NULL,
    `salesOrderId` VARCHAR(191) NULL,
    `projectId` VARCHAR(191) NULL,
    `supplierDocNo` MEDIUMTEXT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'TRY',
    `fxRate` DECIMAL(14, 6) NULL,
    `note` MEDIUMTEXT NULL,
    `einvStatus` MEDIUMTEXT NULL,
    `einvUuid` MEDIUMTEXT NULL,
    `einvNo` MEDIUMTEXT NULL,
    `einvSentAt` DATETIME(3) NULL,
    `einvError` MEDIUMTEXT NULL,
    `einvProvider` MEDIUMTEXT NULL,
    `einvEnv` MEDIUMTEXT NULL,
    `einvAlias` MEDIUMTEXT NULL,
    `einvGibStatus` MEDIUMTEXT NULL,
    `einvArchived` BOOLEAN NOT NULL DEFAULT false,
    `cancelReason` MEDIUMTEXT NULL,
    `cancelledAt` DATETIME(3) NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Waybill_docNo_key`(`docNo`),
    INDEX `Waybill_customerId_idx`(`customerId`),
    INDEX `Waybill_type_status_idx`(`type`, `status`),
    INDEX `Waybill_salesOrderId_idx`(`salesOrderId`),
    INDEX `Waybill_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WaybillLine` (
    `id` VARCHAR(191) NOT NULL,
    `waybillId` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL,
    `productId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unit` MEDIUMTEXT NULL,
    `unitPrice` DECIMAL(14, 4) NOT NULL DEFAULT 0,
    `vatRate` INTEGER NOT NULL DEFAULT 20,
    `discountPct` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `salesOrderLineId` VARCHAR(191) NULL,
    `projectItemId` MEDIUMTEXT NULL,
    `serials` MEDIUMTEXT NULL,
    `invoicedQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,

    INDEX `WaybillLine_waybillId_idx`(`waybillId`),
    INDEX `WaybillLine_salesOrderLineId_idx`(`salesOrderLineId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `WaybillPhoto` (
    `id` VARCHAR(191) NOT NULL,
    `waybillId` VARCHAR(191) NOT NULL,
    `url` MEDIUMTEXT NOT NULL,
    `note` MEDIUMTEXT NULL,
    `userId` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WaybillPhoto_waybillId_idx`(`waybillId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MaintenanceContract` (
    `id` VARCHAR(191) NOT NULL,
    `contractNo` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `addressId` MEDIUMTEXT NULL,
    `title` MEDIUMTEXT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NULL,
    `periodMonths` INTEGER NOT NULL,
    `nextDueAt` DATETIME(3) NULL,
    `amount` DECIMAL(14, 2) NOT NULL DEFAULT 0,
    `serviceId` MEDIUMTEXT NULL,
    `responsibleId` MEDIUMTEXT NULL,
    `technicianId` MEDIUMTEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'AKTIF',
    `note` MEDIUMTEXT NULL,
    `cancelReason` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `MaintenanceContract_contractNo_key`(`contractNo`),
    INDEX `MaintenanceContract_customerId_idx`(`customerId`),
    INDEX `MaintenanceContract_nextDueAt_idx`(`nextDueAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `MaintenanceContractDevice` (
    `id` VARCHAR(191) NOT NULL,
    `contractId` VARCHAR(191) NOT NULL,
    `deviceId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `MaintenanceContractDevice_contractId_deviceId_key`(`contractId`, `deviceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PurchaseOrder` (
    `id` VARCHAR(191) NOT NULL,
    `docNo` VARCHAR(191) NOT NULL,
    `supplierId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `deliveryDate` DATETIME(3) NULL,
    `warehouseId` MEDIUMTEXT NULL,
    `projectId` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'ACIK',
    `note` MEDIUMTEXT NULL,
    `cancelReason` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PurchaseOrder_docNo_key`(`docNo`),
    INDEX `PurchaseOrder_supplierId_idx`(`supplierId`),
    INDEX `PurchaseOrder_projectId_idx`(`projectId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `PurchaseOrderLine` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL DEFAULT 0,
    `productId` MEDIUMTEXT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `unit` MEDIUMTEXT NULL,
    `quantity` DECIMAL(14, 3) NOT NULL,
    `unitPrice` DECIMAL(14, 4) NOT NULL,
    `vatRate` INTEGER NOT NULL DEFAULT 20,
    `discountPct` DECIMAL(6, 2) NOT NULL DEFAULT 0,
    `receivedQty` DECIMAL(14, 3) NOT NULL DEFAULT 0,

    INDEX `PurchaseOrderLine_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Department` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `sort` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Department_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `Employee` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NULL,
    `firstName` MEDIUMTEXT NOT NULL,
    `lastName` MEDIUMTEXT NOT NULL,
    `userId` VARCHAR(191) NULL,
    `departmentId` VARCHAR(191) NULL,
    `title` MEDIUMTEXT NULL,
    `branchId` MEDIUMTEXT NULL,
    `phone` MEDIUMTEXT NULL,
    `mobile` MEDIUMTEXT NULL,
    `email` MEDIUMTEXT NULL,
    `address` MEDIUMTEXT NULL,
    `emergencyName` MEDIUMTEXT NULL,
    `emergencyPhone` MEDIUMTEXT NULL,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `bankName` MEDIUMTEXT NULL,
    `iban` MEDIUMTEXT NULL,
    `photoUrl` MEDIUMTEXT NULL,
    `tcNo` MEDIUMTEXT NULL,
    `birthDate` DATETIME(3) NULL,
    `birthPlace` MEDIUMTEXT NULL,
    `sgkNo` MEDIUMTEXT NULL,
    `bloodType` MEDIUMTEXT NULL,
    `educationLevel` MEDIUMTEXT NULL,
    `driverLicense` MEDIUMTEXT NULL,
    `employmentType` MEDIUMTEXT NULL,
    `annualLeaveDays` DECIMAL(5, 1) NOT NULL DEFAULT 14,
    `leaveCarryOver` DECIMAL(5, 1) NOT NULL DEFAULT 0,
    `note` MEDIUMTEXT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Employee_code_key`(`code`),
    UNIQUE INDEX `Employee_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `EmployeeSalary` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `salaryType` VARCHAR(191) NOT NULL DEFAULT 'NET',
    `employerCost` DECIMAL(14, 2) NULL,
    `validFrom` DATETIME(3) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `EmployeeSalary_employeeId_validFrom_idx`(`employeeId`, `validFrom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `EmployeeMovement` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `type` MEDIUMTEXT NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `period` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(14, 2) NOT NULL,
    `hours` DECIMAL(7, 2) NULL,
    `hourlyRate` DECIMAL(14, 2) NULL,
    `source` MEDIUMTEXT NULL,
    `note` MEDIUMTEXT NULL,
    `createdById` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `EmployeeMovement_employeeId_date_idx`(`employeeId`, `date`),
    INDEX `EmployeeMovement_period_idx`(`period`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `LeaveRecord` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `type` MEDIUMTEXT NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `days` DECIMAL(5, 1) NOT NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LeaveRecord_employeeId_startDate_idx`(`employeeId`, `startDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `AssetAssignment` (
    `id` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `name` MEDIUMTEXT NOT NULL,
    `serialNo` MEDIUMTEXT NULL,
    `productId` MEDIUMTEXT NULL,
    `givenAt` DATETIME(3) NOT NULL,
    `returnedAt` DATETIME(3) NULL,
    `note` MEDIUMTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AssetAssignment_employeeId_idx`(`employeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- CreateTable
CREATE TABLE `OfflineOp` (
    `id` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `kind` MEDIUMTEXT NOT NULL,
    `status` MEDIUMTEXT NOT NULL,
    `message` MEDIUMTEXT NULL,
    `entityId` MEDIUMTEXT NULL,
    `path` MEDIUMTEXT NULL,
    `doneAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `OfflineOp_clientId_key`(`clientId`),
    INDEX `OfflineOp_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_turkish_ci;

-- AddForeignKey
ALTER TABLE `Branch` ADD CONSTRAINT `Branch_managerId_fkey` FOREIGN KEY (`managerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RolePermission` ADD CONSTRAINT `RolePermission_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserPermission` ADD CONSTRAINT `UserPermission_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `Branch`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PushSubscription` ADD CONSTRAINT `PushSubscription_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Customer` ADD CONSTRAINT `Customer_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Customer` ADD CONSTRAINT `Customer_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `CustomerGroup`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Customer` ADD CONSTRAINT `Customer_midGroupId_fkey` FOREIGN KEY (`midGroupId`) REFERENCES `CustomerGroup`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Customer` ADD CONSTRAINT `Customer_subGroupId_fkey` FOREIGN KEY (`subGroupId`) REFERENCES `CustomerGroup`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerGroup` ADD CONSTRAINT `CustomerGroup_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `CustomerGroup`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerContact` ADD CONSTRAINT `CustomerContact_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CariReconciliation` ADD CONSTRAINT `CariReconciliation_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AccountMovement` ADD CONSTRAINT `AccountMovement_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerAddress` ADD CONSTRAINT `CustomerAddress_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerDevice` ADD CONSTRAINT `CustomerDevice_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DeviceComponent` ADD CONSTRAINT `DeviceComponent_deviceId_fkey` FOREIGN KEY (`deviceId`) REFERENCES `CustomerDevice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerNote` ADD CONSTRAINT `CustomerNote_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerNote` ADD CONSTRAINT `CustomerNote_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `Unit`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `Category`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_brandId_fkey` FOREIGN KEY (`brandId`) REFERENCES `Brand`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_addressId_fkey` FOREIGN KEY (`addressId`) REFERENCES `CustomerAddress`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_customerDeviceId_fkey` FOREIGN KEY (`customerDeviceId`) REFERENCES `CustomerDevice`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `Service`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_technicianId_fkey` FOREIGN KEY (`technicianId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_sellerId_fkey` FOREIGN KEY (`sellerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_rentalId_fkey` FOREIGN KEY (`rentalId`) REFERENCES `RentalContract`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_receivedById_fkey` FOREIGN KEY (`receivedById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_deliveredById_fkey` FOREIGN KEY (`deliveredById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrder` ADD CONSTRAINT `WorkOrder_maintenanceContractId_fkey` FOREIGN KEY (`maintenanceContractId`) REFERENCES `MaintenanceContract`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderExternal` ADD CONSTRAINT `WorkOrderExternal_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderExternal` ADD CONSTRAINT `WorkOrderExternal_supplierId_fkey` FOREIGN KEY (`supplierId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderExternal` ADD CONSTRAINT `WorkOrderExternal_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderItem` ADD CONSTRAINT `WorkOrderItem_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderPhoto` ADD CONSTRAINT `WorkOrderPhoto_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderEvent` ADD CONSTRAINT `WorkOrderEvent_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WorkOrderEvent` ADD CONSTRAINT `WorkOrderEvent_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cashbox` ADD CONSTRAINT `Cashbox_technicianId_fkey` FOREIGN KEY (`technicianId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cashbox` ADD CONSTRAINT `Cashbox_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BankAccount` ADD CONSTRAINT `BankAccount_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `BankAccount`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CardTransaction` ADD CONSTRAINT `CardTransaction_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BankLoan` ADD CONSTRAINT `BankLoan_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BankLoanInstallment` ADD CONSTRAINT `BankLoanInstallment_loanId_fkey` FOREIGN KEY (`loanId`) REFERENCES `BankLoan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PosDevice` ADD CONSTRAINT `PosDevice_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PosRate` ADD CONSTRAINT `PosRate_posDeviceId_fkey` FOREIGN KEY (`posDeviceId`) REFERENCES `PosDevice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashMovement` ADD CONSTRAINT `CashMovement_cashboxId_fkey` FOREIGN KEY (`cashboxId`) REFERENCES `Cashbox`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashMovement` ADD CONSTRAINT `CashMovement_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashMovement` ADD CONSTRAINT `CashMovement_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashMovement` ADD CONSTRAINT `CashMovement_costCenterId_fkey` FOREIGN KEY (`costCenterId`) REFERENCES `CostCenter`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashPeriod` ADD CONSTRAINT `CashPeriod_cashboxId_fkey` FOREIGN KEY (`cashboxId`) REFERENCES `Cashbox`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_saleId_fkey` FOREIGN KEY (`saleId`) REFERENCES `Sale`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentLink` ADD CONSTRAINT `PaymentLink_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentAttempt` ADD CONSTRAINT `PaymentAttempt_linkId_fkey` FOREIGN KEY (`linkId`) REFERENCES `PaymentLink`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Earning` ADD CONSTRAINT `Earning_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Earning` ADD CONSTRAINT `Earning_workOrderId_fkey` FOREIGN KEY (`workOrderId`) REFERENCES `WorkOrder`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EarningLine` ADD CONSTRAINT `EarningLine_earningId_fkey` FOREIGN KEY (`earningId`) REFERENCES `Earning`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerItem` ADD CONSTRAINT `LedgerItem_costCenterId_fkey` FOREIGN KEY (`costCenterId`) REFERENCES `CostCenter`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerItem` ADD CONSTRAINT `LedgerItem_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `LedgerCategory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerItem` ADD CONSTRAINT `LedgerItem_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerBudget` ADD CONSTRAINT `LedgerBudget_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `LedgerCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerAllocation` ADD CONSTRAINT `LedgerAllocation_ledgerItemId_fkey` FOREIGN KEY (`ledgerItemId`) REFERENCES `LedgerItem`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LedgerAllocation` ADD CONSTRAINT `LedgerAllocation_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PartnerSettlement` ADD CONSTRAINT `PartnerSettlement_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Warehouse` ADD CONSTRAINT `Warehouse_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `Branch`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Warehouse` ADD CONSTRAINT `Warehouse_vanOwnerId_fkey` FOREIGN KEY (`vanOwnerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Warehouse` ADD CONSTRAINT `Warehouse_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `Partner`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Warehouse` ADD CONSTRAINT `Warehouse_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockLevel` ADD CONSTRAINT `StockLevel_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockLevel` ADD CONSTRAINT `StockLevel_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockMovement` ADD CONSTRAINT `StockMovement_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockMovement` ADD CONSTRAINT `StockMovement_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockMovement` ADD CONSTRAINT `StockMovement_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Sale` ADD CONSTRAINT `Sale_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Sale` ADD CONSTRAINT `Sale_sellerId_fkey` FOREIGN KEY (`sellerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SaleLine` ADD CONSTRAINT `SaleLine_saleId_fkey` FOREIGN KEY (`saleId`) REFERENCES `Sale`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SaleLine` ADD CONSTRAINT `SaleLine_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quote` ADD CONSTRAINT `Quote_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Quote` ADD CONSTRAINT `Quote_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PriceListLine` ADD CONSTRAINT `PriceListLine_priceListId_fkey` FOREIGN KEY (`priceListId`) REFERENCES `PriceList`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PriceListLine` ADD CONSTRAINT `PriceListLine_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SalesOrder` ADD CONSTRAINT `SalesOrder_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SalesOrder` ADD CONSTRAINT `SalesOrder_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `Quote`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SalesOrderLine` ADD CONSTRAINT `SalesOrderLine_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `SalesOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuoteLine` ADD CONSTRAINT `QuoteLine_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `Quote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RentalContract` ADD CONSTRAINT `RentalContract_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RentalPayment` ADD CONSTRAINT `RentalPayment_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `RentalContract`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RentalInstallment` ADD CONSTRAINT `RentalInstallment_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `RentalContract`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Project` ADD CONSTRAINT `Project_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Project` ADD CONSTRAINT `Project_managerId_fkey` FOREIGN KEY (`managerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectBudgetLine` ADD CONSTRAINT `ProjectBudgetLine_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectPhase` ADD CONSTRAINT `ProjectPhase_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectProgressBill` ADD CONSTRAINT `ProjectProgressBill_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectItem` ADD CONSTRAINT `ProjectItem_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectItem` ADD CONSTRAINT `ProjectItem_phaseId_fkey` FOREIGN KEY (`phaseId`) REFERENCES `ProjectPhase`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectCollection` ADD CONSTRAINT `ProjectCollection_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectCollection` ADD CONSTRAINT `ProjectCollection_progressBillId_fkey` FOREIGN KEY (`progressBillId`) REFERENCES `ProjectProgressBill`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceReminder` ADD CONSTRAINT `MaintenanceReminder_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceReminder` ADD CONSTRAINT `MaintenanceReminder_addressId_fkey` FOREIGN KEY (`addressId`) REFERENCES `CustomerAddress`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceReminder` ADD CONSTRAINT `MaintenanceReminder_deviceId_fkey` FOREIGN KEY (`deviceId`) REFERENCES `CustomerDevice`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceReminder` ADD CONSTRAINT `MaintenanceReminder_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `MaintenanceContract`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceCallNote` ADD CONSTRAINT `MaintenanceCallNote_reminderId_fkey` FOREIGN KEY (`reminderId`) REFERENCES `MaintenanceReminder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Reminder` ADD CONSTRAINT `Reminder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TaskActivity` ADD CONSTRAINT `TaskActivity_taskId_fkey` FOREIGN KEY (`taskId`) REFERENCES `Task`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lead` ADD CONSTRAINT `Lead_listId_fkey` FOREIGN KEY (`listId`) REFERENCES `LeadList`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeadActivity` ADD CONSTRAINT `LeadActivity_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `Lead`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invoice` ADD CONSTRAINT `Invoice_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invoice` ADD CONSTRAINT `Invoice_ledgerCategoryId_fkey` FOREIGN KEY (`ledgerCategoryId`) REFERENCES `LedgerCategory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceLine` ADD CONSTRAINT `InvoiceLine_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `Invoice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Call` ADD CONSTRAINT `Call_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LocationPing` ADD CONSTRAINT `LocationPing_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LoginOtp` ADD CONSTRAINT `LoginOtp_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Recipe` ADD CONSTRAINT `Recipe_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Recipe` ADD CONSTRAINT `Recipe_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Recipe` ADD CONSTRAINT `Recipe_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecipeLine` ADD CONSTRAINT `RecipeLine_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecipeLine` ADD CONSTRAINT `RecipeLine_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecipeLine` ADD CONSTRAINT `RecipeLine_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `Service`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RecipeLine` ADD CONSTRAINT `RecipeLine_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_cancelledById_fkey` FOREIGN KEY (`cancelledById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Production` ADD CONSTRAINT `Production_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductionLine` ADD CONSTRAINT `ProductionLine_productionId_fkey` FOREIGN KEY (`productionId`) REFERENCES `Production`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductionLine` ADD CONSTRAINT `ProductionLine_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductionLine` ADD CONSTRAINT `ProductionLine_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `Service`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductionLine` ADD CONSTRAINT `ProductionLine_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cheque` ADD CONSTRAINT `Cheque_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cheque` ADD CONSTRAINT `Cheque_endorseeId_fkey` FOREIGN KEY (`endorseeId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cheque` ADD CONSTRAINT `Cheque_bordroId_fkey` FOREIGN KEY (`bordroId`) REFERENCES `ChequeBordro`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cheque` ADD CONSTRAINT `Cheque_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cheque` ADD CONSTRAINT `Cheque_chequeBookId_fkey` FOREIGN KEY (`chequeBookId`) REFERENCES `ChequeBook`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeMovement` ADD CONSTRAINT `ChequeMovement_chequeId_fkey` FOREIGN KEY (`chequeId`) REFERENCES `Cheque`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeMovement` ADD CONSTRAINT `ChequeMovement_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeMovement` ADD CONSTRAINT `ChequeMovement_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeMovement` ADD CONSTRAINT `ChequeMovement_cashboxId_fkey` FOREIGN KEY (`cashboxId`) REFERENCES `Cashbox`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeMovement` ADD CONSTRAINT `ChequeMovement_bordroId_fkey` FOREIGN KEY (`bordroId`) REFERENCES `ChequeBordro`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeBordro` ADD CONSTRAINT `ChequeBordro_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChequeBook` ADD CONSTRAINT `ChequeBook_bankAccountId_fkey` FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccount`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductLocation` ADD CONSTRAINT `ProductLocation_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductLocation` ADD CONSTRAINT `ProductLocation_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockSerial` ADD CONSTRAINT `StockSerial_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockSerialMove` ADD CONSTRAINT `StockSerialMove_serialId_fkey` FOREIGN KEY (`serialId`) REFERENCES `StockSerial`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockReservation` ADD CONSTRAINT `StockReservation_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockCount` ADD CONSTRAINT `StockCount_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockCountLine` ADD CONSTRAINT `StockCountLine_countId_fkey` FOREIGN KEY (`countId`) REFERENCES `StockCount`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductPriceLog` ADD CONSTRAINT `ProductPriceLog_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_toWarehouseId_fkey` FOREIGN KEY (`toWarehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_salesOrderId_fkey` FOREIGN KEY (`salesOrderId`) REFERENCES `SalesOrder`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Waybill` ADD CONSTRAINT `Waybill_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WaybillLine` ADD CONSTRAINT `WaybillLine_waybillId_fkey` FOREIGN KEY (`waybillId`) REFERENCES `Waybill`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WaybillPhoto` ADD CONSTRAINT `WaybillPhoto_waybillId_fkey` FOREIGN KEY (`waybillId`) REFERENCES `Waybill`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceContract` ADD CONSTRAINT `MaintenanceContract_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceContractDevice` ADD CONSTRAINT `MaintenanceContractDevice_contractId_fkey` FOREIGN KEY (`contractId`) REFERENCES `MaintenanceContract`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaintenanceContractDevice` ADD CONSTRAINT `MaintenanceContractDevice_deviceId_fkey` FOREIGN KEY (`deviceId`) REFERENCES `CustomerDevice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseOrder` ADD CONSTRAINT `PurchaseOrder_supplierId_fkey` FOREIGN KEY (`supplierId`) REFERENCES `Customer`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseOrder` ADD CONSTRAINT `PurchaseOrder_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseOrderLine` ADD CONSTRAINT `PurchaseOrderLine_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `PurchaseOrder`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Employee` ADD CONSTRAINT `Employee_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Employee` ADD CONSTRAINT `Employee_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `Department`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EmployeeSalary` ADD CONSTRAINT `EmployeeSalary_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `Employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EmployeeMovement` ADD CONSTRAINT `EmployeeMovement_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `Employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LeaveRecord` ADD CONSTRAINT `LeaveRecord_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `Employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AssetAssignment` ADD CONSTRAINT `AssetAssignment_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `Employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

