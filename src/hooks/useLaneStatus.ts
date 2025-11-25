import { Lane } from "@/types";
import { useEffect, useState, useRef } from "react";

export interface LaneStatus {
  laneId: string;
  lane: Lane;
  status: string;
  currentCashier?: { fullName: string };
  todayRevenue: number;
  todayTransactions: number;
  lastTransaction?: string;
}

export function useLaneStatus() {
  const [statuses, setStatuses] = useState<LaneStatus[]>([]);
  const socketRef = useRef<WebSocket | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      ws = new WebSocket(`${API_URL.replace(/^http/, "ws")}/ws/lane-status`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connecté !");
        ws.send("getLaneStatus");
      };

      ws.onmessage = (event) => {
        try {
          const data: LaneStatus | LaneStatus[] = JSON.parse(event.data); // Peut être un tableau ou un objet

          if (Array.isArray(data)) {
            // Si on reçoit un tableau de statuts, on trie par lane.name
            const sortedStatuses = data.sort((a, b) => {
              if (a.lane.name < b.lane.name) return -1;
              if (a.lane.name > b.lane.name) return 1;
              return 0;
            });
            setStatuses(sortedStatuses); // Mise à jour des statuts triés
          } else {
            // Si on reçoit un seul objet (mise à jour de statut)
            setStatuses((prevStatuses) => {
              // Trouver l'index du statut existant à mettre à jour
              const updatedStatuses = prevStatuses.filter((status) => status.laneId !== data.laneId);
              updatedStatuses.push(data); // Ajouter la nouvelle mise à jour (ou l'ajouter à la fin)

              // Tri des statuts après la mise à jour
              const sortedStatuses = updatedStatuses.sort((a, b) => {
                if (a.lane.name < b.lane.name) return -1;
                if (a.lane.name > b.lane.name) return 1;
                return 0;
              });

              return sortedStatuses;
            });
          }
        } catch (err) {
          console.error("Erreur JSON WebSocket:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket fermé, reconnexion dans 3s...");
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => console.error("WebSocket erreur:", err);
    };

    connect();

    return () => {
      ws.close();
      clearTimeout(reconnectTimer);
    };
  }, []);

  // Fonction pour demander un rafraîchissement manuel
  const refresh = () => {
    socketRef.current?.send("getLaneStatus");
  };

  return { statuses, refresh };
}
