-- AlterTable
ALTER TABLE "products" ADD COLUMN     "isQuickGetaway" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "offerPrice" DECIMAL(10,2);
