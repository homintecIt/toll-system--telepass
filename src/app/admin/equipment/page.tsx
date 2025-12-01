"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Camera, 
  Shield, 
  Printer, 
  CreditCard, 
  Radio, 
  Monitor, 
  Phone,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  WifiOff,
  Wrench,
  RefreshCw,
  Search,
  ArrowLeft,
  LayoutDashboard
} from 'lucide-react';
import { equipmentService, equipmentTypes } from '@/services/equipmentService';
import { Equipment, LaneEquipmentStatus, EquipmentIncident, EquipmentType } from '@/types/equipment';
import { ThemeToggle } from '@/components/ThemeToggle';

const getEquipmentIcon = (type: EquipmentType) => {
  const icons = {
    camera: Camera,
    barrier: Shield,
    printer: Printer,
    payment_terminal: CreditCard,
    sensor: Radio,
    display: Monitor,
    intercom: Phone
  };
  return icons[type] || Activity;
};

const getStatusColor = (status: string) => {
  const colors = {
    operational: 'bg-green-500 dark:bg-green-600',
    warning: 'bg-yellow-500 dark:bg-yellow-600',
    error: 'bg-red-500 dark:bg-red-600',
    offline: 'bg-gray-500 dark:bg-gray-600',
    maintenance: 'bg-blue-500 dark:bg-blue-600',
    degraded: 'bg-orange-500 dark:bg-orange-600'
  };
  return colors[status as keyof typeof colors] || 'bg-gray-500';
};

const getStatusBadge = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    operational: 'default',
    warning: 'secondary',
    error: 'destructive',
    offline: 'outline',
    degraded: 'destructive'
  };
  
  const labels = {
    operational: 'Opérationnel',
    warning: 'Attention',
    error: 'Erreur',
    offline: 'Hors ligne',
    maintenance: 'Maintenance',
    degraded: 'Dégradé'
  };
  
  return (
    <Badge variant={variants[status] || 'outline'}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  );
};

const getSeverityBadge = (severity: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    critical: 'destructive',
    high: 'destructive',
    medium: 'secondary',
    low: 'outline'
  };
  
  return (
    <Badge variant={variants[severity] || 'outline'}>
      {severity.charAt(0).toUpperCase() + severity.slice(1)}
    </Badge>
  );
};

export default function EquipmentMonitoringPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <EquipmentMonitoringContent />
    </ProtectedRoute>
  );
}

