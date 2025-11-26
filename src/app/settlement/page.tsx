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
} from "lucide-react";
import { vacationService, settlementService } from "@/services/apiService";
import { Vacation, Settlement } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function SettlementDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/settlement/login");
      return;
    }

    if (user?.role?.name !== "supervisor" && user?.role?.name !== "admin") {
      setError("Accès réservé aux percepteurs et administrateurs");
      return;
    }

    loadData();
  }, [isAuthenticated, user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vacationsData, settlementsData] = await Promise.all([
        vacationService.getAll(),
        settlementService.getAll(),
      ]);

      // Filter closed vacations from today
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const closedToday = vacationsData.filter(
        (v) =>
          v.status === "closed" && v.endTime && new Date(v.endTime) >= today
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
    const settlement = settlements.find((s) => s.vacationId === vacationId);
    return settlement?.status || "pending";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            <Clock className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
      case "approved":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Validée
          </Badge>
        );
      case "disputed":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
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
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
    (v) => getSettlementStatus(v.id) === "pending"
  );
  const approvedCount = vacations.filter(
    (v) => getSettlementStatus(v.id) === "approved"
  ).length;
  const disputedCount = vacations.filter(
    (v) => getSettlementStatus(v.id) === "disputed"
  ).length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>En attente de reddition</CardDescription>
            <CardTitle className="text-3xl">
              {pendingVacations.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />À traiter
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Validées aujourd'hui</CardDescription>
            <CardTitle className="text-3xl">{approvedCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4" />
              Complétées
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>En révision</CardDescription>
            <CardTitle className="text-3xl">{disputedCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />À vérifier
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vacations List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Vacations du jour
          </CardTitle>
          <CardDescription>
            Liste des vacations terminées nécessitant une reddition
          </CardDescription>
        </CardHeader>
        <CardContent>
          {vacations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune vacation à traiter pour le moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vacations.map((vacation) => {
                const status = getSettlementStatus(vacation.id);
                return (
                  <div
                    key={vacation.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">
                          {vacation.vacationType?.name || "Vacation"}
                        </h3>
                        {getStatusBadge(status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Caissier:</span>{" "}
                          {vacation.caissier?.fullName}
                        </div>
                        <div>
                          <span className="font-medium">Voie:</span>{" "}
                          {vacation.lane?.name}
                        </div>
                        <div>
                          <span className="font-medium">Période:</span>{" "}
                          {format(new Date(vacation.startDatetime), "HH:mm", {
                            locale: fr,
                          })}
                          {vacation.endTime &&
                            ` - ${format(new Date(vacation.endTime), "HH:mm", { locale: fr })}`}
                        </div>
                        <div>
                          <span className="font-medium">Recette système:</span>{" "}
                          <span className="font-bold text-foreground">
                            {(vacation.totalRevenue || 0).toFixed(2)} €
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() =>
                        router.push(`/settlement/create/${vacation.id}`)
                      }
                      variant={status === "pending" ? "default" : "outline"}
                    >
                      {status === "pending"
                        ? "Créer reddition"
                        : "Voir détails"}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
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
