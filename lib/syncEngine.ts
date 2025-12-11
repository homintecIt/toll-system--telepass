import { useServerStatus } from "@/hooks/useServerStatus";
import { SafePassageStore } from "./syncStore";

interface PendingPassage {
  id: number | string;
  data: any; // You might want to replace 'any' with a more specific type
  retries: number;
  createdAt?: number;
  [key: string]: any; // For any additional properties
}

const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

const MAX_RETRIES = 10;

 

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

export const syncEngine = async (isServerUp: boolean) => {
  const pending = await SafePassageStore.getPending();
  if (!pending || pending.length === 0) return;

  for (const item of pending) {
    // if offline, abort early

    if (!isServerUp) {
    console.log('Server is down, skipping sync');
    return;
  }

    try {
      const payload = item.data;
      // optionally strip heavy image and upload separately (see below)
      const response = await fetch(`${API_URL}/api/passages/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await SafePassageStore.deletePending(item.id);
      } else {
        // non-200: increase retry count
        await handleRetry(item);
      }
    } catch (err) {
      // network error -> schedule retry later
      await handleRetry(item);
      return; // stop processing further items now
    }
  }
}

async function handleRetry(item: PendingPassage) {
  item.retries = (item.retries || 0) + 1;
  if (item.retries >= MAX_RETRIES) {
    // optionally move to "dead letter" or keep for manual inspection
    console.warn("Max retries reached for passage", item.id);
    // keep it but stop increasing retries further
  } else {
    // save updated retry count
    await SafePassageStore.updatePending(item);
    // delay before next attempt (exponential backoff)
    const delay = Math.min(60000, 1000 * Math.pow(2, item.retries)); // max 60s
    await sleep(delay);
  }
}
