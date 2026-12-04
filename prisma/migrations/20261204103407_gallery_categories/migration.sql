-- AlterTable
ALTER TABLE "NewsPhoto" ADD COLUMN     "categoryId" TEXT;

-- CreateTable
CREATE TABLE "GalleryCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GalleryCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GalleryCategory_slug_key" ON "GalleryCategory"("slug");

-- CreateIndex
CREATE INDEX "GalleryCategory_position_idx" ON "GalleryCategory"("position");

-- CreateIndex
CREATE INDEX "NewsPhoto_categoryId_position_idx" ON "NewsPhoto"("categoryId", "position");

-- AddForeignKey
ALTER TABLE "NewsPhoto" ADD CONSTRAINT "NewsPhoto_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "GalleryCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

