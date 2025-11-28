"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  CheckCircle,
  AlertCircle,
  Clock,
  BarChart3,
  History,
} from "lucide-react";
import { DashboardStats, LaneStatus } from "@/types";
import { dashboardService, laneService } from "@/services/apiService";
import { useRouter } from "next/navigation";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { useDashboardChart } from "@/hooks/useDashboardChart";
import { useLaneStatus } from "@/hooks/useLaneStatus";

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const { statuses: laneStatuses, refresh } = useLaneStatus();

  const [loading, setLoading] = useState(true);
  const menus = user?.role?.menus ?? [];
  const { data } = useDashboardChart();
  const hasMenuPath = (path: string) => menus.some((m) => m.path === path);
  const hasVacationFeature = menus.some(
    (m) =>
      m.path.startsWith("/admin/vacation") ||
      m.path === "/admin/scheduled-vacations"
  );

      useEffect(() => {
      if (data && data.length >= 0) {
        setLoading(false);
      }
    }, [data]);
  // Mock data for chart
  const chartData = data;

  // Mock recent activities
  const recentActivities = [
    {
      id: 1,
      type: "transaction",
      message: "Nouvelle transaction sur Voie 1",
      time: "2 min ago",
      icon: CheckCircle,
    },
    {
      id: 2,
      type: "alert",
      message: "Voie 3 nécessite maintenance",
      time: "15 min ago",
      icon: AlertCircle,
    },
    {
      id: 3,
      type: "login",
      message: "Caissier Dupont connecté",
      time: "1h ago",
      icon: Clock,
    },
  ];

  
    useEffect(() => {
      if (laneStatuses && laneStatuses.length >= 0) {
        setLoading(false);
      }
    }, [laneStatuses]);

  const loadData = async () => {
    try {
      const [statsData, lanesData] = await Promise.all([
        dashboardService.getStats(),
        laneService.getLaneStatus(),
      ]);
      setStats(statsData);
      ///setLaneStatuses(lanesData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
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
      <AdminTopBar
        title="Tableau de Bord Admin"
        subtitle="Supervision en temps réel"
        icon={LayoutDashboard}
      />

      <div className="p-6 space-y-8 pt-24">
        {/* Key Metrics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Recette du Jour
              </CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {laneStatuses
                  .reduce((sum, l) => sum + l.todayRevenue, 0)
                  .toFixed(2)}{" "}
              </div>
              <p className="text-xs text-muted-foreground">+12.5% vs hier</p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Transactions
              </CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {laneStatuses
                  .reduce((sum, l) => sum + l.todayTransactions, 0)
                  .toFixed(0)}{" "}
              </div>
              <p className="text-xs text-muted-foreground">
                Moyenne:{" "}
                {stats && stats.totalTransactions > 0
                  ? (stats.totalRevenue / stats.totalTransactions).toFixed(2)
                  : "0.00"}{" "}
                €
              </p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Voies Actives
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {laneStatuses.filter((l) => l.status === "idle").length}
              </div>
              <p className="text-xs text-muted-foreground">
                Sur {laneStatuses.length} voies total
              </p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Vacations Actives
              </CardTitle>
              <Users className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {laneStatuses.filter((l) => l.status === "operational").length}
              </div>
              <p className="text-xs text-muted-foreground">
                Caissiers en service
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section and Quick Actions in the same row */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Charts Section */}
          <Card className="bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Évolution Horaire
              </CardTitle>
              <CardDescription>
                Recettes et transactions des dernières heures
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#10b981" name="Recette (FCFA)" />
                  <Bar
                    dataKey="transactions"
                    fill="#3b82f6"
                    name="Transactions"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Actions Rapides</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {hasMenuPath("/admin/lanes") && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/lanes/realtime")}
                >
                  <Route className="h-8 w-8 mb-2" />
                  <span>Statut Voies Temps Réel</span>
                </Button>
              )}
              {/*     {hasVacationFeature && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/vacations")}
                >
                  <Calendar className="h-8 w-8 mb-2" />
                  <span>Vacations</span>
                </Button>
              )} */}
              {hasMenuPath("/admin/reports") && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/reports")}
                >
                  <FileText className="h-8 w-8 mb-2" />
                  <span>Rapports</span>
                </Button>
              )}
              {hasMenuPath("/admin/settings") && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/settings")}
                >
                  <Settings className="h-8 w-8 mb-2" />
                  <span>Paramètres</span>
                </Button>
              )}
                {hasMenuPath("/admin/scheduled-vacations") && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/scheduled-vacations")}
                >
                  <Calendar className="h-8 w-8 mb-2" />
                  <span>Calendrier des Vacations</span>
                </Button>
              )}


              {hasMenuPath("/admin/history-redditions") && (
                <Button
                  variant="outline"
                  className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
                  onClick={() => router.push("/admin/scheduled-vacations")}
                >
                  <History className="h-8 w-8 mb-2" />
                  <span>Historique des redditions</span>
                </Button>
              )}
              

               
            </div>
          </div>
        </div>

        {/* Lane Status Grid */}
        <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <CardHeader>
            <CardTitle>Statut des Voies</CardTitle>
            <CardDescription>
              Vue d'ensemble en temps réel de toutes les voies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
              {laneStatuses.map((laneStatus) => (
                <Card
                  key={laneStatus.laneId}
                  className="border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-800"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Route className="h-5 w-5" />
                        {laneStatus.lane.name}
                      </CardTitle>
                      <Badge
                        variant={
                          laneStatus.status === "operational"
                            ? "default"
                            : laneStatus.status === "idle"
                              ? "secondary"
                              : laneStatus.status === "error"
                                ? "destructive"
                                : "outline"
                        }
                      >
                        {laneStatus.status === "operational"
                          ? "Opérationnelle"
                          : laneStatus.status === "idle"
                            ? "Disponible"
                            : laneStatus.status === "error"
                              ? "Erreur"
                              : "Fermée"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {laneStatus.currentCashier && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">
                          Caissier:{" "}
                        </span>
                        <span className="font-medium">
                          {laneStatus.currentCashier.fullName}{" "}
                        </span>
                      </div>
                    )}
                    <div className="text-sm">
                      <span className="text-muted-foreground">Recette: </span>
                      <span className="font-semibold text-green-600">
                        {laneStatus.todayRevenue.toFixed(2)} FCFA
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Passages: </span>
                      <span className="font-medium">
                        {laneStatus.todayTransactions}
                      </span>
                    </div>
                    <Progress
                      value={(laneStatus.todayTransactions / 100) * 100}
                      className="h-2 mt-2"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
   {/*      <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <CardHeader>
            <CardTitle>Activités Récentes</CardTitle>
            <CardDescription>Événements récents du système</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const IconComponent = activity.icon;
                return (
                  <div
                    key={activity.id}
                    className="flex items-center space-x-4"
                  >
                    <IconComponent
                      className={`h-5 w-5 ${
                        activity.type === "transaction"
                          ? "text-green-500"
                          : activity.type === "alert"
                            ? "text-red-500"
                            : "text-blue-500"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card> */}
      </div>
    </div>
  );
}
