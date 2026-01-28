"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { debounce } from "lodash";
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
import { Cashier, Lane, VehicleCategory, Vacation, Transaction, VacationType,CashierReport,
 } from "@/types";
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
import { AdminTopBar } from "@/components/admin/AdminTopBar";

export default function ReportsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <ReportsContent />
    </ProtectedRoute>
  );
}

function ReportsContent() {
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    vacationTypeId: "all",
    cashierId: "all",
    laneId: "all",
  });
  const [transactionFilters, setTransactionFilters] = useState({
    mode: "all",
    categoryId: "all",
    priceMin: "",
    priceMax: "",
    page: 0,
    size: 100
  });
const [report, setReport] = useState<CashierReport | null>(null);
const [currentPage, setCurrentPage] = useState(0);
const [pageSize] = useState(100);
const [totalPages, setTotalPages] = useState(0);

const loadData = async () => {
  const apiFilters = {
    date: filters.date,
    cashierId: filters.cashierId !== "all" ? filters.cashierId : undefined,
    laneId: filters.laneId !== "all" ? filters.laneId : undefined,
    vacationTypeId: filters.vacationTypeId !== "all" ? filters.vacationTypeId : undefined,
  };
   
  try {
    //setLoading(true);
    const [vacationTypesData, lanesData, cashiersData,categoriesData] =
      await Promise.all([
        vacationTypeService.getAll(),
        laneService.getAllLaneByFilters(apiFilters),
        cashierService.getAllCashierByFilter(apiFilters),
        categoryService.getAll(),
      ]);
    setVacationTypes(vacationTypesData);
    setLanes(lanesData);
    setCashiers(cashiersData);
    setCategories(categoriesData);
  } catch (error) {
    console.error("Error loading data:", error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadData();
  }, [filters]);


  const loadTransactions = async () => {
      setCurrentPage(0);
      
    try {
      setLoadingTransactions(true);
      const dataFIlters = {
        date: filters.date,
        cashierId: filters.cashierId !== "all" ? filters.cashierId : undefined,
        laneId: filters.laneId !== "all" ? filters.laneId : undefined,
        vacationTypeId: filters.vacationTypeId !== "all" ? filters.vacationTypeId : undefined,
        vehicleCategoryId: transactionFilters.categoryId !== "all" ? transactionFilters.categoryId : undefined,
        mode : transactionFilters.mode !== "all" ? transactionFilters.mode : undefined,
        priceMIn: transactionFilters.priceMin !== "" ? parseFloat(transactionFilters.priceMin) : undefined,
        priceMax: transactionFilters.priceMax !== "" ? parseFloat(transactionFilters.priceMax) : undefined,
        page: currentPage,
        size: pageSize,
      };

       if (!dataFIlters.date) {
        toast.error("Veuillez sélectionner une date");
        return;
      }
      if (!dataFIlters.vacationTypeId) {
        toast.error("Veuillez sélectionner la vacation");
        return;
      }
      if (!dataFIlters.laneId) {
        toast.error("Veuillez sélectionner une voie");
        return;
      }
      if (!dataFIlters.cashierId) {
        toast.error("Veuillez sélectionner un caissier");
        return;
      }

      const allTransactions = await transactionService.getAllTransactionByFilters(dataFIlters);

      console.log(allTransactions)

      setTransactions(allTransactions.content);
      setTotalPages(allTransactions.totalPages);
      setCurrentPage(allTransactions.currentPage);
    } catch (error) {
      console.error("Error loading transactions:", error);
      toast.error("Erreur lors du chargement des transactions");
    } finally {
      setLoadingTransactions(false);
    }
  };

  const generateCoupon = async () => {
     const dataFIlters = {
        date: filters.date,
        cashierId: filters.cashierId !== "all" ? filters.cashierId : undefined,
        laneId: filters.laneId !== "all" ? filters.laneId : undefined,
        vacationTypeId: filters.vacationTypeId !== "all" ? filters.vacationTypeId : undefined,
      };

    try {
      if (!dataFIlters.date) {
        toast.error("Veuillez sélectionner une date");
        return;
      }
      if (!dataFIlters.vacationTypeId) {
        toast.error("Veuillez sélectionner la vacation");
        return;
      }
      if (!dataFIlters.laneId) {
        toast.error("Veuillez sélectionner une voie");
        return;
      }
      if (!dataFIlters.cashierId) {
        toast.error("Veuillez sélectionner un caissier");
        return;
      }
    const reportData = await reportService.getSessionCoupon(dataFIlters);
    setReport(reportData);

    toast.success("Rapport généré avec succès");
    printTicket(reportData);

    } catch (error) {
      toast.error("Erreur lors de la génération du rapport");
      console.error("Error generating report:", error);
    }
  };

  

  const printTicket = (report: CashierReport) => {
  if (!report) {
    console.error("Aucun rapport fourni pour l'impression.");
    return;
  }

  // Vérifie que categories existe et est un tableau
  const categories = Array.isArray(report.categories) ? report.categories : [];

  const categoriesTableRows = categories.length
    ? categories
        .map(
          (cat) => `
      <tr>
        <td>${cat.categoryName}</td>
        <td style="text-align:center;">${cat.count}</td>
        <td style="text-align:right;">${cat.totalAmount.toFixed(2)} FCFA</td>
      </tr>
    `
        )
        .join("")
    : `<tr><td colspan="3" style="text-align:center;">Aucune catégorie</td></tr>`;


  const ticketHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>Rapport de vacation</title>
  <style>
    @page { margin: 0; size: auto; }
    @media print { body { margin: 0; } .no-print { display: none; } }
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
    .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
    .row { display: flex; justify-content: space-between; margin: 10px 0; }
    .total { font-size: 18px; font-weight: bold; border-top: 1px solid #000; padding-top: 10px; margin-top: 20px; }
    table { width:100%; border-collapse: collapse; margin-top:20px; }
    th, td { padding: 5px 0; }
    th { border-bottom:1px solid #000; }
  </style>
</head>
<body>
  <div class="header">
    <h2>RAPPORT DE VACATION</h2>
    <h3>${report?.session?.lane?.toll?.name || "-"} / ${report?.session?.lane?.name || "-"}</h3>
    <p>Vacation ${report?.session?.vacationType?.name || "-"}</p>
  </div>

  <div class="content">
    <div class="row"><span>Caissier :</span><span>${report?.session?.caissier?.fullName || "-"} (${report?.session?.caissier?.email || "-"})</span></div>
    <div class="row"><span>Date de debut :</span><span>${report?.session?.date || "-"}</span></div>
    <div class="row"><span>Fin de vacation :</span><span>${formatDate(report?.session?.endDatetime)}</span></div>
    <div class="row"><span>Nombre de passages :</span><span>${report.totalPassages}</span></div>

    <table>
      <thead>
        <tr>
          <th>Catégorie</th>
          <th style="text-align:center;">Nombre</th>
          <th style="text-align:right;">Montant</th>
        </tr>
      </thead>
      <tbody>
        ${categoriesTableRows}
      </tbody>
    </table>

    <div class="total">
      <div class="row">
        <span>MONTANT TOTAL :</span>
        <span>${report.totalAmount.toFixed(2)} FCFA</span>
      </div>
    </div>
  </div>
</body>
</html>
`;

  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (iframeDoc) {
    iframeDoc.open();
    iframeDoc.write(ticketHtml);
    iframeDoc.close();

    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();

    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  }
};

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  const formatDate = (isoString: string | undefined | Date) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
const goToNextPage = () => {
  if (currentPage + 1 < totalPages) {
    setCurrentPage(currentPage + 1);
    setTransactionFilters({ ...transactionFilters, page: currentPage });
    loadTransactions();
  }
  };

const goToPreviousPage = () => {
  if (currentPage > 0) {
    
    setCurrentPage(currentPage - 1);
    setTransactionFilters({ ...transactionFilters, page: currentPage });
    loadTransactions(); 
  }
};

 const downloadReport = async () => {
     setDownloadLoading(true);
     const dataFIlters = {
        date: filters.date,
        cashierId: filters.cashierId !== "all" ? filters.cashierId : undefined,
        laneId: filters.laneId !== "all" ? filters.laneId : undefined,
        vacationTypeId: filters.vacationTypeId !== "all" ? filters.vacationTypeId : undefined,
        vehicleCategoryId: transactionFilters.categoryId !== "all" ? transactionFilters.categoryId : undefined,
        mode : transactionFilters.mode !== "all" ? transactionFilters.mode : undefined,
        priceMIn: transactionFilters.priceMin !== "" ? parseFloat(transactionFilters.priceMin) : undefined,
        priceMax: transactionFilters.priceMax !== "" ? parseFloat(transactionFilters.priceMax) : undefined,
        page: currentPage,
        size: pageSize,
      };
      const url = await reportService.downloadData(dataFIlters);
      setDownloadLoading(false);
      toast.success("Rapport téléchargé avec succès");

    }


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <AdminTopBar
        title="Rapports et Statistiques"
        subtitle="Génération de rapports et analyses"
        icon={FileText}
        showBackButton
      />

      <div className="p-8 pt-28">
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
            <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold">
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
                    <Label htmlFor="startDate">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={filters.date}
                      onChange={(e) =>
                        setFilters({ ...filters, date: e.target.value })
                      }
                    />
                  </div>
                  {/* <div className="space-y-2">
                    <Label htmlFor="startDate">Date debut</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={filters.startDate}
                      onChange={(e) =>
                        setFilters({ ...filters, startDate: e.target.value })
                      }
                    />
                  </div>
                    <div className="space-y-2">
                    <Label htmlFor="endDate">Date fin</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={filters.endDate}
                      onChange={(e) =>
                        setFilters({ ...filters, endDate: e.target.value })
                      }
                    />
                  </div> */}
                  <div className="space-y-2">
                  <Label htmlFor="vacationTypeId">Type de vacation</Label>
                  <Select
                    value={filters.vacationTypeId}
                    onValueChange={(value) =>
                      setFilters({ ...filters, vacationTypeId: value })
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
                  <Label htmlFor="lane">Voie</Label>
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
                      <SelectItem value="all">Choisir la voie</SelectItem>
                      {lanes.map((lane) => (
                        <SelectItem key={lane.id} value={String(lane.id)}> 
                        {lane.name}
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
                    <SelectItem value="all">Selectionner le caissier</SelectItem>
                      {cashiers.map((cashier) => (
                        <SelectItem key={cashier.id} value={cashier.id}>
                          {cashier?.fullName} (
                          {cashier.pseudo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                 </div>

                 </div>

                 {/* <div className="flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    onClick={generateReport}
                    className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300 hover:to-purple-600 text-white shadow-lg"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Générer Rapport
                  </Button>
                </div> */}
                </CardContent>
               </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950 border-0 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3 text-lg">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-slate-800 to-blue-950 flex items-center justify-center text-yellow-400 font-bold">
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
                   onClick={generateCoupon}
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Générer Coupon
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-yellow-600 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-blue-950 border-0 shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3 text-lg">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold">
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
            <Card className="border-l-4 border-l-yellow-400 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-lg">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-slate-800 to-blue-950 flex items-center justify-center text-yellow-400 font-bold">
                    <Eye className="h-5 w-5" />
                  </div>
                  <span className="text-gray-900 dark:text-white">
                    Visualisation des Passages
                  </span>
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                  Consulter et filtrer les passages avec différents critères
                </CardDescription>
                  <div className="space-y-2 flex justify-end">
                  <button
                  onClick={downloadReport}
                  disabled={downloadLoading}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg">
                   {downloadLoading ? "Téléchargement..." : "Télécharger le rapport"}
                </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                   <div className="space-y-2">
                  <Label htmlFor="category">Catégorie</Label>
                  <Select
                    value={transactionFilters.categoryId}
                    onValueChange={(value) =>
                      setTransactionFilters({ ...transactionFilters, categoryId: value })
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
                   <div className="space-y-2 flex justify-end">
                  <Button
                    onClick={loadTransactions}
                    disabled={loadingTransactions}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    {loadingTransactions ? "Chargement..." : "Rechercher"}
                  </Button>
                </div>
                </div>

               

                {transactions.length > 0 && (
                  <div className="mt-6">
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Voie</TableHead>
                            <TableHead>Vacation</TableHead>
                            <TableHead>Caissier</TableHead>
                            <TableHead>Catégorie</TableHead>
                            <TableHead>Mode</TableHead>
                            <TableHead>Paiement</TableHead>
                            <TableHead className="text-right">
                              Montant
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.map((transaction) => (
                            <TableRow key={transaction.id}>
                              <TableCell className="font-mono font-semibold">
                               {formatDate( transaction.timestamp)}
                              </TableCell>
                               <TableCell className="font-mono font-semibold">
                                {transaction.lane?.name || "-"}
                              </TableCell>
                              <TableCell className="font-mono font-semibold">
                                {transaction.session?.vacationType?.name || "-"}
                              </TableCell>
                              <TableCell className="font-mono font-semibold">
                                {transaction.caissier?.fullName || "-"}
                              </TableCell>
                              <TableCell className="font-mono font-semibold">
                                {transaction.category?.label || "-"}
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
                          
                              <TableCell className="text-right font-semibold">
                                {transaction.amount.toFixed(2)} {transaction.currency || "FCFA"}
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
               <div className="pagination mt-4 flex justify-center gap-2">
            <button disabled={currentPage === 0} onClick={goToPreviousPage}>Précédent</button>
            <span>Page {currentPage+1} sur {totalPages}</span>
            <button disabled={currentPage + 1 >= totalPages} onClick={goToNextPage}>Suivant</button>
          </div>
            </Card>
           
          </div>
        </div>
      </div>
    </div>
  );
}
