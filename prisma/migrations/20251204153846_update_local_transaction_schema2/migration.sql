/*
  Warnings:

  - You are about to drop the column `sessionId` on the `LocalTransaction` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LocalTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "laneId" TEXT NOT NULL,
    "cashierId" TEXT NOT NULL,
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
INSERT INTO "new_LocalTransaction" ("amount", "cashierId", "id", "laneId", "mode", "paymentMethod", "plateNumber", "status", "synced", "timestamp", "vacationId", "vehicleCategoryId") SELECT "amount", "cashierId", "id", "laneId", "mode", "paymentMethod", "plateNumber", "status", "synced", "timestamp", "vacationId", "vehicleCategoryId" FROM "LocalTransaction";
DROP TABLE "LocalTransaction";
ALTER TABLE "new_LocalTransaction" RENAME TO "LocalTransaction";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
