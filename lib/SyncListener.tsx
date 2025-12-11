"use client";

import { useEffect } from "react";
import { syncEngine } from "./syncEngine";
import { SafePassageStore } from "./syncStore";
import { useServerStatus } from "@/hooks/useServerStatus";

export default function SyncListener() {

   const config = {
    urlServer: "http://localhost:8080", // ou récupéré du storage etc.
  };
    const isServerUp = useServerStatus(config); 
  useEffect(() => {
    const runSync = () => syncEngine(isServerUp);

    window.addEventListener("online", runSync);

    const interval = setInterval(runSync, 10000); // every 10s

    console.log("SyncListener mounted");
    // On load: restore backup and try sync if pending
    SafePassageStore.restoreBackup().then((b) => {
      if (b?.pending?.length > 0) {
        console.log("Restore pending passages from backup, starting sync");
        runSync();
      }
    });

    return () => {
      window.removeEventListener("online", runSync);
      clearInterval(interval);
    };
  }, [isServerUp]);

  return null;
}