function EquipmentMonitoringContent() {
  const router = useRouter();
  const [laneStatuses, setLaneStatuses] = useState<LaneEquipmentStatus[]>([]);
  const [incidents, setIncidents] = useState<EquipmentIncident[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadData();
    
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    // Simulate real-time updates every 10 seconds
    const dataInterval = setInterval(() => {
      equipmentService.simulateStatusChange();
      loadData();
    }, 10000);
    
    return () => {
      clearInterval(timeInterval);
      clearInterval(dataInterval);
    };
  }, []);

  const loadData = () => {
    setLaneStatuses(equipmentService.getLaneEquipmentStatus());
    setIncidents(equipmentService.getAllIncidents());
  };

  const handleRefresh = () => {
    loadData();
  };

  const filteredLaneStatuses = laneStatuses.filter(lane => {
    if (filterStatus !== 'all' && lane.laneStatus !== filterStatus) return false;
    if (searchTerm) {
      return lane.laneName.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const getFilteredEquipment = (equipment: Equipment[]) => {
    return equipment.filter(eq => {
      if (filterStatus !== 'all' && eq.status !== filterStatus) return false;
      if (filterType !== 'all' && eq.type !== filterType) return false;
      if (searchTerm && !eq.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  };

  const totalEquipment = laneStatuses.reduce((sum, lane) => sum + lane.equipmentCount, 0);
  const totalOperational = laneStatuses.reduce((sum, lane) => sum + lane.operationalCount, 0);
  const totalWarning = laneStatuses.reduce((sum, lane) => sum + lane.warningCount, 0);
  const totalError = laneStatuses.reduce((sum, lane) => sum + lane.errorCount, 0);
  const totalOffline = laneStatuses.reduce((sum, lane) => sum + lane.offlineCount, 0);
  const openIncidents = incidents.filter(inc => inc.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Activity className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Monitoring des Équipements</h1>
                <p className="text-sm text-muted-foreground">
                  Surveillance en temps réel de tous les équipements par voie
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Heure</p>
                <p className="font-mono font-semibold">{currentTime.toLocaleTimeString('fr-FR')}</p>
              </div>
              <ThemeToggle />
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Global Statistics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Équipements</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalEquipment}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opérationnel</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-500">{totalOperational}</div>
              <p className="text-xs text-muted-foreground">
                {((totalOperational / totalEquipment) * 100).toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attention</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-500">{totalWarning}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Erreur</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-500">{totalError}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hors ligne</CardTitle>
              <WifiOff className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">{totalOffline}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Incidents ouverts</CardTitle>
              <Wrench className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-500">{openIncidents}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher un équipement..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="operational">Opérationnel</SelectItem>
                  <SelectItem value="warning">Attention</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                  <SelectItem value="offline">Hors ligne</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {equipmentTypes.map(type => (
                    <SelectItem key={type.type} value={type.type}>{type.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="details">Détails par voie</TabsTrigger>
            <TabsTrigger value="incidents">Incidents ({openIncidents})</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredLaneStatuses.map(lane => (
                <Card 
                  key={lane.laneId}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{lane.laneName}</CardTitle>
                      {getStatusBadge(lane.laneStatus)}
                    </div>
                    <CardDescription>
                      {lane.equipmentCount} équipements
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Status Distribution */}
                      <div className="flex gap-1 h-2 rounded-full overflow-hidden">
                        {lane.operationalCount > 0 && (
                          <div 
                            className="bg-green-500" 
                            style={{ width: `${(lane.operationalCount / lane.equipmentCount) * 100}%` }}
                          />
                        )}
                        {lane.warningCount > 0 && (
                          <div 
                            className="bg-yellow-500" 
                            style={{ width: `${(lane.warningCount / lane.equipmentCount) * 100}%` }}
                          />
                        )}
                        {lane.errorCount > 0 && (
                          <div 
                            className="bg-red-500" 
                            style={{ width: `${(lane.errorCount / lane.equipmentCount) * 100}%` }}
                          />
                        )}
                        {lane.offlineCount > 0 && (
                          <div 
                            className="bg-gray-500" 
                            style={{ width: `${(lane.offlineCount / lane.equipmentCount) * 100}%` }}
                          />
                        )}
                      </div>

                      {/* Status Counts */}
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-500" />
                          <span className="text-muted-foreground">Opérationnel: {lane.operationalCount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-yellow-500" />
                          <span className="text-muted-foreground">Attention: {lane.warningCount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-500" />
                          <span className="text-muted-foreground">Erreur: {lane.errorCount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-gray-500" />
                          <span className="text-muted-foreground">Hors ligne: {lane.offlineCount}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4">
            {filteredLaneStatuses.map(lane => {
              const filteredEquipment = getFilteredEquipment(lane.equipment);
              if (filteredEquipment.length === 0 && (filterStatus !== 'all' || filterType !== 'all' || searchTerm)) {
                return null;
              }

              return (
                <Card key={lane.laneId}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{lane.laneName}</CardTitle>
                        <CardDescription>
                          {filteredEquipment.length} équipement(s) affiché(s)
                        </CardDescription>
                      </div>
                      {getStatusBadge(lane.laneStatus)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {filteredEquipment.map(equipment => {
                        const Icon = getEquipmentIcon(equipment.type);
                        return (
                          <Card key={equipment.id} className="relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-1 h-full ${getStatusColor(equipment.status)}`} />
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-lg ${getStatusColor(equipment.status)} bg-opacity-10`}>
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <CardTitle className="text-base">{equipment.name}</CardTitle>
                                    <CardDescription className="text-xs">{equipment.model}</CardDescription>
                                  </div>
                                </div>
                                {getStatusBadge(equipment.status)}
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Disponibilité:</span>
                                <span className="font-medium">{equipment.uptime.toFixed(1)}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Erreurs (30j):</span>
                                <span className="font-medium">{equipment.errorCount}</span>
                              </div>
                              {equipment.temperature && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Température:</span>
                                  <span className="font-medium">{equipment.temperature.toFixed(1)}°C</span>
                                </div>
                              )}
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Dernier contrôle:</span>
                                <span>{new Date(equipment.lastCheck).toLocaleTimeString('fr-FR')}</span>
                              </div>
                              {equipment.details && (
                                <div className="pt-2 border-t">
                                  <p className="text-xs text-muted-foreground">{equipment.details}</p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          {/* Incidents Tab */}
          <TabsContent value="incidents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Incidents récents</CardTitle>
                <CardDescription>Liste des incidents signalés sur les équipements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {incidents.map(incident => (
                    <Card key={incident.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-base">
                              {incident.equipmentName} - Voie {incident.laneId}
                            </CardTitle>
                            <CardDescription>{incident.description}</CardDescription>
                          </div>
                          <div className="flex gap-2">
                            {getSeverityBadge(incident.severity)}
                            <Badge variant={incident.status === 'resolved' ? 'default' : 'destructive'}>
                              {incident.status === 'open' ? 'Ouvert' : 
                               incident.status === 'in_progress' ? 'En cours' : 'Résolu'}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-muted-foreground">Signalé par:</span>
                            <p className="font-medium">{incident.reportedBy}</p>
                          </div>
                          {incident.assignedTo && (
                            <div>
                              <span className="text-muted-foreground">Assigné à:</span>
                              <p className="font-medium">{incident.assignedTo}</p>
                            </div>
                          )}
                          <div>
                            <span className="text-muted-foreground">Date:</span>
                            <p className="font-medium">
                              {new Date(incident.reportedAt).toLocaleString('fr-FR')}
                            </p>
                          </div>
                          {incident.resolvedAt && (
                            <div>
                              <span className="text-muted-foreground">Résolu le:</span>
                              <p className="font-medium">
                                {new Date(incident.resolvedAt).toLocaleString('fr-FR')}
                              </p>
                            </div>
                          )}
                        </div>
                        {incident.resolution && (
                          <div className="pt-2 border-t">
                            <span className="text-muted-foreground">Résolution:</span>
                            <p className="font-medium">{incident.resolution}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}