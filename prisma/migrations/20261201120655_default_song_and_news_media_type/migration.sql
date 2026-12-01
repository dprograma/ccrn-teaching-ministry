-- CreateEnum
CREATE TYPE "NewsMediaType" AS ENUM ('PHOTO', 'VIDEO');

-- AlterTable
ALTER TABLE "SelahEntry" ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "NewsPhoto" ADD COLUMN     "type" "NewsMediaType" NOT NULL DEFAULT 'PHOTO';

-- CreateIndex
CREATE INDEX "SelahEntry_isDefault_idx" ON "SelahEntry"("isDefault");

