import { openDB } from "idb";

export const DB_NAME = "tollPassageDB";
export const DB_VERSION = 1;

export const getDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("pendingPassages")) {
        db.createObjectStore("pendingPassages", {
          keyPath: "id",
          autoIncrement: true,
        });
      }
      if (!db.objectStoreNames.contains("backup")) {
        db.createObjectStore("backup");
      }
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta");
      }
    },
  });
};
