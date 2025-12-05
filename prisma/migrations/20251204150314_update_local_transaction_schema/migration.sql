/*
  Warnings:

  - Made the column `amount` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `cashierId` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `laneId` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `sessionId` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vacationId` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vehicleCategoryId` on table `LocalTransaction` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LocalTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "laneId" TEXT NOT NULL,
    "cashierId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "vacationId" TEXT NOT NULL,
    "vehicleCategoryId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL,
    "synced" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_LocalTransaction" ("amount", "cashierId", "id", "laneId", "mode", "paymentMethod", "plateNumber", "sessionId", "status", "synced", "timestamp", "vacationId", "vehicleCategoryId") SELECT "amount", "cashierId", "id", "laneId", "mode", "paymentMethod", "plateNumber", "sessionId", "status", "synced", "timestamp", "vacationId", "vehicleCategoryId" FROM "LocalTransaction";
DROP TABLE "LocalTransaction";
ALTER TABLE "new_LocalTransaction" RENAME TO "LocalTransaction";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
