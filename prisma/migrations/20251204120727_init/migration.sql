/*
  Warnings:

  - You are about to drop the column `cassierId` on the `LocalTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `categoryId` on the `LocalTransaction` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LocalTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "laneId" TEXT,
    "cashierId" TEXT,
    "sessionId" TEXT,
    "vacationId" TEXT,
    "vehicleCategoryId" TEXT,
    "amount" REAL,
    "paymentMethod" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL,
    "synced" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_LocalTransaction" ("amount", "id", "laneId", "mode", "paymentMethod", "plateNumber", "sessionId", "status", "synced", "timestamp", "vacationId") SELECT "amount", "id", "laneId", "mode", "paymentMethod", "plateNumber", "sessionId", "status", "synced", "timestamp", "vacationId" FROM "LocalTransaction";
DROP TABLE "LocalTransaction";
ALTER TABLE "new_LocalTransaction" RENAME TO "LocalTransaction";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
