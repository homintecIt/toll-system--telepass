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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Download,
  FileText,
  Printer,
  LogOut,
  Search,
  Eye,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Cashier, Lane, VehicleCategory, Vacation, Transaction, VacationType } from "@/types";
import {
  cashierService,
  laneService,
  categoryService,
  reportService,
  vacationService,
  transactionService,
  vacationTypeService,
} from "@/services/apiService";
import { toast } from "sonner";

export default function ReportsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <ReportsContent />
    </ProtectedRoute>
  );
}

function ReportsContent() {
  const router = useRouter();
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    vacationType: "",
    cashierId: "",
    laneId: "all",
    categoryId: "all",
  });
  const [transactionFilters, setTransactionFilters] = useState({
    vacationId: "all",
    mode: "all",
    priceMin: "",
    priceMax: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vacationTypesData,cashiersData, lanesData, categoriesData, vacationsData] =
        await Promise.all([
          vacationTypeService.getAll(),
          cashierService.getAll(),
          laneService.getAll(),
          categoryService.getAll(),
          vacationService.getAll(),
         
        ]);
      setVacationTypes(vacationTypesData);
      setCashiers(cashiersData);
      setLanes(lanesData);
      setCategories(categoriesData);
      setVacations(vacationsData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    try {
      setLoadingTransactions(true);
      const apiFilters = {
        date: new Date(filters.date),
        //endDate: new Date(filters.endDate),
        cashierId: filters.cashierId || undefined,
        laneId: filters.laneId !== "all" ? filters.laneId : undefined,
        vehicleCategoryId:
          filters.categoryId !== "all" ? filters.categoryId : undefined,
        vacationId:
          transactionFilters.vacationId !== "all"
            ? transactionFilters.vacationId
            : undefined,
      };

      const allTransactions = await transactionService.getAll(apiFilters);

      // Apply client-side filters for mode and price
      let filteredTransactions = allTransactions;

      if (transactionFilters.mode !== "all") {
        filteredTransactions = filteredTransactions.filter(
          (t) => t.mode === transactionFilters.mode
        );
      }

      if (transactionFilters.priceMin) {
        const minPrice = parseFloat(transactionFilters.priceMin);
        filteredTransactions = filteredTransactions.filter(
          (t) => t.amount >= minPrice
        );
      }

      if (transactionFilters.priceMax) {
        const maxPrice = parseFloat(transactionFilters.priceMax);
        filteredTransactions = filteredTransactions.filter(
          (t) => t.amount <= maxPrice
        );
      }

      // Limit to 100 results for performance
      setTransactions(filteredTransactions.slice(0, 100));
    } catch (error) {
      console.error("Error loading transactions:", error);
      toast.error("Erreur lors du chargement des transactions");
    } finally {
      setLoadingTransactions(false);
    }
  };

  const generateReport = async () => {
    try {
      if (!filters.cashierId) {
        toast.error("Veuillez sélectionner un caissier");
        return;
      }

      const report = await reportService.getCashierReport(filters.date,filters.cashierId, {
        
        laneId: filters.laneId !== "all" ? filters.laneId : undefined,
        vehicleCategoryId:
          filters.categoryId !== "all" ? filters.categoryId : undefined,
      });

      toast.success("Rapport généré avec succès");
      console.log("Report:", report);
      // In real app, would download PDF or show report
    } catch (error) {
      toast.error("Erreur lors de la génération du rapport");
      console.error("Error generating report:", error);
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Header */}
      <header className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 dark:from-violet-800 dark:via-purple-800 dark:to-indigo-800 shadow-xl">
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
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Rapports et Statistiques
                </h1>
                <p className="text-sm text-violet-100">
                  Génération de rapports et analyses
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-violet-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-violet-100">Heure</p>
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
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Rapports
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Génération et consultation des rapports de performance
            </p>
          </div>

          <div className="grid gap-8">
            <Card className="border-l-4 border-l-violet-500 bg-gradient-to-r from-violet-50 to-white dark:from-violet-900/20 dark:to-gray-800 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="text-gray-900 dark:text-white">
                    Rapport Caissier
                  </span>
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                  Générer un rapport détaillé par caissier et période
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={filters.date}
                      onChange={(e) =>
                        setFilters({ ...filters, date: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                  <Label htmlFor="vacationType">Type de vacation</Label>
                  <Select
                    value={filters.vacationType}
                    onValueChange={(value) =>
                      setFilters({ ...filters, vacationType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Type vacation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Choisir le type de vacation</SelectItem>
                      {vacationTypes.map((vacationType) => (
                        <SelectItem key={vacationType.id} value={String(vacationType.id)}>
                          {vacationType.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                 </div>
                     <div className="space-y-2">
                  <Label htmlFor="cashier">Caissier</Label>
                  <Select
                    value={filters.cashierId}
                    onValueChange={(value) =>
                      setFilters({ ...filters, cashierId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un caissier" />
                    </SelectTrigger>
                    <SelectContent>
                      {cashiers.map((cashier) => (
                        <SelectItem key={cashier.id} value={cashier.id}>
                          {cashier?.fullName} (
                          {cashier.pseudo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                 </div>

                 <div className="space-y-2">
                  <Label htmlFor="lane">Voie (optionnel)</Label>
                  <Select
                    value={filters.laneId}
                    onValueChange={(value) =>
                      setFilters({ ...filters, laneId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les voies" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les voies</SelectItem>
                      {lanes.map((lane) => (
                        <SelectItem key={lane.id} value={String(lane.id)}> 
                        {lane.name}
                      </SelectItem>

                      ))}
                    </SelectContent>
                  </Select>
                 </div>
               
              {/*    <div className="space-y-2">
                  <Label htmlFor="category">Catégorie (optionnel)</Label>
                  <Select
                    value={filters.categoryId}
                    onValueChange={(value) =>
                      setFilters({ ...filters, categoryId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les catégories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les catégories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                 </div> */}
                 </div>

                 <div className="flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    onClick={generateReport}
                    className="flex-1 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white shadow-lg"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Générer Rapport
                  </Button>
                  <Button
                    variant="outline"
                    onClick={generateReport}
                    className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger PDF
                  </Button>
                </div>
                </CardContent>
               </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-l-4 border-l-purple-500 bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800 border-0 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3 text-lg">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                      <Printer className="h-5 w-5" />
                    </div>
                    <span className="text-gray-900 dark:text-white">
                      Coupon Vacation
                    </span>
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                    Imprimer le coupon de vacation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    className="w-full bg-white/50 hover:bg-white/80 border-gray-300"
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Générer Coupon
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800 border-0 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3 text-lg">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center text-white font-bold">
                      <Download className="h-5 w-5" />
                    </div>
                    <span className="text-gray-900 dark:text-white">
                      Reddition Percepteur
                    </span>
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                    Rapport de clôture et réconciliation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    className="w-full bg-white/50 hover:bg-white/80 border-gray-300"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Générer Reddition
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Transaction Viewing Section */}
            <Card className="border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-800 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                    <Eye className="h-5 w-5" />
                  </div>
                  <span className="text-gray-900 dark:text-white">
                    Visualisation des Passages
                  </span>
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                  Consulter et filtrer les transactions avec différents critères
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vacation">Vacation</Label>
                    <Select
                      value={transactionFilters.vacationId}
                      onValueChange={(value) =>
                        setTransactionFilters({
                          ...transactionFilters,
                          vacationId: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Toutes les vacations" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">
                          Toutes les vacations
                        </SelectItem>
                        {vacations.map((vacation) => (
                          <SelectItem key={vacation.id} value={vacation.id}>
                            {vacation.vacationType?.name} -{" "}
                            {vacation.cashier?.fullName}{" "}
                            {vacation.cashier?.pseudo}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mode">Mode</Label>
                    <Select
                      value={transactionFilters.mode}
                      onValueChange={(value) =>
                        setTransactionFilters({
                          ...transactionFilters,
                          mode: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Tous les modes" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les modes</SelectItem>
                        <SelectItem value="automatic">Automatique</SelectItem>
                        <SelectItem value="manual">Manuel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priceMin">Prix min (€)</Label>
                    <Input
                      id="priceMin"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={transactionFilters.priceMin}
                      onChange={(e) =>
                        setTransactionFilters({
                          ...transactionFilters,
                          priceMin: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priceMax">Prix max (€)</Label>
                    <Input
                      id="priceMax"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={transactionFilters.priceMax}
                      onChange={(e) =>
                        setTransactionFilters({
                          ...transactionFilters,
                          priceMax: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={loadTransactions}
                    disabled={loadingTransactions}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    {loadingTransactions ? "Chargement..." : "Rechercher"}
                  </Button>
                </div>

                {transactions.length > 0 && (
                  <div className="mt-6">
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>N° Ticket</TableHead>
                            <TableHead>Mode</TableHead>
                            <TableHead>Paiement</TableHead>
                            <TableHead>Catégorie</TableHead>
                            <TableHead>Plaque</TableHead>
                            <TableHead>Date/Heure</TableHead>
                            <TableHead className="text-right">
                              Montant
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.map((transaction) => (
                            <TableRow key={transaction.id}>
                              <TableCell className="font-mono font-semibold">
                                {transaction.ticketNumber}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    transaction.mode === "automatic"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {transaction.mode === "automatic"
                                    ? "Auto"
                                    : "Manuel"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  {transaction.paymentMethod}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {transaction.vehicleCategory?.label}
                              </TableCell>
                              <TableCell>{transaction.plate || "-"}</TableCell>
                              <TableCell>
                                {new Date(transaction.timestamp).toLocaleString(
                                  "fr-FR"
                                )}
                              </TableCell>
                              <TableCell className="text-right font-semibold">
                                {transaction.amount.toFixed(2)} €
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    {transactions.length >= 100 && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Affichage limité aux 100 premiers résultats. Affinez vos
                        filtres pour voir plus de résultats.
                      </p>
                    )}
                  </div>
                )}

                {transactions.length === 0 && !loadingTransactions && (
                  <div className="text-center py-12 text-muted-foreground">
                    Aucune transaction trouvée avec les filtres sélectionnés.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
