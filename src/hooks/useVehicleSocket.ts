// Dans un fichier comme vehicleSocketService.ts ou vehicleSocketHook.ts dans votre projet Next.js
import { VehicleDetections } from '@/types';
import { useEffect, useRef, useState } from 'react';
import { delayWhen, Observable, retryWhen, tap, timer, Subject, takeUntil } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

// Types (adaptez selon vos modèles)
interface Vehicle {
  // Définissez votre interface Vehicle ici
  vehicleType: string;
  // autres propriétés...
}

interface Config {
  urlAvcc: string;
  // autres propriétés de config...
}

// Fonctions utilitaires (adaptez selon vos helpers)
const storageHelper = {
  local: {
    get: (key: string): Config | null => {
      if (typeof window !== 'undefined') {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      }
      return null;
    }
  }
};

const configData = 'avcc'; // Remplacez par votre clé

// Hook personnalisé pour gérer le WebSocket
export function useVehicleSocket() {
  const [vehicleStream, setVehicleStream] = useState<Observable<VehicleDetections> | null>(null);
  const socketRef = useRef<WebSocketSubject<any> | null>(null);
  const connectionRef = useRef<Observable<any> | null>(null);
  const retriesRef = useRef(0);
  const maxRetries = 5;
  const retryDelay = 3000;
  const destroy$ = useRef(new Subject<void>());

  const config = storageHelper.local.get(configData);

  const getWebSocketUrl = (): string => {
    /* if (!config?.urlAvcc) {
      throw new Error('Configuration URL manquante');
    } */
   // const serverSocketUrl = config.urlAvcc.replace(/^http/, 'ws');
    return `ws://192.168.188.9:8085/api/vehicle-classifications`;
  };

  const connect = (): void => {
    try {
      socketRef.current = webSocket({
        url: getWebSocketUrl(),
        openObserver: {
          next: () => {
            console.log('Connexion WebSocket établie vehicule');
            retriesRef.current = 0;
          }
        },
        closeObserver: {
          next: () => {
            console.log('Connexion WebSocket fermée');
            retryConnection();
          }
        }
      });

      connectionRef.current = socketRef.current.asObservable().pipe(
        retryWhen(errors => errors.pipe(
          tap(err => console.log('Erreur WebSocket:', err)),
          delayWhen(() => timer(retryDelay))
        )),
        takeUntil(destroy$.current) // Ajouté pour permettre la destruction propre
      );

      setVehicleStream(connectionRef.current as Observable<VehicleDetections>);
    } catch (e) {
      console.error('Erreur d\'initialisation WebSocket:', e);
      retryConnection();
    }
  };

  const retryConnection = (): void => {
    if (retriesRef.current < maxRetries) {
      retriesRef.current++;
      console.log(`Tentative de reconnexion ${retriesRef.current}/${maxRetries}`);
      setTimeout(() => connect(), retryDelay);
    } else {
      console.error('Nombre maximum de tentatives atteint');
    }
  };

  useEffect(() => {
    // Connexion initiale (seulement côté client)
    if (typeof window !== 'undefined') {
      connect();  
    }

    // Nettoyage lors du démontage
    return () => {
      destroy$.current.next();
      destroy$.current.complete();
      socketRef.current?.complete();
    };
  }, []);

  return vehicleStream;
}
 