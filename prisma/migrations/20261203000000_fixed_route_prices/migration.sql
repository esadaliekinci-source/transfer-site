-- Fixed route prices replace the distance-based pricing.

-- AlterTable
ALTER TABLE "Vehicle" DROP COLUMN "basePrice",
DROP COLUMN "pricePerKm",
DROP COLUMN "minimumPrice";

-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "fromLat",
DROP COLUMN "fromLng",
DROP COLUMN "toLat",
DROP COLUMN "toLng",
DROP COLUMN "distanceKm",
DROP COLUMN "durationSeconds";

-- CreateTable
CREATE TABLE "Destination" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoutePrice" (
    "id" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "price" INTEGER NOT NULL,

    CONSTRAINT "RoutePrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Destination_name_key" ON "Destination"("name");

-- CreateIndex
CREATE INDEX "RoutePrice_vehicleId_idx" ON "RoutePrice"("vehicleId");

-- CreateIndex
CREATE UNIQUE INDEX "RoutePrice_destinationId_vehicleId_key" ON "RoutePrice"("destinationId", "vehicleId");

-- AddForeignKey
ALTER TABLE "RoutePrice" ADD CONSTRAINT "RoutePrice_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutePrice" ADD CONSTRAINT "RoutePrice_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
