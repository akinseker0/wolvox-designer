-- personel-kart (2026-12-17)
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "birthDate" TIMESTAMP(3),
ADD COLUMN     "birthPlace" TEXT,
ADD COLUMN     "bloodType" TEXT,
ADD COLUMN     "driverLicense" TEXT,
ADD COLUMN     "educationLevel" TEXT,
ADD COLUMN     "employmentType" TEXT,
ADD COLUMN     "photoUrl" TEXT,
ADD COLUMN     "sgkNo" TEXT,
ADD COLUMN     "tcNo" TEXT;
