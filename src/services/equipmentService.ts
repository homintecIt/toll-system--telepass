import { Equipment, EquipmentIncident, LaneEquipmentStatus, EquipmentType, EquipmentStatus } from '@/types/equipment';

// Mock data for equipment
const equipmentTypes: { type: EquipmentType; name: string; icon: string }[] = [
  { type: 'camera', name: 'Caméra', icon: '📹' },
  { type: 'barrier', name: 'Barrière', icon: '🚧' },
  { type: 'printer', name: 'Imprimante', icon: '🖨️' },
  { type: 'payment_terminal', name: 'Terminal de paiement', icon: '💳' },
  { type: 'sensor', name: 'Capteur', icon: '📡' },
  { type: 'display', name: 'Affichage', icon: '🖥️' },
  { type: 'intercom', name: 'Interphone', icon: '📞' }
];

const generateMockEquipment = (): Equipment[] => {
  const equipment: Equipment[] = [];
  const lanes = [1, 2, 3, 4, 5, 6];
  
  lanes.forEach(laneId => {
    // Each lane has standard equipment
    const laneEquipment: { type: EquipmentType; name: string }[] = [
      { type: 'camera', name: 'Caméra entrée' },
      { type: 'camera', name: 'Caméra lecture plaque' },
      { type: 'barrier', name: 'Barrière principale' },
      { type: 'printer', name: 'Imprimante tickets' },
      { type: 'payment_terminal', name: 'TPE principal' },
      { type: 'sensor', name: 'Capteur présence véhicule' },
      { type: 'sensor', name: 'Capteur boucle magnétique' },
      { type: 'display', name: 'Afficheur montant' },
      { type: 'intercom', name: 'Interphone assistance' }
    ];
    
    laneEquipment.forEach((eq, index) => {
      const statusOptions: EquipmentStatus[] = ['operational', 'warning', 'error', 'offline'];
      const weights = laneId === 3 ? [0.5, 0.2, 0.2, 0.1] : [0.8, 0.1, 0.05, 0.05];
      const status = statusOptions[Math.floor(Math.random() * 100) < weights[0] * 100 ? 0 : 
                                    Math.floor(Math.random() * 100) < (weights[0] + weights[1]) * 100 ? 1 :
                                    Math.floor(Math.random() * 100) < (weights[0] + weights[1] + weights[2]) * 100 ? 2 : 3];
      
      equipment.push({
        id: `eq-${laneId}-${index}`,
        laneId,
        name: eq.name,
        type: eq.type,
        status,
        model: `${eq.type.toUpperCase()}-${Math.floor(Math.random() * 900) + 100}`,
        serialNumber: `SN${laneId}${index}${Math.floor(Math.random() * 10000)}`,
        lastCheck: new Date(Date.now() - Math.random() * 3600000),
        lastMaintenanceDate: new Date(Date.now() - Math.random() * 30 * 24 * 3600000),
        nextMaintenanceDate: new Date(Date.now() + Math.random() * 60 * 24 * 3600000),
        uptime: status === 'operational' ? 95 + Math.random() * 5 :
                status === 'warning' ? 80 + Math.random() * 15 :
                status === 'error' ? 50 + Math.random() * 30 :
                Math.random() * 50,
        errorCount: status === 'operational' ? Math.floor(Math.random() * 3) :
                    status === 'warning' ? Math.floor(Math.random() * 10) + 3 :
                    status === 'error' ? Math.floor(Math.random() * 20) + 10 :
                    Math.floor(Math.random() * 50) + 20,
        temperature: 20 + Math.random() * 40,
        cpuUsage: Math.random() * 100,
        memoryUsage: Math.random() * 100,
        details: status !== 'operational' ? getStatusDetails(status) : undefined
      });
    });
  });
  
  return equipment;
};

const getStatusDetails = (status: EquipmentStatus): string => {
  const details: Record<EquipmentStatus, string[]> = {
    operational: ['Fonctionne normalement'],
    warning: [
      'Température élevée détectée',
      'Utilisation mémoire > 80%',
      'Maintenance recommandée',
      'Signal faible'
    ],
    error: [
      'Erreur de communication',
      'Dysfonctionnement matériel',
      'Erreur de calibration',
      'Panne partielle'
    ],
    offline: [
      'Équipement hors ligne',
      'Pas de réponse',
      'Alimentation coupée'
    ],
    maintenance: ['En cours de maintenance']
  };
  
  const options = details[status];
  return options[Math.floor(Math.random() * options.length)];
};

