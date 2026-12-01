-- CreateTable
CREATE TABLE "product_photos" (
    "id" TEXT NOT NULL,
    "photo1" TEXT NOT NULL,
    "photo2" TEXT NOT NULL,
    "photo3" TEXT NOT NULL,
    "photo4" TEXT,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_photos_productId_key" ON "product_photos"("productId");

-- AddForeignKey
ALTER TABLE "product_photos" ADD CONSTRAINT "product_photos_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
