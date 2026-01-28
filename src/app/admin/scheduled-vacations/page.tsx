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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  User,
  Route,
  Edit,
  Trash2,
  Plus,
  UserCog,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  vacationService,
  laneService,
  cashierService,
  vacationTypeService,
} from "@/services/apiService";
import { Vacation, Lane, Cashier, VacationType } from "@/types";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from "@/components/ui/pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VacationForm } from "@/components/VacationForm";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { VacationCalendar } from "@/components/admin/VacationCalendar";
import { VacationScheduleManager } from "@/components/admin/VacationScheduleManager";
import { ReplaceCashierDialog } from "./replace-cashier-dialog";
import { cn } from "@/lib/utils";

function ScheduledVacationsContent() {
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedVacation, setSelectedVacation] = useState<Vacation | null>(
    null
  );
  const [isReplaceCashierModalOpen, setIsReplaceCashierModalOpen] = useState(false);
  const [vacationToReplace, setVacationToReplace] = useState<Vacation | null>(null);
  const [newCashierId, setNewCashierId] = useState<string>("");
  const [cashiers, setCashiers] = useState<Cashier[]>([]);

  // Calendar states
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    status: "",
    laneId: "",
    caissierId: "",
    vacationTypeId: "",
    startDate: "",
    search: "",
  });

  // Data for filters
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);


  const todayVacations = selectedDate ? vacations.filter((v) => {
    const vacationDate = new Date(v.date);
    return (
      vacationDate.getFullYear() === selectedDate.getFullYear() &&
      vacationDate.getMonth() === selectedDate.getMonth() &&
      vacationDate.getDate() === selectedDate.getDate()
    );
  }) : [];
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadScheduledVacations();
  }, [currentPage, filters]);

  const loadData = async () => {
    try {
      const [lanesData, cashiersData, vacationTypesData] = await Promise.all([
        laneService.getAll(),
        cashierService.getAll(),
        vacationTypeService.getAll(),
      ]);
      setLanes(lanesData);
      setCashiers(cashiersData);
      setVacationTypes(vacationTypesData);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const loadScheduledVacations = async (page: number = currentPage) => {
    try {
      const data = await vacationService.getScheduled(
        page,
        itemsPerPage,
        filters.status || undefined,
        filters.laneId || undefined,
        filters.caissierId || undefined,
        filters.vacationTypeId || undefined,
        filters.startDate || undefined,
        filters.search || undefined
      );
      setVacations(data.data);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
    } catch (error) {
      console.error("Error loading scheduled vacations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    const newValue = value === "all" ? "" : value;
    setFilters((prev) => ({ ...prev, [key]: newValue }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      status: "",
      laneId: "",
      caissierId: "",
      vacationTypeId: "",
      startDate: "",
      search: "",
    });
    setCurrentPage(1);
  };

  const handleEdit = (vacation: Vacation) => {
    setSelectedVacation(vacation);
    setIsEditModalOpen(true);
  };

  const handleCreate = () => {
    setIsCreateModalOpen(true);
  };

  const handleModalClose = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setSelectedVacation(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    loadScheduledVacations(); // Reload the list
  };

  const handleDelete = async (vacationId: string) => {
    try {
      await vacationService.delete(vacationId);
      toast.success("Vacation supprimée avec succès");
      loadScheduledVacations(); // Reload the list
    } catch (error) {
      console.error("Error deleting vacation:", error);
      toast.error("Erreur lors de la suppression de la vacation");
    }
  };

  const handleReplaceCashier = (vacation: Vacation) => {
    setVacationToReplace(vacation);
    setNewCashierId("");
    setIsReplaceCashierModalOpen(true);
  };

  const handleConfirmReplaceCashier = async (newCashierId: string) => {
    if (!vacationToReplace || !newCashierId) {
      toast.error("Veuillez sélectionner un caissier");
      return;
    }

    try {
      await vacationService.replaceCashier(vacationToReplace.id, newCashierId);
      toast.success("Caissier remplacé avec succès");
      setIsReplaceCashierModalOpen(false);
      loadScheduledVacations();
    } catch (error) {
      console.error("Error replacing cashier:", error);
      toast.error("Erreur lors du remplacement du caissier");
    }
  };

  useEffect(() => {
    const loadCashiers = async () => {
      try {
        const data = await cashierService.getAll();
        setCashiers(data);
      } catch (error) {
        console.error("Error loading cashiers:", error);
      }
    };
    loadCashiers();
  }, []);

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

  // Helper functions for calendar
  const getVacationsForDate = (date: Date) => {
    return vacations.filter((vacation) => {
      const vacationDate = new Date(vacation.date);
      return (
        vacationDate.getFullYear() === date.getFullYear() &&
        vacationDate.getMonth() === date.getMonth() &&
        vacationDate.getDate() === date.getDate()
      );
    });
  };

  const datesWithVacations = vacations.map(
    (vacation) => new Date(vacation.date)
  );

  const handleDateClick = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      setIsCalendarModalOpen(true);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <AdminTopBar
        title="Vacations Programmées"
        subtitle="Gestion des vacations programmées"
        icon={CalendarIcon}
        showBackButton
      />

      <div className="p-8 pt-28">
        <Tabs defaultValue="list" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="list">Liste</TabsTrigger>
            <TabsTrigger value="calendar">Calendrier</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Vacations Programmées
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Gestion et suivi des vacations programmées
                </p>
              </div>

          {/* Filters Section */}
          <Card className="mb-6 bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg">Filtres et Recherche</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search">Recherche</Label>
                  <Input
                    id="search"
                    placeholder="Nom caissier, pseudo..."
                    value={filters.search}
                    onChange={(e) =>
                      handleFilterChange("search", e.target.value)
                    }
                  />
                </div>

                    <div className="space-y-2">
                      <Label htmlFor="status">Statut</Label>
                      <Select
                        value={filters.status === "" ? "all" : filters.status}
                        onValueChange={(value) =>
                          handleFilterChange("status", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Tous les statuts" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les statuts</SelectItem>
                          <SelectItem value="scheduled">Programmée</SelectItem>
                          <SelectItem value="online">Active</SelectItem>
                          <SelectItem value="closed">Fermée</SelectItem>
                          <SelectItem value="cancelled">Annulée</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lane">Voie</Label>
                      <Select
                        value={filters.laneId}
                        onValueChange={(value) =>
                          handleFilterChange("laneId", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Toutes les voies" />
                        </SelectTrigger>  
                        <SelectContent>
                          <SelectItem value="all">Toutes les voies</SelectItem>
                          {lanes.map((lane) => (
                            lane.id && (
                              <SelectItem key={lane.id} value={lane.id}>
                                {lane.name}
                              </SelectItem>
                            )
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cashier">Caissier</Label>
                      <Select
                        value={
                          filters.caissierId === "" ? "all" : filters.caissierId
                        }
                        onValueChange={(value) =>
                          handleFilterChange("caissierId", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Tous les caissiers" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">
                            Tous les caissiers
                          </SelectItem>
                          {cashiers.map((cashier) => (
                            <SelectItem key={cashier.id} value={cashier.id}>
                              {cashier.fullName} ({cashier.pseudo})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="vacationType">Type de Vacation</Label>
                      <Select
                        value={filters.vacationTypeId}
                        onValueChange={(value) =>
                          handleFilterChange("vacationTypeId", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Tous les types" />
                        </SelectTrigger>
                        <SelectContent>
                          {vacationTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="startDate">Date de début</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={filters.startDate}
                        onChange={(e) =>
                          handleFilterChange("startDate", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <Button
                      variant="outline"
                      onClick={clearFilters}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      Effacer les filtres
                    </Button>
                    <Button
                      className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg"
                      onClick={handleCreate}
                    >
                      Nouvelle Vacation
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {vacations.map((vacation, index) => {
                  const colors = [
                    "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                    "border-l-4 border-l-yellow-600 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950",
                    "border-l-4 border-l-yellow-400 bg-gradient-to-r from-slate-50 to-white dark:from-blue-950 dark:to-slate-900",
                    "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                    "border-l-4 border-l-yellow-600 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-blue-950",
                    "border-l-4 border-l-yellow-400 bg-gradient-to-r from-yellow-50 to-white dark:from-blue-950 dark:to-slate-900",
                  ];
                  const colorClass = colors[index % colors.length];

                  return (
                    <Card
                      key={vacation.id}
                      className={`group transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${colorClass} border-0 shadow-lg overflow-hidden`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold text-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                                {vacation.caissier?.pseudo?.[0] || "?"}
                              </div>
                              <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-green-500 border-2 border-white dark:border-slate-800"></div>
                            </div>
                            <div className="space-y-1">
                              <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
                                {vacation.caissier?.fullName || "Caissier"}
                              </CardTitle>
                              <div className="flex items-center gap-2">
                                {getStatusBadge(vacation.status)}
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {vacation.vacationType?.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white/50 dark:bg-slate-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1 flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3" />
                              Date
                            </p>
                            <p className="text-base font-bold text-gray-900 dark:text-white">
                              {new Date(
                                vacation.date
                              ).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short' })}
                            </p>
                          </div>
                          <div className="bg-white/50 dark:bg-slate-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Horaires
                            </p>
                            <p className="text-base font-bold text-gray-900 dark:text-white">
                              {vacation.vacationType?.startTime?.substring(0, 5)} - {vacation.vacationType?.endTime?.substring(0, 5)}
                            </p>
                          </div>
                          <div className="bg-white/50 dark:bg-slate-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50 col-span-2">
                            <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1 flex items-center gap-1">
                              <Route className="h-3 w-3" />
                              Voie
                            </p>
                            <p className="text-base font-bold text-gray-900 dark:text-white">
                              {vacation.lane?.name || "Non assignée"}
                            </p>
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-slate-950/50 dark:to-blue-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">
                              Solde d'ouverture
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {vacation.openingBalance.toFixed(2)} CFA
                            </span>
                          </div>
                          {vacation.totalRevenue && (
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">
                                Revenus
                              </span>
                              <span className="font-bold text-green-600 dark:text-green-400 text-sm">
                                {vacation.totalRevenue.toFixed(2)} CFA
                              </span>
                            </div>
                          )}
                          {vacation.transactionCount && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">
                                Transactions
                              </span>
                              <span className="font-bold text-yellow-600 dark:text-yellow-400 text-sm">
                                {vacation.transactionCount}
                              </span>
                            </div>
                          )}

                        </div>
                        
                          {/* Action Buttons */}
                          <div className="flex flex-col gap-2 pt-3 border-t border-gray-200/50 dark:border-gray-700/50">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(vacation)}
                                disabled={vacation.status === "active" || vacation.status === "close"}
                                className="flex-1 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 hover:from-yellow-500/20 hover:to-yellow-600/20 border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                Modifier
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={vacation.status === "active" || vacation.status === "close"}
                                    className="flex-1 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 border-red-300 dark:border-red-800/50 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Supprimer
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Confirmer la suppression
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Êtes-vous sûr de vouloir supprimer cette
                                      vacation ? Cette action est irréversible.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(vacation.id)}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      Supprimer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                            {(vacation.status === "active") && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReplaceCashier(vacation)}
                                className="w-full bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 border-blue-300 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                              >
                                <UserCog className="h-4 w-4 mr-1" />
                                Remplacer caissier
                              </Button>
                            )}
                          </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {vacations.length === 0 && !loading && (
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Aucune vacation trouvée
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Aucune vacation ne correspond aux critères de recherche.
                  </p>
                </div>
              )}
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() =>
                            setCurrentPage(Math.max(1, currentPage - 1))
                          }
                          className={
                            currentPage === 1
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <PaginationItem key={page}>
                            <PaginationLink
                              onClick={() => setCurrentPage(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      )}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() =>
                            setCurrentPage(
                              Math.min(totalPages, currentPage + 1)
                            )
                          }
                          className={
                            currentPage === totalPages
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="calendar">
             <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Gestion des vacations</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">Planifiez et gérez les vacations des caissiers</p>
        </div>
        <Button  
        onClick={handleCreate}
        className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle vacation
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Calendar & Schedule Manager */}
        <div className="space-y-1 lg:col-span-2">
          <VacationCalendar
            vacations={vacations}
            onDateSelect={(date) => {
              if (!date) {
                setSelectedDate(undefined);
                return;
              }
              setSelectedDate(date);
            }}
            selectedDate={selectedDate}
          />

          {/* Today's Vacations */}
         
        </div>

        {/* Vacation Schedules Manager */}
       <div className="space-y-1 lg:col-span-2">

           <Card className={cn(
             "transition-all duration-300 border-yellow-400/30 dark:border-yellow-500/30",
             selectedDate && "ring-2 ring-yellow-400/50 shadow-lg "
           )}>
            <CardHeader className={cn(
              "transition-all duration-300",
              selectedDate && "bg-gradient-to-r from-yellow-50 to-slate-50 dark:from-slate-900 dark:to-blue-950"
            )}>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                  <span className={cn(
                    "transition-all duration-300",
                    selectedDate ? "text-gray-900 dark:text-white font-semibold" : "text-muted-foreground"
                  )}>
                    {selectedDate ? `Vacations du ${new Date(selectedDate as Date).toLocaleDateString("fr-FR")}` : "Sélectionnez une date"}
                  </span>
                </div>
                <Badge variant={selectedDate ? "default" : "secondary"} className={cn(
                  "transition-all duration-300",
                  selectedDate && "bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900"
                )}>
                  {todayVacations.length} vacation{todayVacations.length !== 1 ? 's' : ''}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayVacations.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">Aucune vacation pour cette date</div>
              ) : (
                <div className="space-y-3">
                  {todayVacations.map((vacation) => (
                    <div
                      key={vacation.id}
                      className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{vacation.caissier?.fullName}</p>
                          <Badge
                            variant={
                              vacation.status === "active"
                                ? "default"
                                : vacation.status === "closed"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="capitalize"
                          >
                            {vacation.status === "active"
                              ? "Active"
                              : vacation.status === "closed"
                                ? "Terminée"
                                : "Programmée"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{vacation.lane?.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {vacation.vacationType?.startTime} - {vacation.vacationType?.endTime}
                        </div>
                      </div>
                      <div className="text-right from-yellow-500 to-yellow-600">
                        <p className="text-sm text-muted-foreground ">Solde ouverture</p>
                        <p className="text-xl font-bold">{vacation.openingBalance.toFixed(2)} CFA</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Vacation Dialog */}
   
    </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="w-[95vw] max-w-3xl lg:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Nouvelle Vacation</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-300">
              Renseignez les informations pour programmer une nouvelle vacation
            </DialogDescription>
          </DialogHeader>
          <VacationForm
            onSuccess={handleModalSuccess}
            onCancel={handleModalClose}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="w-[95vw] max-w-3xl lg:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Modifier la Vacation</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-300">
              Modifiez les informations de la vacation
            </DialogDescription>
          </DialogHeader>
          <VacationForm
            vacation={selectedVacation || undefined}
            onSuccess={handleModalSuccess}
            onCancel={handleModalClose}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isCalendarModalOpen} onOpenChange={setIsCalendarModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Vacations du {selectedDate?.toLocaleDateString("fr-FR")}
            </DialogTitle>
            <DialogDescription>
              Liste des vacations programmées pour cette date
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedDate &&
              getVacationsForDate(selectedDate).map((vacation, index) => {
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
                    className={`${colorClass} border-0 shadow-sm`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold text-sm">
                            {vacation.caissier?.pseudo?.[0] || "?"}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {vacation.caissier?.fullName ||
                                "Caissier inconnu"}{" "}
                              ({vacation.caissier?.pseudo || "Pseudo inconnu"})
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {vacation.vacationType?.name} •{" "}
                              {vacation.lane?.name}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {vacation.vacationType?.startTime || "--:--"} -{" "}
                            {vacation.vacationType?.endTime || "--:--"}
                          </p>
                          {getStatusBadge(vacation.status)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            {selectedDate && getVacationsForDate(selectedDate).length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                Aucune vacation programmée pour cette date.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ReplaceCashierDialog
        open={isReplaceCashierModalOpen}
        onOpenChange={setIsReplaceCashierModalOpen}
        vacation={vacationToReplace}
        cashiers={cashiers}
        onConfirm={handleConfirmReplaceCashier}
      />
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
