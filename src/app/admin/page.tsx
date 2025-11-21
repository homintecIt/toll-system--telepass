"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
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
} from "lucide-react";
import { DashboardStats, LaneStatus } from "@/types";
import { dashboardService, laneService } from "@/services/apiService";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [laneStatuses, setLaneStatuses] = useState<LaneStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data for chart
  const chartData = [
    { name: "08h", revenue: 1200, transactions: 45 },
    { name: "10h", revenue: 1800, transactions: 67 },
    { name: "12h", revenue: 2400, transactions: 89 },
    { name: "14h", revenue: 2100, transactions: 78 },
    { name: "16h", revenue: 2800, transactions: 102 },
    { name: "18h", revenue: 3200, transactions: 115 },
  ];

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
    loadData();
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      loadData(); // Refresh data every second for real-time feel
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const [statsData, lanesData] = await Promise.all([
        dashboardService.getStats(),
        laneService.getLaneStatus(),
      ]);
      setStats(statsData);
      setLaneStatuses(lanesData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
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
      <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 shadow">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <LayoutDashboard className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Tableau de Bord Admin</h1>
                <p className="text-sm text-muted-foreground">
                  Supervision en temps réel
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">
                  Connecté en tant que
                </p>
                <p className="font-semibold">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Heure</p>
                <p className="font-mono font-semibold">
                  {currentTime.toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-8 pt-24">
        {/* Key Metrics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Recette du Jour
              </CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats?.totalRevenue.toFixed(2)} €
              </div>
              <p className="text-xs text-muted-foreground">+12.5% vs hier</p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Transactions
              </CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats?.totalTransactions}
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

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Voies Actives
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {stats?.activeLanes}
              </div>
              <p className="text-xs text-muted-foreground">
                Sur {laneStatuses.length} voies total
              </p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Vacations Actives
              </CardTitle>
              <Users className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {stats?.activeVacations}
              </div>
              <p className="text-xs text-muted-foreground">
                Caissiers en service
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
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
                <Bar dataKey="revenue" fill="#10b981" name="Recette (€)" />
                <Bar
                  dataKey="transactions"
                  fill="#3b82f6"
                  name="Transactions"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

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
                  className="border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/90 dark:bg-gray-900"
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
                          {laneStatus.currentCashier.user?.firstName}{" "}
                          {laneStatus.currentCashier.user?.lastName}
                        </span>
                      </div>
                    )}
                    <div className="text-sm">
                      <span className="text-muted-foreground">Recette: </span>
                      <span className="font-semibold text-green-600">
                        {laneStatus.todayRevenue.toFixed(2)} €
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
        <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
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
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Button
            variant="outline"
            className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
            onClick={() => router.push("/admin/lanes/realtime")}
          >
            <Route className="h-8 w-8 mb-2" />
            <span>Statut Voies Temps Réel</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
            onClick={() => router.push("/admin/vacations")}
          >
            <Calendar className="h-8 w-8 mb-2" />
            <span>Vacations</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
            onClick={() => router.push("/admin/reports")}
          >
            <FileText className="h-8 w-8 mb-2" />
            <span>Rapports</span>
          </Button>
          <Button
            variant="outline"
            className="h-24 flex-col transition-all duration-300 hover:shadow-lg hover:scale-105 hover:bg-primary hover:text-primary-foreground dark:hover:text-white"
            onClick={() => router.push("/admin/settings")}
          >
            <Settings className="h-8 w-8 mb-2" />
            <span>Paramètres</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
