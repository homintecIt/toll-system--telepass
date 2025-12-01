export type EquipmentType = 'camera' | 'barrier' | 'printer' | 'payment_terminal' | 'sensor' | 'display' | 'intercom';

export type EquipmentStatus = 'operational' | 'warning' | 'error' | 'offline' | 'maintenance';

export interface Equipment {
  id: string;
  laneId: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  model: string;
  serialNumber: string;
  lastCheck: Date;
  lastMaintenanceDate: Date;
  nextMaintenanceDate: Date;
  uptime: number; // percentage
  errorCount: number;
  details?: string;
  temperature?: number;
  cpuUsage?: number;
  memoryUsage?: number;
}

export interface EquipmentIncident {
  id: string;
  equipmentId: string;
  laneId: number;
  equipmentName: string;
  type: EquipmentType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  reportedAt: Date;
  resolvedAt?: Date;
  reportedBy: string;
  assignedTo?: string;
  resolution?: string;
}

export interface LaneEquipmentStatus {
  laneId: number;
  laneName: string;
  laneStatus: 'operational' | 'degraded' | 'offline';
  equipmentCount: number;
  operationalCount: number;
  warningCount: number;
  errorCount: number;
  offlineCount: number;
  equipment: Equipment[];
}
