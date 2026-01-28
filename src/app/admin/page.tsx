"use client";

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  DollarSign, 
  Activity, 
  TrendingUp,
  Users,
  Settings,
  LogOut,
  FileText,
  Calendar,
  Route,
  Cpu,
  Zap
} from 'lucide-react';
import { LaneStatus } from '@/types';
import { laneService } from '@/services/apiService';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

interface DashboardStatsFromLanes {
  totalRevenue: number;
  totalTransactions: number;
  activeLanes: number;
  activeCashiers: number;
  totalCashiers: number;
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [laneStatuses, setLaneStatuses] = useState<LaneStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [statsTime, setStatsTime] = useState<DashboardStatsFromLanes | null>(null);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      loadData(); // Refresh data every second for real-time feel
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const [ lanesData] = await Promise.all([
        laneService.getLaneStatus(),
      ]);

      console.log("lane",lanesData);
      setLaneStatuses(lanesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStatsTime();
  }, [laneStatuses]);

  const getStatsTime = () => {
    const totalRevenue = laneStatuses.reduce((sum, t) => sum + (t.todayRevenue || 0), 0);
    const totalTransactions = laneStatuses.reduce((sum, t) => sum + (t.todayTransactions || 0), 0);
    const activeLanes = laneStatuses.filter((l) => l.status === 'online' || l.status === 'operational').length;

    const cashiers = laneStatuses
      .map((l) => l.currentCashier?.id)
      .filter((v): v is string => Boolean(v));

    const totalCashiers = new Set(cashiers).size;

    const activeCashiers = totalCashiers;

    const nextStats: DashboardStatsFromLanes = {
      totalRevenue,
      totalTransactions,
      activeLanes,
      activeCashiers,
      totalCashiers
    };

    setStatsTime(nextStats);
  };

  const derivedStats: DashboardStatsFromLanes = statsTime || {
    totalRevenue: 0,
    totalTransactions: 0,
    activeLanes: 0,
    activeCashiers: 0,
    totalCashiers: 0
  };

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950 transition-colors duration-200">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-blue-950 text-white shadow-lg sticky top-0 z-10 border-b border-yellow-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-lg p-1">
                <img src="/fsr_b_logo.png" alt="FSR-B Logo" className="w-full h-full object-contain" />
              </div>
              <div className="text-white">
                <h1 className="text-2xl font-bold tracking-tight">
                  Tableau de Bord
                </h1>
                <p className="text-sm font-medium text-white/90 flex items-center">
                  <span className="flex h-2 w-2 mr-2">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  En ligne • {currentTime.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden md:block text-right">
                <p className="text-xs font-medium text-white/80">Connecté en tant que</p>
                <p className="text-sm font-medium text-white">{user?.email}</p>
              </div>
              
              <div className="h-8 w-px bg-white/20" />
              
              <ThemeToggle variant="glass" />
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
                className="bg-white/10 hover:bg-white/20 text-white hover:text-white backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

       <div className="p-6 space-y-6">
        {/* Welcome Banner */}
   
   
        {/* Key Metrics */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Carte Recette du Jour */}
          <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
            <div className="p-5 relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Recette du Jour</p>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
                    {derivedStats.totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} <span className="text-base font-normal text-gray-500 dark:text-gray-400">CFA</span>
                  </h3>
                </div>
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 text-slate-900 shadow-inner">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className="flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-green-500" fill="currentColor" viewBox="0 0 8 8">
                    <circle cx={4} cy={4} r={3} />
                  </svg>
                  +12.5% vs hier
                </span>
                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                  Dernière mise à jour: {currentTime.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          </div>

          {/* Carte Transactions */}
          <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
            <div className="p-5 relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Transactions Aujourd'hui</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {derivedStats.totalTransactions.toLocaleString('fr-FR')}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Moyenne: {derivedStats.totalTransactions > 0 
                      ? (derivedStats.totalRevenue / derivedStats.totalTransactions).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                      : '0'} CFA
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-slate-800 to-blue-950 text-yellow-400 shadow-inner">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-1000" 
                    style={{ 
                      width: `${Math.min(100, (derivedStats.totalTransactions || 0) / 1000 * 100)}%` 
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-right text-gray-500 dark:text-gray-400">
                  Objectif quotidien: 1000 transactions
                </p>
              </div>
            </div>
          </div>

          {/* Carte Voies Actives */}
          <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
            <div className="p-5 relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Voies Actives</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    <span className={derivedStats.activeLanes === 0 ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-white'}>
                      {derivedStats.activeLanes}
                    </span>
                    <span className="text-base font-normal text-gray-500 dark:text-gray-400 ml-1">
                      / {laneStatuses.length} total
                    </span>
                  </h3>
                  <div className="mt-2">
                    <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-1000" 
                        style={{ 
                          width: `${(derivedStats.activeLanes || 0) / (laneStatuses.length || 1) * 100}%` 
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-right text-gray-500 dark:text-gray-400">
                      {Math.round((derivedStats.activeLanes || 0) / (laneStatuses.length || 1) * 100)}% des voies actives
                    </p>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 text-slate-900 shadow-inner">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Carte Caissiers en Service */}
          <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
            <div className="p-5 relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Caissiers en Service</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {derivedStats.activeCashiers}
                    <span className="text-base font-normal text-gray-500 dark:text-gray-400 ml-1">
                      / {derivedStats.totalCashiers || 0} au total
                    </span>
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    En activité actuellement
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-slate-800 to-blue-950 text-yellow-400 shadow-inner">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex -space-x-2">
                {[1, 2, 3, 4].slice(0, derivedStats.activeCashiers || 0).map((_, i) => (
                  <div key={i} className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 border-2 border-white dark:border-gray-800 shadow-sm flex items-center justify-center text-white text-xs font-bold">
                    {i + 1}
                  </div>
                ))}
                {(derivedStats.activeCashiers || 0) === 0 && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 italic">
                    Aucun caissier actif
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Lane Status Grid */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div className="mb-4 sm:mb-0">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                  <span className="mr-2">Statut des Voies</span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Vue d'ensemble en temps réel de toutes les voies</p>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="group border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
                onClick={() => router.push('/admin/lanes/realtime')}
              >
                <span>Voir en détail</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
              {laneStatuses.map((laneStatus) => {
                const statusConfig = {
                  online: {
                    bg: 'bg-emerald-500/10',
                    text: 'text-emerald-700 dark:text-emerald-400',
                    border: 'border-emerald-200 dark:border-emerald-800/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                          <path d="m9 11 3 3L22 4"/>
                        </svg>
                      </div>
                    ),
                    label: 'Opérationnelle',
                    highlight: 'bg-gradient-to-r from-emerald-500 to-teal-500',
                    pulse: true
                  },
                  occupied: {
                    bg: 'bg-blue-500/10',
                    text: 'text-blue-700 dark:text-blue-400',
                    border: 'border-blue-200 dark:border-blue-800/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                          <circle cx="9" cy="7" r="4"/>
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                      </div>
                    ),
                    label: 'Occupée',
                    highlight: 'bg-gradient-to-r from-blue-500 to-indigo-500',
                    pulse: false
                  },
                  idle: {
                    bg: 'bg-amber-500/10',
                    text: 'text-amber-700 dark:text-amber-400',
                    border: 'border-amber-200 dark:border-amber-800/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <circle cx="12" cy="12" r="10"/>
                          <path d="M12 6v6l4 2"/>
                        </svg>
                      </div>
                    ),
                    label: 'Disponible',
                    highlight: 'bg-gradient-to-r from-amber-500 to-orange-500',
                    pulse: false
                  },
                  error: {
                    bg: 'bg-red-500/10',
                    text: 'text-red-700 dark:text-red-400',
                    border: 'border-red-200 dark:border-red-800/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M18 6 6 18"/>
                          <path d="m6 6 12 12"/>
                        </svg>
                      </div>
                    ),
                    label: 'Erreur',
                    highlight: 'bg-gradient-to-r from-red-500 to-pink-500',
                    pulse: true
                  },
                  closed: {
                    bg: 'bg-gray-500/10',
                    text: 'text-gray-700 dark:text-gray-400',
                    border: 'border-gray-200 dark:border-gray-700/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700/30 text-gray-600 dark:text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M18 6 6 18"/>
                          <path d="m6 6 12 12"/>
                        </svg>
                      </div>
                    ),
                    label: 'Fermée',
                    highlight: 'bg-gradient-to-r from-gray-500 to-gray-600',
                    pulse: false
                  },
                    operational: {
                    bg: 'bg-emerald-500/10',
                    text: 'text-emerald-700 dark:text-emerald-400',
                    border: 'border-emerald-200 dark:border-emerald-800/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                          <path d="m9 11 3 3L22 4"/>
                        </svg>
                      </div>
                    ),
                    label: 'Opérationnelle',
                    highlight: 'bg-gradient-to-r from-emerald-500 to-teal-500',
                    pulse: true
                  },
                  default: {
                    bg: 'bg-gray-500/10',
                    text: 'text-gray-700 dark:text-gray-400',
                    border: 'border-gray-200 dark:border-gray-700/50',
                    icon: (
                      <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700/30 text-gray-600 dark:text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <circle cx="12" cy="12" r="10"/>
                          <path d="M12 16v-4"/>
                          <path d="M12 8h.01"/>
                        </svg>
                      </div>
                    ),
                    label: 'Inconnue',
                    highlight: 'bg-gradient-to-r from-gray-500 to-gray-600',
                    pulse: false
                  }
                };
                
                // Vérification du statut avec gestion des erreurs
                const status = (laneStatus.status === 'online' || 
                              laneStatus.status === 'idle' || 
                              laneStatus.status === 'error' || 
                              laneStatus.status === 'operational' || 
                              laneStatus.status === 'occupied' ||
                              laneStatus.status === 'closed') 
                  ? laneStatus.status 
                  : 'default';
                
                const { bg, text, border, icon, label, highlight, pulse } = statusConfig[status];
                
                return (
                  <div 
                    key={laneStatus.laneId} 
                    className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                    onClick={() => router.push(`/admin/lanes/${laneStatus.laneId}`)}
                  >
                    {/* Bande de couleur d'état avec indicateur de statut */}
                    <div className="absolute top-0 left-0 h-full w-1.5 flex flex-col">
                      <div className={`flex-1 ${highlight}`}></div>
                      <div className="w-full flex justify-center py-1">
                        <div className={`w-2 h-2 rounded-full ${
                          status === 'online' ? 'bg-emerald-500' : 
                          status === 'operational' ? 'bg-blue-500' : 
                          status === 'error' ? 'bg-red-500' : 
                          'bg-gray-400'
                        }`}></div>
                      </div>
                    </div>
                    
                    {/* Animation de pulsation pour les statuts importants */}
                    {pulse && (
                      <div className="absolute top-2 right-2">
                        <span className={`flex h-3 w-3 ${status === 'online' ? 'text-emerald-500' : 'text-red-500'}`}>
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"></span>
                          <span className="relative inline-flex h-3 w-3 rounded-full"></span>
                        </span>
                      </div>
                    )}
                    
                    <div className="p-5 relative z-10">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                              {laneStatus.lane.name}
                            </h3>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
                              {label}
                            </span>
                          </div>
                          
                          {laneStatus.currentCashier && (
                            <div className="mt-2 flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                {laneStatus.currentCashier.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </div>
                              <div className="ml-3">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {laneStatus.currentCashier.fullName}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  En service
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="ml-4 flex-shrink-0">
                          {icon}
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Recette</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {laneStatus.todayRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} <span className="text-xs text-gray-500">CFA</span>
                          </p>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg">
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Passages</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {laneStatus.todayTransactions.toLocaleString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      
                      {(status === 'online' || status === 'occupied') && (
                        <div className="mt-4">
                          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                            <span>Activité</span>
                            <span>{Math.min(100, (laneStatus.todayTransactions / 100) * 100)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                            <div 
                              className={`h-full rounded-full ${highlight} transition-all duration-1000`}
                              style={{ 
                                width: `${Math.min(100, (laneStatus.todayTransactions / 100) * 100)}%`
                              }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Effet de survol */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-white/30 dark:from-gray-900/30 dark:to-gray-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    {/* Bouton d'action flottant */}
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <button className="p-1.5 rounded-lg bg-white/90 dark:bg-gray-800/90 shadow-md border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M5 12h14"/>
                          <path d="M12 5v14"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-1">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <span className="mr-2">Actions Rapides</span>
            <Zap className="h-4 w-4 text-amber-500" />
          </h2>
          
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {/* Carte Statut en Temps Réel */}
            <div 
              className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              onClick={() => router.push('/admin/lanes/realtime')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="p-5 relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Statut en Temps Réel</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Suivi des voies</p>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-100/80 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                    <Activity className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-blue-600 dark:text-blue-400 font-medium">
                    <span>Accéder</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte Monitoring des Équipements */}
            <div 
              className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              onClick={() => router.push('/admin/equipment')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-fuchsia-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="p-5 relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Monitoring</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Équipements</p>
                  </div>
                  <div className="p-2 rounded-lg bg-purple-100/80 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-900/50 transition-colors">
                    <Cpu className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-purple-600 dark:text-purple-400 font-medium">
                    <span>Voir les détails</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Carte Gérer les Voies */}
            <div 
              className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              onClick={() => router.push('/admin/lanes')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="p-5 relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Gérer les Voies</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configuration des voies</p>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50 transition-colors">
                    <Route className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Configurer</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte Rapports */}
            <div 
              className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              onClick={() => router.push('/admin/reports')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="p-5 relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Rapports</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Analyse des données</p>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-100/80 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/50 transition-colors">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-amber-600 dark:text-amber-400 font-medium">
                    <span>Générer</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte Paramètres */}
            <div 
              className="group relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              onClick={() => router.push('/admin/settings')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-500/5 to-gray-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="p-5 relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Paramètres</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configuration système</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-100/80 dark:bg-gray-700/30 text-gray-600 dark:text-gray-400 group-hover:bg-gray-100 dark:group-hover:bg-gray-700/50 transition-colors">
                    <Settings className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 font-medium">
                    <span>Configurer</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1">
                      <path d="m9 18 6-6-6-6"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section supplémentaire si nécessaire */}
        <div className="mt-8">
          {/* Contenu supplémentaire peut être ajouté ici */}
        </div>
      </div>
    </div>
  );
}