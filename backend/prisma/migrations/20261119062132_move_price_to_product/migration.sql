/*
  Warnings:

  - You are about to drop the column `packagePrice` on the `departure_dates` table. All the data in the column will be lost.
  - Added the required column `packagePrice` to the `products` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "departure_dates" DROP COLUMN "packagePrice";

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "packagePrice" DECIMAL(10,2) NOT NULL;
