/*
  Warnings:

  - You are about to drop the `locations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_locations` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "locations" DROP CONSTRAINT "locations_parentId_fkey";

-- DropForeignKey
ALTER TABLE "product_locations" DROP CONSTRAINT "product_locations_locationId_fkey";

-- DropForeignKey
ALTER TABLE "product_locations" DROP CONSTRAINT "product_locations_productId_fkey";

-- DropTable
DROP TABLE "locations";

-- DropTable
DROP TABLE "product_locations";

-- DropEnum
DROP TYPE "LocationType";

-- CreateTable
CREATE TABLE "states" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "image" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "stateId" TEXT NOT NULL,
    "image" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tourist_spots" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "image" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tourist_spots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_states" (
    "productId" TEXT NOT NULL,
    "stateId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "product_states_pkey" PRIMARY KEY ("productId","stateId")
);

-- CreateTable
CREATE TABLE "product_cities" (
    "productId" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "product_cities_pkey" PRIMARY KEY ("productId","cityId")
);

-- CreateTable
CREATE TABLE "product_tourist_spots" (
    "productId" TEXT NOT NULL,
    "touristSpotId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_tourist_spots_pkey" PRIMARY KEY ("productId","touristSpotId")
);

-- CreateIndex
CREATE UNIQUE INDEX "states_name_key" ON "states"("name");

-- CreateIndex
CREATE UNIQUE INDEX "states_slug_key" ON "states"("slug");

-- CreateIndex
CREATE INDEX "cities_stateId_idx" ON "cities"("stateId");

-- CreateIndex
CREATE UNIQUE INDEX "cities_stateId_slug_key" ON "cities"("stateId", "slug");

-- CreateIndex
CREATE INDEX "tourist_spots_cityId_idx" ON "tourist_spots"("cityId");

-- CreateIndex
CREATE UNIQUE INDEX "tourist_spots_cityId_slug_key" ON "tourist_spots"("cityId", "slug");

-- CreateIndex
CREATE INDEX "product_states_stateId_idx" ON "product_states"("stateId");

-- CreateIndex
CREATE INDEX "product_cities_cityId_idx" ON "product_cities"("cityId");

-- CreateIndex
CREATE INDEX "product_tourist_spots_touristSpotId_idx" ON "product_tourist_spots"("touristSpotId");

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "states"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tourist_spots" ADD CONSTRAINT "tourist_spots_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_states" ADD CONSTRAINT "product_states_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_states" ADD CONSTRAINT "product_states_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "states"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_cities" ADD CONSTRAINT "product_cities_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_cities" ADD CONSTRAINT "product_cities_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_tourist_spots" ADD CONSTRAINT "product_tourist_spots_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_tourist_spots" ADD CONSTRAINT "product_tourist_spots_touristSpotId_fkey" FOREIGN KEY ("touristSpotId") REFERENCES "tourist_spots"("id") ON DELETE CASCADE ON UPDATE CASCADE;
