
import { getDB } from "./indexedDB";

export const SafePassageStore = {
  async addPending(passage: any) {
    const db = await getDB();
    const id = await db.add("pendingPassages", {
      data: passage,
      createdAt: Date.now(),
      retries: 0,
    });
    // update backup snapshot after each change
    await db.put("backup", await this.exportBackup(), "latest");
    return id;
  },

  async getPending() {
    const db = await getDB();
    return db.getAll("pendingPassages");
  },

  async deletePending(id: number) {
    const db = await getDB();
    const res = await db.delete("pendingPassages", id);
    await db.put("backup", await this.exportBackup(), "latest");
    return res;
  },

  async updatePending(item: any) {
    const db = await getDB();
    return db.put("pendingPassages", item);
  },

  async exportBackup() {
    const db = await getDB();
    const pending = await db.getAll("pendingPassages");
    return { timestamp: Date.now(), pending };
  },

  async restoreBackup() {
    const db = await getDB();
    return db.get("backup", "latest");
  }
};
