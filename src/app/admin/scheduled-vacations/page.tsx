"use client";

import { useState, useEffect } from "react";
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
import { ArrowLeft, Calendar, Clock, User, Route, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useRouter } from "next/navigation";
import { vacationService } from "@/services/apiService";
import { Vacation } from "@/types";

function ScheduledVacationsContent() {
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [loading, setLoading] = useState(true);
const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    loadScheduledVacations();
  }, []);

  const loadScheduledVacations= async (page: number = currentPage)=> {
    try {
      const data = await vacationService.getScheduled(page, itemsPerPage);
      setVacations(data.data);
      setTotalPages(Math.ceil(data.total / itemsPerPage));
      setCurrentPage(data.totalPages);
    } catch (error) {
      console.error("Error loading scheduled vacations:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "scheduled":
        return <Badge className="bg-blue-100 text-blue-800">Programmée</Badge>;
      case "closed":
        return <Badge className="bg-gray-100 text-gray-800">Fermée</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800">Annulée</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center space-x-4 mb-6">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-3xl font-bold">Vacations Programmées</h1>
          </div>
          <div className="text-center py-12">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-600 dark:from-amber-800 dark:via-yellow-800 dark:to-orange-800 shadow-xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Vacations Programmées
                </h1>
                <p className="text-sm text-amber-100">
                  Gestion des vacations programmées
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-amber-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-amber-100">Heure</p>
                <p className="font-mono font-semibold text-white">
                  {new Date().toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Vacations Programmées
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion et suivi des vacations programmées
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
            <Button
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg"
              onClick={() => router.push("/admin/scheduled-vacations/create")}
            >
              Nouvelle Vacation
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vacations.map((vacation, index) => {
              const colors = [
                "border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50 to-white dark:from-amber-900/20 dark:to-gray-800",
                "border-l-4 border-l-orange-500 bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/20 dark:to-gray-800",
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-yellow-900/20 dark:to-gray-800",
                "border-l-4 border-l-lime-500 bg-gradient-to-r from-lime-50 to-white dark:from-lime-900/20 dark:to-gray-800",
                "border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-900/20 dark:to-gray-800",
                "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white dark:from-teal-900/20 dark:to-gray-800",
              ];
              const colorClass = colors[index % colors.length];

              return (
                <Card
                  key={vacation.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold">
                            {vacation.id.slice(-2)}
                          </div>
                          <span className="text-gray-900 dark:text-white">
                            Vacation {vacation.id}
                          </span>
                          {getStatusBadge(vacation.status)}
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          {vacation.vacationType?.name}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 mb-4">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-5 w-5 text-amber-500" />
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Date
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {new Date(vacation.startTime).toLocaleDateString(
                              "fr-FR"
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-orange-500" />
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Horaires
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {vacation.vacationType?.startTime} -{" "}
                            {vacation.vacationType?.endTime}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Route className="h-5 w-5 text-yellow-500" />
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Voie
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {vacation.lane?.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-lime-500" />
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Caissier
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {vacation.cashier?.fullName}{" "}
                            {vacation.cashier?.phone}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 dark:text-gray-400 text-sm">
                          Solde d'ouverture
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {vacation.openingBalance.toFixed(2)} €
                        </span>
                      </div>
                      {vacation.totalRevenue && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 dark:text-gray-400 text-sm">
                            Revenus
                          </span>
                          <span className="font-bold text-green-600 dark:text-green-400">
                            {vacation.totalRevenue.toFixed(2)} €
                          </span>
                        </div>
                      )}
                      {vacation.transactionCount && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 dark:text-gray-400 text-sm">
                            Transactions
                          </span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {vacation.transactionCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {vacations.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune vacation programmée
              </h3>
              <p className="text-gray-500">
                Il n'y a actuellement aucune vacation programmée.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ScheduledVacationsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <ScheduledVacationsContent />
    </ProtectedRoute>
  );
}
