-- stok-garanti (2026-12-22)
-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "warranty" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "warrantyUntil" TIMESTAMP(3);
