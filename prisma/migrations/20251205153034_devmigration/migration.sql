-- CreateTable
CREATE TABLE "LocalTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "laneId" TEXT NOT NULL,
    "cashierId" TEXT NOT NULL,
    "vacationId" TEXT NOT NULL,
    "vehicleCategoryId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "plateNumber" TEXT,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "synced" BOOLEAN NOT NULL DEFAULT false
);
