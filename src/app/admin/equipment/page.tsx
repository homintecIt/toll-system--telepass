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
  LayoutDashboard,
  LogOut,
  Computer
} from 'lucide-react';
import { equipmentService, equipmentTypes } from '@/services/equipmentService';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from '@/components/LanguageSelector';
import { hardwareService } from '@/services/apiService';
import { EquipmentIncident, EquipmentType, Hardware, LaneStatusStats, MonitoringData } from '@/types';
import { set } from 'lodash';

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
  const { t } = useLanguage();
  const router = useRouter();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      online: 'default',
      warning: 'secondary',
      error: 'destructive',
      offline: 'destructive',
      degraded: 'destructive'
    };
    
    const labels = {
      online: t('online'),
      warning: t('warningLabel'),
      error: t('error'),
      offline: t('offline'),
      maintenance: t('maintenance'),
      degraded: t('degradedLabel')
    };
    
    return (
      <Badge variant={variants[status] || 'outline'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    );
  };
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


  const laneStatuses = Object.values(laneStatusStats || {});      
  
  const filteredLaneStatuses = laneStatuses.filter(lane => {
    if (filterStatus !== 'all' && lane.laneStatus !== filterStatus) return false;
    if (searchTerm) {
      return lane.laneName.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const getFilteredEquipment = (equipment: Hardware[]) => {
    return equipment.filter(eq => {
      if (filterStatus !== 'all' && eq.status !== filterStatus) return false;
      if (filterType !== 'all' && eq.type !== filterType) return false;
      if (searchTerm && !eq.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  };

  //const totalEquipment = monitoringData?.total?? 0;
  //const totalOperational = monitoringData?.online?? 0;
  //const totalOffline = monitoringData?.offline?? 0;
  //const totalWarning = monitoringData?.warning?? 0;
  //const totalError = monitoringData?.error?? 0;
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
                <h1 className="text-2xl font-bold">{t('equipmentMonitoringLabel')}</h1>
                <p className="text-sm text-muted-foreground">
                  {t('equipmentMonitoringDescription')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
              <p className="text-xs text-muted-foreground">
                {t('connectedAsLabel')}
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {displayName}
              </p>
            </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{t('time')}</p>
                <p className="font-mono font-semibold">{currentTime.toLocaleTimeString('fr-FR')}</p>
              </div>
              <ThemeToggle />
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t('refresh')}
              </Button>
               <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                {t('logout')}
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
              <CardTitle className="text-sm font-medium">{t('totalEquipment')}</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{monitoringData?.total?? 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('operationalLabel')}</CardTitle>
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

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('warningLabel')}</CardTitle>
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

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('error')}</CardTitle>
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

          <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('offline')}</CardTitle>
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

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('openIncidents')}</CardTitle>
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
                    placeholder={t('searchEquipment')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allStatuses')}</SelectItem>
                  <SelectItem value="online">{t('operationalLabel')}</SelectItem>
                  <SelectItem value="warning">{t('warningLabel')}</SelectItem>
                  <SelectItem value="error">{t('error')}</SelectItem>
                  <SelectItem value="offline">{t('offline')}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t('type')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allTypes')}</SelectItem>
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
            <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
            <TabsTrigger value="details">{t('detailsByLane')}</TabsTrigger>
            <TabsTrigger value="incidents">{t('incidents')} ({openIncidents})</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
         {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

              {/* Convertit lanes (Record) → tableau */}
              {Object.values(laneStatusStats || {}).map(lane => {
                
                const online = lane.byStatus.online ?? 0;
                const warning = lane.byStatus.warning ?? 0;
                const error = lane.byStatus.error ?? 0;
                const offline = lane.byStatus.offline ?? 0;
                const total = lane.total || 1;

                return (
                  <Card 
                    key={lane.laneId}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>{t('lane')}: {lane.laneName}</CardTitle>
                        {getStatusBadge(lane.laneStatus)}
                      </div>
                      <CardDescription>
                        {t('totalEquipmentLane')}: {lane.total}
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
                            <span className="text-muted-foreground">{t('operationalCount')}: {online}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                            <span className="text-muted-foreground">{t('warningCount')}: {warning}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-muted-foreground">{t('errorCount')}: {error}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-muted-foreground">{t('offlineCount')}: {offline}</span>
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>
                );
              })}

            </div>
          </TabsContent>


          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4">
            {Object.values(laneStatusStats || {}).map(lane => {
           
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
                <Card key={lane.laneId} className="space-y-4" >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{lane.laneName}</CardTitle>
                        <CardDescription>
                          {lane.total} {t('totalEquipmentLane')} affiché(s)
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
                                    <CardDescription className="text-xs"> IP: {equipment.ip}</CardDescription>
                                  </div>
                                </div>
                                {getStatusBadge(equipment.status)}
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('state')}:</span>
                                <span className="font-medium">{ equipment.status}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('errors30Days')}:</span>
                                <span className="font-medium">{equipment.errorCount}</span>
                              </div>
                              {equipment.temperature && (
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">{t('temperature')}:</span>
                                  <span className="font-medium">{/* equipment.temperature.toFixed(1) */0}°C</span>
                                </div>
                              )}
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{t('lastUpdateLabel')}:</span>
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
            })}
          </TabsContent>

          {/* Incidents Tab */}
          <TabsContent value="incidents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('recentIncidents')}</CardTitle>
                <CardDescription>{t('incidentList')}</CardDescription>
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
                              {incident.status === 'open' ? t('open') : 
                               incident.status === 'in_progress' ? t('inProgress') : t('resolved')}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-muted-foreground">{t('reportedBy')}:</span>
                            <p className="font-medium">{incident.reportedBy}</p>
                          </div>
                          {incident.assignedTo && (
                            <div>
                              <span className="text-muted-foreground">{t('assignedTo')}:</span>
                              <p className="font-medium">{incident.assignedTo}</p>
                            </div>
                          )}
                          <div>
                            <span className="text-muted-foreground">{t('date')}:</span>
                            <p className="font-medium">
                              {new Date(incident.reportedAt).toLocaleString('fr-FR')}
                            </p>
                          </div>
                          {incident.resolvedAt && (
                            <div>
                              <span className="text-muted-foreground">{t('resolvedOn')}:</span>
                              <p className="font-medium">
                                {new Date(incident.resolvedAt).toLocaleString('fr-FR')}
                              </p>
                            </div>
                          )}
                        </div>
                        {incident.resolution && (
                          <div className="pt-2 border-t">
                            <span className="text-muted-foreground">{t('resolution')}:</span>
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