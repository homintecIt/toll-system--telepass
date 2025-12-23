"use client";

import { useState, useEffect, useRef } from 'react';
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
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
  RefreshCw,
  Search,
  LogOut,
  Computer
} from 'lucide-react';
import { equipmentService, equipmentTypes } from '@/services/equipmentService';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { EquipmentIncident, EquipmentType, Hardware, LaneStatusStats, MonitoringData } from '@/types';
import { AdminTopBar } from '@/components/admin/AdminTopBar';

const getEquipmentIcon = (type: EquipmentType) => {
  const icons = {
    computer: Computer,
    camera: Camera,
    barrier: Shield,
    printer: Printer,
    autres: Activity
    
  };
  return icons[type] || Activity;
};

const getStatusColor = (status: string) => {
  const colors = {
    online: 'bg-green-500 dark:bg-green-600',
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
    online: 'default',
    warning: 'secondary',
    error: 'destructive',
    offline: 'destructive',
    degraded: 'destructive'
  };
  
  const labels = {
    online: 'En ligne',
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
  const [incidents, setIncidents] = useState<EquipmentIncident[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [currentTime, setCurrentTime] = useState(new Date());
  const { user, logout } = useAuth();
  const displayName = user?.fullName || user?.email || "Utilisateur";
  const [monitoringData, setMonitoringData] = useState<MonitoringData>();
  const [hardwareDevices, setHardwareDevices] = useState<Hardware[]>();
  const [laneStatusStats, setLaneStatusStats] = useState<Record<string, LaneStatusStats>>();

  const socketRef = useRef<WebSocket | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";
  useEffect(() => {
  //  loadData();
    
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    // Simulate real-time updates every 10 seconds
    const dataInterval = setInterval(() => {
      equipmentService.simulateStatusChange();
     // loadData();
    }, 10000);
    
    return () => {
      clearInterval(timeInterval);
      clearInterval(dataInterval);
    };
  }, []);

/*   const loadData = async () => {
  const data = await hardwareService.getMonitoringStats();
  console.log('Monitoring Stats:', data);
  setStats(data);
    setLaneStatuses(equipmentService.getLaneEquipmentStatus());
    setIncidents(equipmentService.getAllIncidents());
  };*/

  const handleRefresh = () => {
   // loadData();
  };


  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };
useEffect(() => {
  let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      const ws = new WebSocket(`${API_URL.replace(/^http/, "ws")}/ws/hardware-monitor`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connecté !");
        //ws.send("getHardwareStatus");
      };

      ws.onmessage = (event) => {
        try {

          const monitoringData: MonitoringData = JSON.parse(event.data);
          setMonitoringData(monitoringData);
          setHardwareDevices(monitoringData.devices);
          setLaneStatusStats(monitoringData.lanes);
          console.log("monitoring data  via WebSocket :", monitoringData);
        } catch (err) {
          console.error("Erreur JSON WebSocket:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket fermé, reconnexion dans 3s...");
        reconnectTimer = setTimeout(connect, 5000);
      };

      ws.onerror = (err) => console.error("WebSocket erreur:", err);
    };

    connect();

    return () => {
      socketRef.current?.close();
      clearTimeout(reconnectTimer);
    };
}, []);


  //const totalEquipment = monitoringData?.total?? 0;
  //const totalOperational = monitoringData?.online?? 0;
  //const totalOffline = monitoringData?.offline?? 0;
  //const totalWarning = monitoringData?.warning?? 0;
  //const totalError = monitoringData?.error?? 0;
  const openIncidents = incidents.filter(inc => inc.status !== 'resolved').length;

  const lanes = Object.values(laneStatusStats || {});
  const isConnected = Boolean(monitoringData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Monitoring des Équipements"
        subtitle={`Surveillance en temps réel • ${currentTime.toLocaleTimeString('fr-FR')}`}
        icon={Activity}
        showBackButton
       
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28 space-y-6">
        {/* Global Statistics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Équipements</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{monitoringData?.total?? 0}</div>
            </CardContent>
          </Card>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opérationnel</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-500">{monitoringData?.online ?? 0}</div>
              <p className="text-xs text-muted-foreground">
                {(
                  ((monitoringData?.total ?? 0) > 0)
                    ? ((monitoringData?.online ?? 0) / (monitoringData?.total ?? 1) * 100)
                    : 0
                ).toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attention</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-500">{monitoringData?.warning?? 0}</div>
               <p className="text-xs text-muted-foreground">
                {(
                  ((monitoringData?.total ?? 0) > 0)
                    ? ((monitoringData?.warning ?? 0) / (monitoringData?.total ?? 1) * 100)
                    : 0
                ).toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Erreur</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-500">{monitoringData?.error?? 0}</div>
                <p className="text-xs text-muted-foreground">
                {(
                  ((monitoringData?.total ?? 0) > 0)
                    ? ((monitoringData?.error ?? 0) / (monitoringData?.total ?? 1) * 100)
                    : 0
                ).toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hors ligne</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>           
             <CardContent>
              <div className="text-2xl font-bold text-gray-600 dark:text-red-400">{monitoringData?.offline ?? 0}</div>
              <p className="text-xs text-muted-foreground">
                {(
                  ((monitoringData?.total ?? 0) > 0)
                    ? ((monitoringData?.offline ?? 0) / (monitoringData?.total ?? 1) * 100)
                    : 0
                ).toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher un équipement..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 bg-white/60 dark:bg-gray-950/20 border-gray-200/80 dark:border-gray-700"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px] bg-white/60 dark:bg-gray-950/20 border-gray-200/80 dark:border-gray-700">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="online">Opérationnel</SelectItem>
                  <SelectItem value="warning">Attention</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                  <SelectItem value="offline">Hors ligne</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px] bg-white/60 dark:bg-gray-950/20 border-gray-200/80 dark:border-gray-700">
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
          <TabsList className="bg-white/60 dark:bg-gray-900/40 border border-gray-200/70 dark:border-gray-800/80">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="details">Détails par voie</TabsTrigger>
            <TabsTrigger value="incidents">Incidents ({openIncidents})</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
         {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {!isConnected ? (
              <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Connexion au monitoring en cours…
                </CardContent>
              </Card>
            ) : lanes.length === 0 ? (
              <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Aucune voie disponible.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {lanes.map(lane => {
                
                const online = lane.byStatus.online ?? 0;
                const warning = lane.byStatus.warning ?? 0;
                const error = lane.byStatus.error ?? 0;
                const offline = lane.byStatus.offline ?? 0;
                const total = lane.total || 1;

                return (
                  <Card 
                    key={lane.laneId}
                    className="cursor-pointer border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Voie : {lane.laneName}</CardTitle>
                        {getStatusBadge(lane.laneStatus)}
                      </div>
                      <CardDescription>
                        Total équipements : {lane.total}
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      <div className="space-y-3">

                        {/* Barre de distribution */}
                        <div className="flex gap-1 h-2 rounded-full overflow-hidden">
                          {online > 0 && (
                            <div 
                              className="bg-green-500" 
                              style={{ width: `${(online / total) * 100}%` }}
                            />
                          )}
                          {warning > 0 && (
                            <div 
                              className="bg-yellow-500" 
                              style={{ width: `${(warning / total) * 100}%` }}
                            />
                          )}
                          {error > 0 && (
                            <div 
                              className="bg-red-500" 
                              style={{ width: `${(error / total) * 100}%` }}
                            />
                          )}
                          {offline > 0 && (
                            <div 
                              className="bg-red-500" 
                              style={{ width: `${(offline / total) * 100}%` }}
                            />
                          )}
                        </div>

                        {/* Valeurs du statut */}
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span className="text-muted-foreground">Opérationnel: {online}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                            <span className="text-muted-foreground">Attention: {warning}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-muted-foreground">Erreur: {error}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-muted-foreground">Hors ligne: {offline}</span>
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>
                );
                })}
              </div>
            )}
          </TabsContent>


          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4">
            {!isConnected ? (
              <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Connexion au monitoring en cours…
                </CardContent>
              </Card>
            ) : lanes.length === 0 ? (
              <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Aucune voie disponible.
                </CardContent>
              </Card>
            ) : (
              lanes.map(lane => {
           
             const filteredEquipment = lane.equipment
                      .filter(e => {
                        const matchesSearch =
                          searchTerm.trim().length === 0 ||
                          e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.ip.toLowerCase().includes(searchTerm.toLowerCase());

                        const matchesStatus =
                          filterStatus === "all" || e.status === filterStatus;

                        const matchesType =
                          filterType === "all" || e.type === filterType;

                        return matchesSearch && matchesStatus && matchesType;
                      });


              return (
                <Card key={lane.laneId} className="space-y-4 border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm" >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{lane.laneName}</CardTitle>
                        <CardDescription>
                          {lane.total} équipement(s) affiché(s)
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
                          <Card key={equipment.id} className="relative overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 backdrop-blur-sm">
                            <div className={`absolute top-0 left-0 w-1 h-full ${getStatusColor(equipment.status)}`} />
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-lg ${getStatusColor(equipment.status)} bg-opacity-10`}>
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <CardTitle className="text-base">{equipment.name}</CardTitle>
                                    <CardDescription className="text-xs"> IP: {equipment.ip}</CardDescription>
                                  </div>
                                </div>
                                {getStatusBadge(equipment.status)}
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Etat:</span>
                                <span className="font-medium">{ equipment.status}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Erreurs (30j):</span>
                                <span className="font-medium">{equipment.errorCount}</span>
                              </div>
                              {equipment.temperature && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Température:</span>
                                  <span className="font-medium">{/* equipment.temperature.toFixed(1) */0}°C</span>
                                </div>
                              )}
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Dernier mise à jour:</span>
                                <span>{new Date(equipment.updatedAt).toLocaleString('fr-FR')}</span>
                              </div>
                              
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
              })
            )}
          </TabsContent>

          {/* Incidents Tab */}
          <TabsContent value="incidents" className="space-y-4">
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Incidents récents</CardTitle>
                <CardDescription>Liste des incidents signalés sur les équipements</CardDescription>
              </CardHeader>
              <CardContent>
                {incidents.length === 0 ? (
                  <div className="py-10 text-center text-muted-foreground">
                    Aucun incident à afficher.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {incidents.map(incident => (
                    <Card key={incident.id} className="border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 backdrop-blur-sm">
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
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}