"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Route,
  LogOut,
  Activity,
  Users,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaneStatus } from "@/types";
import { laneService } from "@/services/apiService";
import { useLaneStatus } from "@/hooks/useLaneStatus";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function RealtimeLanesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <RealtimeLanesContent />
    </ProtectedRoute>
  );
}

function RealtimeLanesContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const { statuses: laneStatuses, refresh } = useLaneStatus();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastUpdate, setLastUpdate] = useState(new Date());

 /// console.log("statuses",statuses)
  // Mise à jour de l'heure actuelle toutes les secondes
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Mise à jour de la dernière mise à jour à chaque changement de données
  useEffect(() => {
    setLastUpdate(new Date());
  }, [laneStatuses]);

  // Gestion du chargement : définir loading à false une fois les données chargées
  useEffect(() => {
    if (laneStatuses && laneStatuses.length >= 0) {
      setLoading(false);
    }
  }, [laneStatuses]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500";
      case "idle":
        return "bg-blue-500";
      case "error":
        return "bg-red-500";
      case "maintenance":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "operational":
        return "Opérationnelle";
      case "idle":
        return "Disponible";
      case "error":
        return "Erreur";
      case "maintenance":
        return "Maintenance";
      default:
        return "Fermée";
    }
  };

  const getActivityColor = (transactions: number) => {
    if (transactions > 50) return "text-green-600";
    if (transactions > 20) return "text-blue-600";
    if (transactions > 0) return "text-yellow-600";
    return "text-gray-600";
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 dark:from-cyan-800 dark:via-blue-800 dark:to-indigo-800 shadow-xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.push("/admin")}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('backToHome')}
              </Button>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <Activity className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {t('realtimeLaneStatus')}
                </h1>
                <p className="text-sm text-cyan-100">
                  {t('laneStatusOverview')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-cyan-100">{t('lastUpdate')}</p>
                <p className="font-mono font-semibold text-white">
                  {lastUpdate.toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-cyan-100">{t('time')}</p>
                <p className="font-mono font-semibold text-white">
                  {currentTime.toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                onClick={() => router.push("/admin/login")}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('logout')}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8 pt-32">
        <div className="max-w-7xl mx-auto">
          {/* Summary Stats */}
          <div className="grid gap-6 md:grid-cols-4 mb-8">
            <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">
                  {t('operationalLanes')}
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                  {
                    laneStatuses.filter((l) => l.status === "operational")
                      .length
                  }
                </div>
                <p className="text-xs text-green-600 dark:text-green-400">
                  {t('totalLanes')}: {laneStatuses.length}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  {t('availableLanes')}
                </CardTitle>
                <Clock className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {laneStatuses.filter((l) => l.status === "idle").length}
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  {t('readyToReceive')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-red-200 dark:border-red-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">
                  {t('errorLanes')}
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                  {laneStatuses.filter((l) => l.status === "error").length}
                </div>
                <p className="text-xs text-red-600 dark:text-red-400">
                  {t('needAttention')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">
                  {t('totalRevenue')}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {laneStatuses
                    .reduce((sum, l) => sum + l.todayRevenue, 0)
                    .toFixed(2)}{" "}
                  FCFA
                </div>
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  {t('today')}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Lane Status Grid */}
          <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Route className="h-5 w-5" />
                    {t('detailedLaneStatus')}
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300">
                    {t('autoUpdate')}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={refresh}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  {t('refreshButton')}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {laneStatuses.map((laneStatus, index) => {
                  const colors = [
                    "border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50 to-white dark:from-cyan-900/20 dark:to-gray-800",
                    "border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800",
                    "border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800",
                    "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white dark:from-teal-900/20 dark:to-gray-800",
                    "border-l-4 border-l-sky-500 bg-gradient-to-r from-sky-50 to-white dark:from-sky-900/20 dark:to-gray-800",
                    "border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-900/20 dark:to-gray-800",
                  ];
                  const colorClass = colors[index % colors.length];

                  return (
                    <Card
                      key={laneStatus.laneId}
                      className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Route className="h-5 w-5" />
                            {laneStatus.lane.name}
                          </CardTitle>
                          <Badge
                            className={`${getStatusColor(laneStatus.status)} text-white animate-pulse`}
                          >
                            {getStatusText(laneStatus.status)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {laneStatus.currentCashier && (
                          <div className="flex items-center gap-2 p-2 bg-white/50 dark:bg-gray-700/50 rounded-lg">
                            <Users className="h-4 w-4 text-blue-600" />
                            <div className="text-sm">
                              <span className="text-muted-foreground">
                                {t('cashier')}: 
                              </span>
                              <span className="font-medium">
                                {laneStatus.currentCashier.fullName}{" "}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-green-600" />
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t('revenue')}
                              </p>
                              <p className="font-semibold text-green-600">
                                {laneStatus.todayRevenue.toFixed(2)} FCFA
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Activity
                              className={`h-4 w-4 ${getActivityColor(laneStatus.todayTransactions)}`}
                            />
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t('passages')}
                              </p>
                              <p
                                className={`font-semibold ${getActivityColor(laneStatus.todayTransactions)}`}
                              >
                                {laneStatus.todayTransactions}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>{t('activity')}</span>
                            <span>{laneStatus.todayTransactions}/1000</span>
                          </div>
                          <Progress
                            value={laneStatus.todayTransactions}
                            className="h-2"
                          />
                        </div>

                        <div className="text-xs text-muted-foreground">
                          {t('lastActivity')}: {" "}
                          {new Date().toLocaleTimeString("fr-FR")}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