const generateMockIncidents = (): EquipmentIncident[] => {
  return [
    {
      id: 'inc-1',
      equipmentId: 'eq-3-2',
      laneId: 3,
      equipmentName: 'Barrière principale',
      type: 'barrier',
      severity: 'critical',
      description: 'La barrière ne se lève pas après paiement',
      status: 'in_progress',
      reportedAt: new Date(Date.now() - 1800000),
      reportedBy: 'Caissier Voie 3',
      assignedTo: 'Technicien A'
    },
    {
      id: 'inc-2',
      equipmentId: 'eq-3-0',
      laneId: 3,
      equipmentName: 'Caméra entrée',
      type: 'camera',
      severity: 'high',
      description: 'Image floue, difficulté à lire les plaques',
      status: 'open',
      reportedAt: new Date(Date.now() - 3600000),
      reportedBy: 'Superviseur'
    },
    {
      id: 'inc-3',
      equipmentId: 'eq-5-3',
      laneId: 5,
      equipmentName: 'Imprimante tickets',
      type: 'printer',
      severity: 'medium',
      description: 'Bourrage papier fréquent',
      status: 'open',
      reportedAt: new Date(Date.now() - 7200000),
      reportedBy: 'Caissier Voie 5'
    },
    {
      id: 'inc-4',
      equipmentId: 'eq-1-4',
      laneId: 1,
      equipmentName: 'TPE principal',
      type: 'payment_terminal',
      severity: 'low',
      description: 'Lenteur lors des transactions',
      status: 'resolved',
      reportedAt: new Date(Date.now() - 86400000),
      resolvedAt: new Date(Date.now() - 3600000),
      reportedBy: 'Caissier Voie 1',
      assignedTo: 'Technicien B',
      resolution: 'Redémarrage du terminal effectué'
    }
  ];
};

class EquipmentService {
  private equipment: Equipment[] = [];
  private incidents: EquipmentIncident[] = [];
  
  constructor() {
    this.equipment = generateMockEquipment();
    this.incidents = generateMockIncidents();
  }
  
  getAllEquipment(): Equipment[] {
    return this.equipment;
  }
  
  getEquipmentByLane(laneId: number): Equipment[] {
    return this.equipment.filter(eq => eq.laneId === laneId);
  }
  
  getEquipmentById(id: string): Equipment | undefined {
    return this.equipment.find(eq => eq.id === id);
  }
  
  getLaneEquipmentStatus(): LaneEquipmentStatus[] {
    const lanes = [1, 2, 3, 4, 5, 6];
    
    return lanes.map(laneId => {
      const laneEquipment = this.getEquipmentByLane(laneId);
      const operationalCount = laneEquipment.filter(eq => eq.status === 'operational').length;
      const warningCount = laneEquipment.filter(eq => eq.status === 'warning').length;
      const errorCount = laneEquipment.filter(eq => eq.status === 'error').length;
      const offlineCount = laneEquipment.filter(eq => eq.status === 'offline').length;
      
      let laneStatus: 'operational' | 'degraded' | 'offline' = 'operational';
      if (offlineCount > 0 || errorCount >= 2) {
        laneStatus = 'offline';
      } else if (errorCount > 0 || warningCount >= 2) {
        laneStatus = 'degraded';
      }
      
      return {
        laneId,
        laneName: `Voie ${laneId}`,
        laneStatus,
        equipmentCount: laneEquipment.length,
        operationalCount,
        warningCount,
        errorCount,
        offlineCount,
        equipment: laneEquipment
      };
    });
  }
  
  getAllIncidents(): EquipmentIncident[] {
    return this.incidents;
  }
  
  getOpenIncidents(): EquipmentIncident[] {
    return this.incidents.filter(inc => inc.status !== 'resolved');
  }
  
  getIncidentsByLane(laneId: number): EquipmentIncident[] {
    return this.incidents.filter(inc => inc.laneId === laneId);
  }
  
  updateEquipmentStatus(id: string, status: EquipmentStatus): void {
    const equipment = this.equipment.find(eq => eq.id === id);
    if (equipment) {
      equipment.status = status;
      equipment.lastCheck = new Date();
    }
  }
  
  // Simulate real-time updates
  simulateStatusChange(): void {
    const randomEquipment = this.equipment[Math.floor(Math.random() * this.equipment.length)];
    const statuses: EquipmentStatus[] = ['operational', 'warning', 'error'];
    randomEquipment.status = statuses[Math.floor(Math.random() * statuses.length)];
    randomEquipment.lastCheck = new Date();
  }
}

export const equipmentService = new EquipmentService();
export { equipmentTypes };
