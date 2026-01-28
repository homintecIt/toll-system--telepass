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

export default function RealtimeLanesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <RealtimeLanesContent />
    </ProtectedRoute>
  );
}

function RealtimeLanesContent() {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-slate-900 to-blue-950 shadow-xl border-b border-yellow-500/30">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.push("/admin")}
                className="bg-white/10 border-yellow-400/30 text-white hover:bg-yellow-500/20 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-lg p-1">
                <img src="/fsr_b_logo.png" alt="FSR-B Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Statut des Voies en Temps Réel
                </h1>
                <p className="text-sm text-yellow-200">
                  Vue d'ensemble en temps réel de toutes les voies
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-yellow-200">Dernière mise à jour</p>
                <p className="font-mono font-semibold text-white">
                  {lastUpdate.toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-yellow-200">Heure actuelle</p>
                <p className="font-mono font-semibold text-white">
                  {currentTime.toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                onClick={() => router.push("/admin/login")}
                className="bg-white/10 border-yellow-400/30 text-white hover:bg-yellow-500/20 backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8 pt-32">
        <div className="max-w-7xl mx-auto">
          {/* Summary Stats */}
          <div className="grid gap-6 md:grid-cols-4 mb-8">
            <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-yellow-400/30 dark:border-yellow-500/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">
                  Voies Opérationnelles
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
                  Sur {laneStatuses.length} voies total
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-slate-900/80 dark:to-blue-950/80 border-yellow-400/30 dark:border-yellow-500/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Voies Disponibles
                </CardTitle>
                <Clock className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {laneStatuses.filter((l) => l.status === "idle").length}
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Prêtes à recevoir
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-yellow-400/30 dark:border-yellow-500/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">
                  Voies en Erreur
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                  {laneStatuses.filter((l) => l.status === "error").length}
                </div>
                <p className="text-xs text-red-600 dark:text-red-400">
                  Nécessitent attention
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-slate-900/80 dark:to-blue-950/80 border-yellow-400/30 dark:border-yellow-500/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  Recette Totale
                </CardTitle>
                <DollarSign className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                  {laneStatuses
                    .reduce((sum, l) => sum + l.todayRevenue, 0)
                    .toFixed(2)}{" "}
                  FCFA
                </div>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">
                  Aujourd'hui
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Lane Status Grid */}
          <Card className="bg-white/90 dark:bg-slate-900/90 border border-yellow-400/30 dark:border-yellow-500/30">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Route className="h-5 w-5" />
                    Statut Détaillé des Voies
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300">
                    Mise à jour automatique toutes les 3 secondes
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={refresh}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Actualiser
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {laneStatuses.map((laneStatus, index) => {
                  const colors = [
                    "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                    "border-l-4 border-l-yellow-600 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950",
                    "border-l-4 border-l-yellow-400 bg-gradient-to-r from-yellow-50 to-white dark:from-blue-950 dark:to-slate-900",
                    "border-l-4 border-l-yellow-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800",
                    "border-l-4 border-l-yellow-600 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-blue-950",
                    "border-l-4 border-l-yellow-400 bg-gradient-to-r from-slate-50 to-white dark:from-blue-950 dark:to-slate-900",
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
                                Caissier:{" "}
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
                                Recette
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
                                Passages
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
                            <span>Activité</span>
                            <span>{laneStatus.todayTransactions}/1000</span>
                          </div>
                          <Progress
                            value={laneStatus.todayTransactions}
                            className="h-2"
                          />
                        </div>

                        <div className="text-xs text-muted-foreground">
                          Dernière activité:{" "}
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

