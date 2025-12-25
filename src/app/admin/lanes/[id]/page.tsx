'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertCircle, Clock, CheckCircle, XCircle, AlertTriangle, Route, DollarSign, Activity, Users, MapPin, Wrench, History, FileWarning } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { laneService } from '@/services/apiService';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

type LaneStatus = 'online' | 'offline' | 'maintenance' | 'error';

interface LaneDetails {
  id: string;
  name: string;
  status: LaneStatus;
  lastActive: string;
  todayRevenue: number;
  todayTransactions: number;
  currentCashier?: {
    id: string;
    fullName: string;
    email: string;
  };
  location: string;
  lastMaintenance: string;
  errorCount: number;
}

type LaneHistoryEventType = 'status_change' | 'maintenance' | 'report';

interface LaneHistoryEvent {
  id: string;
  at: string;
  type: LaneHistoryEventType;
  title: string;
  details?: string;
  status?: LaneStatus;
}

type LaneErrorSeverity = 'low' | 'medium' | 'high';

interface LaneErrorLogItem {
  id: string;
  at: string;
  title: string;
  description?: string;
  severity: LaneErrorSeverity;
}

export default function LaneDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [lane, setLane] = useState<LaneDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [errorsOpen, setErrorsOpen] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [historyEvents, setHistoryEvents] = useState<LaneHistoryEvent[]>([]);
  const [errorLogs, setErrorLogs] = useState<LaneErrorLogItem[]>([]);

  const [maintenanceReason, setMaintenanceReason] = useState('');
  const [reportTitle, setReportTitle] = useState('');
  const [reportSeverity, setReportSeverity] = useState<LaneErrorSeverity>('medium');
  const [reportDescription, setReportDescription] = useState('');

  // Fonction pour formater les dates
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fonction pour simuler la mise à jour de l'état
  const updateLaneStatus = (newStatus: LaneStatus, details?: string) => {
    setLane((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: newStatus,
        lastActive: new Date().toISOString(),
        errorCount: newStatus === 'error' ? prev.errorCount + 1 : prev.errorCount
      };
    });

    setHistoryEvents((prev) => [
      {
        id: `h-${Date.now()}`,
        at: new Date().toISOString(),
        type: newStatus === 'maintenance' ? 'maintenance' : 'status_change',
        title:
          newStatus === 'online'
            ? 'Voie remise en ligne'
            : newStatus === 'maintenance'
              ? 'Voie mise en maintenance'
              : newStatus === 'error'
                ? 'Voie en anomalie'
                : 'Voie hors ligne',
        details,
        status: newStatus
      },
      ...prev
    ]);
  };

  const getSeverityBadge = (severity: LaneErrorSeverity) => {
    if (severity === 'high') return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">Critique</Badge>;
    if (severity === 'medium') return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">Moyenne</Badge>;
    return <Badge className="bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">Faible</Badge>;
  };

  const submitMaintenance = () => {
    updateLaneStatus('maintenance', maintenanceReason.trim() || undefined);
    setMaintenanceReason('');
    setMaintenanceOpen(false);
    toast.success('La voie a été mise en maintenance');
  };

  const submitBackOnline = () => {
    updateLaneStatus('online');
    setMaintenanceOpen(false);
    toast.success('La voie a été remise en ligne');
  };

  const submitReport = () => {
    const title = reportTitle.trim();
    if (!title) {
      toast.error('Veuillez saisir un titre');
      return;
    }

    const item: LaneErrorLogItem = {
      id: `e-${Date.now()}`,
      at: new Date().toISOString(),
      title,
      description: reportDescription.trim() || undefined,
      severity: reportSeverity
    };

    setErrorLogs((prev) => [item, ...prev]);
    setHistoryEvents((prev) => [
      {
        id: `h-${Date.now()}-r`,
        at: new Date().toISOString(),
        type: 'report',
        title: 'Problème signalé',
        details: `${title}${reportDescription.trim() ? ` — ${reportDescription.trim()}` : ''}`
      },
      ...prev
    ]);

    setLane((prev) => {
      if (!prev) return prev;
      const shouldSetError = reportSeverity === 'high';
      return {
        ...prev,
        status: shouldSetError ? 'error' : prev.status,
        lastActive: new Date().toISOString(),
        errorCount: prev.errorCount + 1
      };
    });

    setReportTitle('');
    setReportSeverity('medium');
    setReportDescription('');
    setReportOpen(false);

    toast.success('Problème enregistré');
  };

  useEffect(() => {
    const fetchLaneDetails = async () => {
      try {
        setLoading(true);
        // Simulation de chargement
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Données factices pour la démonstration
        const mockLane: LaneDetails = {
          id: id as string,
          name: `Voie ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 10) + 1}`,
          status: ['online', 'offline', 'maintenance', 'error'][Math.floor(Math.random() * 4)] as LaneStatus,
          lastActive: new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 2)).toISOString(),
          todayRevenue: Math.floor(Math.random() * 10000) + 1000,
          todayTransactions: Math.floor(Math.random() * 100) + 10,
          currentCashier: Math.random() > 0.3 ? {
            id: 'cashier-1',
            fullName: user?.fullName || 'Jean Dupont',
            email: user?.email || 'jean.dupont@peage.fr'
          } : undefined,
          location: ['Péage Nord', 'Péage Sud', 'Péage Est', 'Péage Ouest'][Math.floor(Math.random() * 4)],
          lastMaintenance: new Date(Date.now() - 1000 * 60 * 60 * 24 * (Math.floor(Math.random() * 30) + 1)).toISOString(),
          errorCount: Math.floor(Math.random() * 5)
        };
        
        setLane(mockLane);

        setHistoryEvents([
          {
            id: 'h-1',
            at: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
            type: 'status_change',
            title: 'Voie mise en service',
            details: 'Démarrage du service',
            status: 'online'
          },
          {
            id: 'h-2',
            at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
            type: 'maintenance',
            title: 'Maintenance préventive',
            details: 'Contrôle routine',
            status: 'maintenance'
          }
        ]);

        setErrorLogs(
          mockLane.errorCount > 0
            ? [
                {
                  id: 'e-1',
                  at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
                  title: 'Anomalie capteur',
                  description: 'Lecture intermittente détectée',
                  severity: 'medium'
                }
              ]
            : []
        );
        setLoading(false);
      } catch (err) {
        console.error('Erreur lors du chargement des détails de la voie:', err);
        setError('Impossible de charger les détails de la voie');
        setLoading(false);
      }
    };

    if (id) {
      fetchLaneDetails();
      
      // Simulation de mise à jour en temps réel
      const interval = setInterval(() => {
        if (lane && Math.random() > 0.7) {
          const statuses: LaneStatus[] = ['online', 'offline', 'maintenance', 'error'];
          const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
          updateLaneStatus(randomStatus);
        }
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [id, user]);

  const getStatusBadge = (status: LaneStatus) => {
    const statusConfig = {
      online: {
        bg: 'bg-green-100 dark:bg-green-900/20',
        text: 'text-green-800 dark:text-green-400',
        icon: <div className="w-2.5 h-2.5 rounded-full bg-green-500 mr-2"></div>,
        label: 'En ligne',
        iconLarge: <CheckCircle className="h-5 w-5 text-green-500" />
      },
      offline: {
        bg: 'bg-gray-100 dark:bg-gray-800/50',
        text: 'text-gray-600 dark:text-gray-400',
        icon: <div className="w-2.5 h-2.5 rounded-full bg-gray-400 mr-2"></div>,
        label: 'Hors ligne',
        iconLarge: <Clock className="h-5 w-5 text-gray-400" />
      },
      maintenance: {
        bg: 'bg-amber-100 dark:bg-amber-900/20',
        text: 'text-amber-800 dark:text-amber-400',
        icon: <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-2"></div>,
        label: 'Maintenance',
        iconLarge: <AlertTriangle className="h-5 w-5 text-amber-500" />
      },
      error: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-800 dark:text-red-400',
        icon: <div className="w-2.5 h-2.5 rounded-full bg-red-500 mr-2"></div>,
        label: 'Erreur',
        iconLarge: <XCircle className="h-5 w-5 text-red-500" />
      }
    };

    const { bg, text, icon, label, iconLarge } = statusConfig[status] || statusConfig.offline;
    
    return {
      badge: (
        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${bg} ${text}`}>
          {icon}
          {label}
        </div>
      ),
      icon: iconLarge,
      bg,
      text,
      label
    };
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-8">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.back()} 
            className="mr-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="space-y-2">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        
        <div className="grid gap-6">
          {/* En-tête avec image de chargement */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-900/50 p-6">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="space-y-3">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-10 w-32 mt-4 md:mt-0" />
            </div>
          </div>
          
          {/* Cartes de statistiques */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
          
          {/* Section détaillée */}
          <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
            <div className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-64" />
              </div>
              
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-full max-w-xs" />
                  </div>
                ))}
              </div>
              
              <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                <Skeleton className="h-5 w-32 mb-4" />
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-9 w-24 rounded-md" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lane) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Détails de la voie</h1>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg p-4 flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-red-800 dark:text-red-300">Erreur</h3>
            <p className="text-sm text-red-700 dark:text-red-400">
              {error || 'Impossible de charger les détails de la voie.'}
            </p>
            <div className="mt-2">
              <Button variant="outline" size="sm" onClick={() => router.refresh()}>
                Réessayer
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const status = getStatusBadge(lane.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-950 dark:via-slate-900 dark:to-blue-950">
      <AdminTopBar
        title={`Gestion des Voies / ${lane.name}`}
        subtitle={`Statut: ${status.label} • Dernière activité: ${formatDate(lane.lastActive)}`}
        icon={Route}
        showBackButton
        rightSlot={<div className="hidden md:block">{status.badge}</div>}
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <div className="grid gap-6">
          {/* Cartes de statistiques */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="group relative overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Recette du jour
                  </CardTitle>
                  <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                    <DollarSign className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold tracking-tight">
                  {lane.todayRevenue.toLocaleString('fr-FR')}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">CFA</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {lane.todayTransactions} transactions aujourd'hui
                </p>
              </CardContent>
            </Card>

            <Card className="group relative overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    État de la voie
                  </CardTitle>
                  <div className={`rounded-lg p-2 ${lane.status === 'online' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : lane.status === 'error' ? 'bg-red-500/10 text-red-600 dark:text-red-400' : lane.status === 'maintenance' ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-gray-500/10 text-gray-700 dark:text-gray-300'}`}>
                    <Activity className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {status.badge}
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-foreground">
                      {lane.status === 'online' ? 'Opérationnelle' : lane.status === 'error' ? 'En anomalie' : lane.status === 'maintenance' ? 'Maintenance' : 'Inactive'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {lane.errorCount > 0 ? `${lane.errorCount} alerte(s) aujourd'hui` : 'Aucune alerte'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="group relative overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Caissier actuel
                  </CardTitle>
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-600 dark:text-indigo-400">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {lane.currentCashier ? (
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold mr-3 shadow-sm">
                      {lane.currentCashier.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{lane.currentCashier.fullName}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {lane.currentCashier.email}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">Aucun caissier assigné</p>
                    <Badge variant="secondary">Non assigné</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Détails de la voie */}
          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Informations détaillées</CardTitle>
              <CardDescription>
                Détails techniques et informations de maintenance de la voie {lane.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        Emplacement
                      </div>
                      <p className="mt-2 font-medium text-foreground">{lane.location}</p>
                    </div>

                    <div className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Wrench className="h-4 w-4" />
                        Dernière maintenance
                      </div>
                      <p className="mt-2 font-medium text-foreground">{new Date(lane.lastMaintenance).toLocaleDateString('fr-FR')}</p>
                    </div>

                    <div className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Route className="h-4 w-4" />
                        ID de la voie
                      </div>
                      <p className="mt-2 font-mono text-sm text-foreground break-all">{lane.id}</p>
                    </div>

                    <div className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Activity className="h-4 w-4" />
                        Statut
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {status.badge}
                        <span className="text-sm text-muted-foreground">
                          {lane.status === 'online' ? 'La voie est opérationnelle' : 
                           lane.status === 'error' ? 'La voie rencontre des problèmes' :
                           lane.status === 'maintenance' ? 'Maintenance en cours' : 'La voie est inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/80 bg-gradient-to-b from-white/80 to-white/40 dark:from-gray-900/70 dark:to-gray-900/30 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-foreground">Actions</h3>
                      <Badge variant="outline">Rapide</Badge>
                    </div>

                    <div className="mt-4 grid gap-2">
                      <Button variant="outline" size="sm" className="justify-start" onClick={() => setHistoryOpen(true)}>
                        <History className="h-4 w-4 mr-2" />
                        Voir l'historique
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start" onClick={() => setErrorsOpen(true)}>
                        <FileWarning className="h-4 w-4 mr-2" />
                        Journal des erreurs
                      </Button>
                      {lane.status === 'online' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="justify-start text-amber-700 border-amber-200 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-900/60 dark:hover:bg-amber-900/20"
                          onClick={() => setMaintenanceOpen(true)}
                        >
                          <Wrench className="h-4 w-4 mr-2" />
                          Mettre en maintenance
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="justify-start text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:text-emerald-400 dark:border-emerald-900/60 dark:hover:bg-emerald-900/20"
                          onClick={() => setMaintenanceOpen(true)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mettre en ligne
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-start text-red-700 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-900/60 dark:hover:bg-red-900/20"
                        onClick={() => setReportOpen(true)}
                      >
                        <AlertCircle className="h-4 w-4 mr-2" />
                        Signaler un problème
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Historique de la voie</DialogTitle>
            <DialogDescription>
              Événements récents (statuts, maintenance, signalements).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-[55vh] overflow-auto pr-2">
            {historyEvents.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                Aucun événement à afficher.
              </div>
            ) : (
              historyEvents.map((evt) => (
                <div key={evt.id} className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-foreground truncate">{evt.title}</div>
                      {evt.details ? (
                        <div className="text-sm text-muted-foreground mt-1">{evt.details}</div>
                      ) : null}
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(evt.at)}</div>
                  </div>
                  {evt.status ? (
                    <div className="mt-3">{getStatusBadge(evt.status).badge}</div>
                  ) : null}
                </div>
              ))
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryOpen(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={errorsOpen} onOpenChange={setErrorsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Journal des erreurs</DialogTitle>
            <DialogDescription>
              Liste des anomalies et signalements enregistrés pour cette voie.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-[55vh] overflow-auto pr-2">
            {errorLogs.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                Aucun incident enregistré.
              </div>
            ) : (
              errorLogs.map((e) => (
                <div key={e.id} className="rounded-xl border border-gray-200/70 dark:border-gray-800/80 bg-white/60 dark:bg-gray-950/20 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-medium text-foreground truncate">{e.title}</div>
                        {getSeverityBadge(e.severity)}
                      </div>
                      {e.description ? (
                        <div className="text-sm text-muted-foreground mt-1">{e.description}</div>
                      ) : null}
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(e.at)}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setErrorsOpen(false)}>
              Fermer
            </Button>
            <Button onClick={() => { setErrorsOpen(false); setReportOpen(true); }}>
              Nouveau signalement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={maintenanceOpen} onOpenChange={setMaintenanceOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{lane.status === 'online' ? 'Mettre en maintenance' : 'Remettre en ligne'}</DialogTitle>
            <DialogDescription>
              {lane.status === 'online'
                ? 'La voie sera marquée comme indisponible pendant l’intervention.'
                : 'La voie repassera en statut en ligne.'}
            </DialogDescription>
          </DialogHeader>

          {lane.status === 'online' ? (
            <div className="grid gap-2">
              <Label htmlFor="maintenanceReason">Motif (optionnel)</Label>
              <Input
                id="maintenanceReason"
                value={maintenanceReason}
                onChange={(e) => setMaintenanceReason(e.target.value)}
                placeholder="Ex: Maintenance préventive / Remplacement lecteur RFID..."
              />
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setMaintenanceOpen(false)}>
              Annuler
            </Button>
            {lane.status === 'online' ? (
              <Button onClick={submitMaintenance}>
                Confirmer
              </Button>
            ) : (
              <Button onClick={submitBackOnline}>
                Confirmer
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Signaler un problème</DialogTitle>
            <DialogDescription>
              Enregistre un incident (et passe la voie en erreur si la sévérité est critique).
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="reportTitle">Titre</Label>
              <Input
                id="reportTitle"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="Ex: Badge non reconnu / Barrière bloquée..."
              />
            </div>

            <div className="grid gap-2">
              <Label>Sévérité</Label>
              <Select value={reportSeverity} onValueChange={(v) => setReportSeverity(v as LaneErrorSeverity)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Faible</SelectItem>
                  <SelectItem value="medium">Moyenne</SelectItem>
                  <SelectItem value="high">Critique</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="reportDescription">Description (optionnel)</Label>
              <Textarea
                id="reportDescription"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Décris le contexte, l’heure, les symptômes, etc."
                className="min-h-[120px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReportOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submitReport}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
