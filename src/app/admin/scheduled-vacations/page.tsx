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
  Loader2,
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
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { VacationUpdateForm } from "@/components/VacationUpdateForm";

function ScheduledVacationsContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);
  const [selectedVacation, setSelectedVacation] = useState<Vacation | null>(
    null
  );
  const [newCashierId, setNewCashierId] = useState("");
  const [replacingCashier, setReplacingCashier] = useState(false);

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
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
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

  const handleReplaceCashier = (vacation: Vacation) => {
    setSelectedVacation(vacation);
    setNewCashierId("");
    setIsReplaceModalOpen(true);
  };

  const handleCreate = () => {
    setIsCreateModalOpen(true);
  };

  const handleModalClose = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsReplaceModalOpen(false);
    setSelectedVacation(null);
    setNewCashierId("");
  };

  const handleModalSuccess = () => {
    handleModalClose();
    loadScheduledVacations(); // Reload the list
  };

  const handleDelete = async (vacationId: string) => {
    try {
      await vacationService.delete(vacationId);
      toast.success(t('vacationDeleted'));
      loadScheduledVacations(); // Reload the list
    } catch (error) {
      console.error("Error deleting vacation:", error);
      toast.error(t('errorDeletingVacation'));
    }
  };

  const handleConfirmReplaceCashier = async () => {
    if (!selectedVacation || !newCashierId) {
      toast.error("Veuillez sélectionner un caissier");
      return;
    }

    setReplacingCashier(true);
    try {
      await vacationService.update(selectedVacation.id, {
        vacationTypeId: selectedVacation.vacationTypeId,
        laneId: selectedVacation.laneId,
        caissierId: newCashierId,
        date: new Date(selectedVacation.date),
        status: selectedVacation.status,
        openingBalance: selectedVacation.openingBalance,
      });
      toast.success("Caissier remplacé avec succès");
      handleModalClose();
      loadScheduledVacations();
    } catch (error) {
      console.error("Error replacing cashier:", error);
      toast.error("Erreur lors du remplacement du caissier");
    } finally {
      setReplacingCashier(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">{t('activeStatus')}</Badge>;
      case "scheduled":
        return <Badge className="bg-blue-100 text-blue-800">{t('scheduledStatus')}</Badge>;
      case "closed":
        return <Badge className="bg-gray-100 text-gray-800">{t('closedStatus')}</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800">{t('cancelledStatus')}</Badge>;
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
              {t('backButton')}
            </Button>
            <h1 className="text-3xl font-bold">{t('scheduledVacationsLabel')}</h1>
          </div>
          <div className="text-center py-12">{t('loadingText')}...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title={t('scheduledVacationsLabel')}
        subtitle="Gestion des vacations programmées"
        icon={CalendarIcon}
        showBackButton
      />

      <div className="p-8 pt-28">
        <Tabs defaultValue="list" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="list">{t('listTab')}</TabsTrigger>
            <TabsTrigger value="calendar">{t('calendarTab')}</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <div className="max-w-7xl mx-auto">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {t('scheduledVacationsTitle')}
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  {t('scheduledVacationsDescription')}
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
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg"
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
                            {vacation.caissier?.pseudo?.[0] || "?"}

                              </div>
                              <span className="text-gray-900 dark:text-white">
                                Vacation {index + 1}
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
                            <CalendarIcon className="h-5 w-5 text-amber-500" />
                            <div>
                              <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                                Date
                              </p>
                              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                {new Date(
                                  vacation.date
                                ).toLocaleDateString("fr-FR")}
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
                                {vacation.caissier?.fullName} (
                                {vacation.caissier?.pseudo})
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
                              {vacation.openingBalance.toFixed(2)} CFA
                            </span>
                          </div>
                          {vacation.totalRevenue && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500 dark:text-gray-400 text-sm">
                                Revenus
                              </span>
                              <span className="font-bold text-green-600 dark:text-green-400">
                                {vacation.totalRevenue.toFixed(2)} CFA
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

                          {/* Action Buttons */}
                          <div className="flex justify-end space-x-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReplaceCashier(vacation)}
                              disabled={vacation.status === "close" || vacation.status === "active"}
                              className="text-purple-600 border-purple-200 hover:bg-purple-50 dark:text-purple-400 dark:border-purple-800 dark:hover:bg-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <UserCog className="h-4 w-4 mr-1" />
                              Remplacer
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(vacation)}
                              disabled={vacation.status === "close" || vacation.status === "active"}
                              className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Modifier
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={vacation.status === "close" || vacation.status === "active"}
                                  className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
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
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {vacations.length === 0 && !loading && (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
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
          <h1 className="text-3xl font-bold">Gestion des vacations</h1>
          <p className="text-sm text-muted-foreground">Planifiez et gérez les vacations des caissiers</p>
        </div>
        <Button  
        onClick={handleCreate}
        
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle vacation
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Calendar & Schedule Manager */}
        <div className="space-y-1 lg:col-span-2">
          <VacationCalendar vacations={vacations} onDateSelect={(date) => setSelectedDate(date instanceof Date ? date : new Date(date))} selectedDate={selectedDate ?? undefined} />

          {/* Today's Vacations */}
         
        </div>

        {/* Vacation Schedules Manager */}
       <div className="space-y-1 lg:col-span-2">

           <Card className={cn(
             "transition-all duration-300",
             selectedDate && "ring-2 ring-blue-300 shadow-lg "
           )}>
            <CardHeader className={cn(
              "transition-all duration-300",
              selectedDate && "bg-blue-50 dark:bg-blue-950/20"
            )}>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  <span className={cn(
                    "transition-all duration-300",
                    selectedDate ? "text-blue-700 dark:text-blue-300 font-semibold" : "text-muted-foreground"
                  )}>
                    {selectedDate ? `Vacations du ${new Date(selectedDate as Date).toLocaleDateString("fr-FR")}` : "Sélectionnez une date"}
                  </span>
                </div>
                <Badge variant={selectedDate ? "default" : "secondary"} className={cn(
                  "transition-all duration-300",
                  selectedDate && "bg-blue-600"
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
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Solde ouverture</p>
                        <p className="text-xl font-bold text-primary">{vacation.openingBalance.toFixed(2)} CFA</p>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nouvelle Vacation</DialogTitle>
            <DialogDescription>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier la Vacation</DialogTitle>
            <DialogDescription>
              Modifiez les informations de la vacation
            </DialogDescription>
          </DialogHeader>
          <VacationUpdateForm
            vacation={selectedVacation || undefined}
            onSuccess={handleModalSuccess}
            onCancel={handleModalClose}
          />
        </DialogContent>
      </Dialog>

      {/* Replace Cashier Modal */}
      <Dialog open={isReplaceModalOpen} onOpenChange={setIsReplaceModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5 text-purple-600" />
              Remplacer le Caissier
            </DialogTitle>
            <DialogDescription>
              Sélectionnez un nouveau caissier pour cette vacation
            </DialogDescription>
          </DialogHeader>
          
          {selectedVacation && (
            <div className="space-y-4">
              {/* Current Cashier Info */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Caissier actuel</div>
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold">
                    {selectedVacation.caissier?.pseudo?.[0] || "?"}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {selectedVacation.caissier?.fullName}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedVacation.caissier?.pseudo}
                    </div>
                  </div>
                </div>
              </div>

              {/* New Cashier Selection */}
              <div className="space-y-2">
                <Label htmlFor="newCashier" className="text-sm font-semibold">
                  Nouveau Caissier <span className="text-red-500">*</span>
                </Label>
                <Select value={newCashierId} onValueChange={setNewCashierId}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Sélectionner un caissier" />
                  </SelectTrigger>
                  <SelectContent>
                    {cashiers
                      .filter(c => c.active && c.id !== selectedVacation.caissierId)
                      .map((cashier) => (
                        <SelectItem key={cashier.id} value={cashier.id}>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">{cashier.fullName}</span>
                            <span className="text-gray-500 text-sm">({cashier.pseudo})</span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Vacation Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                <div className="text-xs text-blue-600 dark:text-blue-400 mb-2 font-semibold">Informations de la vacation</div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Date:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {new Date(selectedVacation.date).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Voie:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedVacation.lane?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedVacation.vacationType?.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-2">
                <Button
                  variant="outline"
                  onClick={handleModalClose}
                  disabled={replacingCashier}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleConfirmReplaceCashier}
                  disabled={!newCashierId || replacingCashier}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {replacingCashier ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Remplacement...
                    </>
                  ) : (
                    <>
                      <UserCog className="mr-2 h-4 w-4" />
                      Confirmer le remplacement
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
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
                          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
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
