import { useEffect, useRef, useState } from "react";

interface ServerConfig {
    urlServer?: string;
}

interface WebSocketMessage extends Event {
    data: string;
}

export function useServerStatus(config: ServerConfig): boolean {
    const [isUp, setIsUp] = useState<boolean>(false);
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!config?.urlServer) return  ;

        const connect = (): void => {
            const serverSocketUrl = config.urlServer!.replace(/^http/, "ws");
            socketRef.current = new WebSocket(`${serverSocketUrl}/ws-status`);

            socketRef.current.onmessage = (event: MessageEvent): void => {
                setIsUp(event.data === "SERVER_UP");
            };

            socketRef.current.onclose = (): void => {
                setIsUp(false);
                setTimeout(connect, 5000);
            };

            socketRef.current.onerror = (): void => {
                setIsUp(false);
            };
        };

        connect();

        return () => {
            if (socketRef.current) socketRef.current.close();
        };
    }, [config?.urlServer]);

    return isUp;
}
