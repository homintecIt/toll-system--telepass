-- CreateTable
CREATE TABLE "LocalTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "laneId" TEXT,
    "cassierId" TEXT,
    "sessionId" TEXT,
    "vacationId" TEXT,
    "categoryId" TEXT,
    "amount" REAL,
    "paymentMethod" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL,
    "synced" BOOLEAN NOT NULL DEFAULT false
);
