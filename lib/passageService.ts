import { SafePassageStore } from "./syncStore";

interface Passage {
  // Add the expected properties of a passage here
  // For example:
  // id?: string;
  // timestamp: Date;
  // vehicleId: string;
  // laneId: string;
  // Add other relevant fields based on your application's needs
  [key: string]: any; // Temporary any to make it work, should be replaced with actual types
}

export async function savePassage(passage: Passage) {
  // si online, tente un envoi direct
  if (navigator.onLine) {
    try {
      const res = await fetch("/api/sync/passages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passage),
      });
      if (res.ok) return { synced: true };
    } catch (e) {
      // fallback to local
    }
  }

  // offline ou échec -> store local
  const id = await SafePassageStore.addPending(passage);
  return { synced: false, id };
}
