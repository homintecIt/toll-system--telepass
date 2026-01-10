"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Loader2,
  FileCheck,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Calculator,
  TrendingUp,
  Users,
  Calendar,
  Shield,
  Activity,
} from "lucide-react";
import { vacationService, settlementService } from "@/services/apiService";
import { Vacation, Settlement, SettlementStats } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function SettlementDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [settlements, setSettlements] = useState<SettlementStats>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/settlement/login");
      return;
    }

    if (user?.role?.name !== "PERCEPTEUR" && user?.role?.name !== "ADMIN") {
      setError("Accès réservé aux percepteurs et administrateurs");
      return;
    }

    loadData();
  }, [isAuthenticated, user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vacationsData,settlementsData] = await Promise.all([
        vacationService.getAll(),
        settlementService.getStats(),
      ]);

      // Filter closed vacations from today
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const closedToday = vacationsData.filter(
        (v) =>
          v.status === "close" 
      );

      setVacations(closedToday);
    setSettlements(settlementsData);
    } catch (err) {
      setError("Erreur lors du chargement des données");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSettlementStatus = (vacationId: string) => {
    const settlement = vacations.find((s) => s.id === vacationId);
    return settlement?.status || "close";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "close":
        return (
          <Badge
            variant="outline"
            className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/50"
          >
            <Clock className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
      case "approved":
        return (
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/50"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Validée
          </Badge>
        );
      case "disputed":
        return (
          <Badge
            variant="outline"
            className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800/50"
          >
            <AlertCircle className="h-3 w-3 mr-1" />
            En révision
          </Badge>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="relative">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full animate-pulse"></div>
          <Loader2 className="absolute top-2 left-2 h-12 w-12 animate-spin text-emerald-500" />
        </div>
        <p className="text-emerald-600 dark:text-emerald-400 font-medium">Chargement du tableau de bord...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const pendingVacations = vacations.filter(
    (v) => getSettlementStatus(v.id) === "close"
  );
  const approvedCount = settlements?.approved;
  const disputedCount = settlements?.disputed;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-900 dark:via-emerald-950/20 dark:to-gray-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
              <Calculator className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Tableau de Bord Reddition
              </h1>
              <p className="text-emerald-600 dark:text-emerald-400">
                Gestion des redditions de vacations
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/50">
              <Shield className="w-3 h-3 mr-1" />
              {user?.role?.name}
            </Badge>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-emerald-200 dark:border-emerald-800/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <TrendingUp className="w-4 h-4 text-amber-500" />
            </div>
            <CardDescription className="text-amber-600 dark:text-amber-400 font-medium">
              En attente de reddition
            </CardDescription>
            <CardTitle className="text-4xl font-bold text-amber-700 dark:text-amber-300">
              {pendingVacations.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
              <Activity className="h-4 w-4" />
              À traiter aujourd'hui
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-emerald-200 dark:border-emerald-800/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <CardDescription className="text-emerald-600 dark:text-emerald-400 font-medium">
              Redditions validées
            </CardDescription>
            <CardTitle className="text-4xl font-bold text-emerald-700 dark:text-emerald-300">
              {approvedCount || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="h-4 w-4" />
              Complétées avec succès
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-emerald-200 dark:border-emerald-800/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              </div>
              <TrendingUp className="w-4 h-4 text-rose-500" />
            </div>
            <CardDescription className="text-rose-600 dark:text-rose-400 font-medium">
              En révision
            </CardDescription>
            <CardTitle className="text-4xl font-bold text-rose-700 dark:text-rose-300">
              {disputedCount || 0}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4" />
              À vérifier
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vacations List */}
      <Card className="backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-emerald-200 dark:border-emerald-800/50 shadow-xl">
        <CardHeader className="pb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                  Vacations du jour
                </CardTitle>
                <CardDescription className="text-emerald-600 dark:text-emerald-400">
                  Liste des vacations terminées nécessitant une reddition
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/50">
              {vacations.length} vacations
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {vacations.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileCheck className="w-10 h-10 text-emerald-500 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Aucune vacation à traiter
              </h3>
              <p className="text-emerald-600 dark:text-emerald-400">
                Toutes les vacations ont été traitées pour le moment
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {vacations.map((vacation) => {
                const status = getSettlementStatus(vacation.id);
                return (
                  <div
                    key={vacation.id}
                    className="group p-6 bg-white/50 dark:bg-gray-800/50 rounded-xl border border-emerald-200 dark:border-emerald-800/50 hover:bg-white dark:hover:bg-gray-800/80 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {vacation.vacationType?.name || "Vacation"}
                          </h3>
                          {getStatusBadge(status)}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center space-x-2">
                            <Users className="w-4 h-4 text-emerald-500" />
                            <span className="text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Caissier:</span> {vacation.caissier?.fullName}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Shield className="w-4 h-4 text-emerald-500" />
                            <span className="text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Voie:</span> {vacation.lane?.name}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-emerald-500" />
                            <span className="text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Période:</span> {format(new Date(vacation.startDatetime), "dd-MM-yy HH:mm", {
                                locale: fr,
                              })}
                              {vacation.endDatetime &&
                                ` - ${format(new Date(vacation.endDatetime), "HH:mm", { locale: fr })}`}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() =>
                          router.push(`/settlement/create/${vacation.id}`)
                        }
                        variant={status === "close" ? "default" : "outline"}
                        className={`ml-4 ${
                          status === "close"
                            ? "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-900/20"
                        }`}
                      >
                        {status === "close"
                          ? "Faire une reddition"
                          : "Voir détails"}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
