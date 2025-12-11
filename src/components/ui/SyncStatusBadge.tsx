"use client";

import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { SafePassageStore } from "../../../lib/syncStore";

export default function SyncStatusBadge() {
  const [pending, setPending] = useState(0);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const load = async () => {
      const items = await SafePassageStore.getPending();
      setPending(items.length);
    };
    load();

    window.addEventListener("online", () => setOnline(true));
    window.addEventListener("offline", () => setOnline(false));
  }, []);

  if (!online)
    return <Badge variant="destructive">Hors ligne</Badge>;

  if (pending > 0)
    return <Badge variant="warning">{pending} en attente</Badge>;

  return <Badge variant="default">Synchronisé</Badge>;
}
