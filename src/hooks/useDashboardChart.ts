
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

export function useDashboardChart() {
    const [data, setData] = useState([]);
  
  const socketRef = useRef<WebSocket | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      ws = new WebSocket(`${API_URL.replace(/^http/, "ws")}/ws/realtime-dashboard`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connecté !");
        ws.send("getLaneStatus");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data); // Peut être un tableau ou un objet

          setData(data);
         
              return data;

          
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

  return { data };
}
