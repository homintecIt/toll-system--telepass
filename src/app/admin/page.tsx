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
  Cpu
} from 'lucide-react';
import { DashboardStats, LaneStatus } from '@/types';
import { dashboardService, laneService } from '@/services/apiService';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';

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
  const { t } = useLanguage();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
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
    const activeLanes = laneStatuses.filter((l) => l.status === 'online').length;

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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <LayoutDashboard className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">{t('adminDashboard')}</h1>
                <p className="text-sm text-muted-foreground">
                  {t('realtimeSupervision')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{t('loggedInAs')}</p>
                <p className="font-semibold">{user?.fullName} {user?.email}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{t('time')}</p>
                <p className="font-mono font-semibold">{currentTime.toLocaleTimeString('fr-FR')}</p>
              </div>
              <LanguageSelector />
              <ThemeToggle />
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                {t('logout')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 dark:from-gray-600 " >
          <Card className='border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800'>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 " >
              <CardTitle className="text-sm font-medium">
                {t('dailyRevenue')}
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{derivedStats?.totalRevenue.toFixed(2)} CFA</div>
              <p className="text-xs text-muted-foreground">
                +12.5% {t('vsYesterday')}
              </p>
            </CardContent>
          </Card>

          <Card className='border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800'>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('transactions')}
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{derivedStats?.totalTransactions}</div>
              <p className="text-xs text-muted-foreground">
                {t('average')}: {derivedStats && derivedStats.totalTransactions > 0 
                  ? (derivedStats.totalRevenue / derivedStats.totalTransactions).toFixed(2) 
                  : '0.00'} CFA
              </p>
            </CardContent>
          </Card>

          <Card className='border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800'>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('activeLanes')}
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{derivedStats?.activeLanes}</div>
              <p className="text-xs text-muted-foreground">
                {t('totalLanes')}: {laneStatuses.length}
              </p>
            </CardContent>
          </Card>

          <Card className='border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800'>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t('activeShifts')}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{derivedStats?.activeCashiers}</div>
              <p className="text-xs text-muted-foreground">
                {t('cashiersInService')}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Lane Status Grid */}
        <Card className='border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-600'>
          <CardHeader>
            <CardTitle>{t('laneStatus')}</CardTitle>
            <CardDescription>{t('laneStatusOverview')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 ">
              {laneStatuses.map((laneStatus) => (
                <Card key={laneStatus.laneId} className="border-2 border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{laneStatus.lane.name}</CardTitle>
                      <Badge variant={
                        laneStatus.status === 'online' ? 'default' :
                        laneStatus.status === 'idle' ? 'secondary' :
                        laneStatus.status === 'error' ? 'destructive' :
                        'outline'
                      }>
                        {laneStatus.status === 'online' ? t('operational') :
                         laneStatus.status === 'idle' ? t('available') :
                         laneStatus.status === 'error' ? t('laneError') :
                         t('closed')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {laneStatus.currentCashier && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">{t('cashier')}: </span>
                        <span className="font-medium">
                          {laneStatus.currentCashier.fullName} 
                        </span>
                      </div>
                    )}
                    <div className="text-sm">
                      <span className="text-muted-foreground">{t('revenue')}: </span>
                      <span className="font-semibold text-primary">
                        {laneStatus.todayRevenue.toFixed(2)} CFA
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">{t('passages')}: </span>
                      <span className="font-medium">{laneStatus.todayTransactions}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">

            <Button 
            variant="outline" 
            className="h-24 flex-col"
            onClick={() => router.push('/admin/lanes/realtime')}
          >
            <Calendar className="h-8 w-8 mb-2" />
            <span>{t('realtimeLaneStatus')}</span>
          </Button>

          <Button 
            variant="outline" 
            className="h-24 flex-col"
            onClick={() => router.push('/admin/equipment')}
          >
            <Cpu className="h-8 w-8 mb-2" />
            <span>{t('equipmentMonitoring')}</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-24 flex-col"
            onClick={() => router.push('/admin/lanes')}
          >
            <Route className="h-8 w-8 mb-2" />
            <span>{t('manageLanes')}</span>
          </Button>
        
          <Button 
            variant="outline" 
            className="h-24 flex-col"
            onClick={() => router.push('/admin/reports')}
          >
            <FileText className="h-8 w-8 mb-2" />
            <span>{t('reports')}</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-24 flex-col"
            onClick={() => router.push('/admin/settings')}
          >
            <Settings className="h-8 w-8 mb-2" />
            <span>{t('adminSettings')}</span>
          </Button>
        </div>
    </div>
    </div>
  );
}