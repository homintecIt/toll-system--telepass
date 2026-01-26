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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Calculator,
  Download,
  Filter,
  Search,
  TrendingUp,
  Users,
  DollarSign,
  Receipt,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  vacationService,
  laneService,
  cashierService,
  vacationTypeService,
  transactionService,
  settlementService,
} from "@/services/apiService";
import {
  Vacation,
  Lane,
  Cashier,
  VacationType,
  Settlement,
  SessionReport,
  Page,
} from "@/types";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from "@/components/ui/pagination";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { toast } from "sonner";
import { date } from "zod";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

interface VacationSummary {
  vacation: Vacation;
  totalRevenue: number;
  transactionCount: number;
  categoryBreakdown: {
    categoryName: string;
    count: number;
    amount: number;
  }[];
  settlement?: Settlement;
  systemAmount: number;
  declaredAmount: number;
  difference: number;
}

function VacationSummaryContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const [vacations, setVacations] = useState<VacationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  const [q, setQ] = useState({
    sessionId: "", // Default to closed vacations for summaries
    voie: "",
    caissier: "",
    date: "",
  });
;
  const [date, setDate] = useState("");
  const [page, setPage] = useState(0);
  // Filter states
  const [filters, setFilters] = useState({
    status: "closed", // Default to closed vacations for summaries
    laneId: "",
    caissierId: "",
    vacationTypeId: "",
    startDate: "",
    endDate: "",
    search: "",
  });

  // Data for filters
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [data, setData] = useState<SessionReport[]>([]);

  // Summary stats
  const [summaryStats, setSummaryStats] = useState({
    totalVacations: 0,
    totalRevenue: 0,
    totalTransactions: 0,
    totalSystemAmount: 0,
    totalDeclaredAmount: 0,
    totalDifference: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadSummaryStats();
  },  [currentPage, q]);

  const loadSummaryStats = async (page: number = currentPage) => {
    try {
      setLoading(true);

      const summaryStats: Page<SessionReport> = await transactionService.getSessionReports(page,10,q.sessionId,q.voie,q.caissier,q.date
      );

      const normalizedData = summaryStats.content.map((item) => ({
        ...item,
        categories:
          typeof item.categories === "string"
            ? JSON.parse(item.categories)
            : (item.categories ?? []),
      }));


      setData(normalizedData);
      setTotalPages(summaryStats.totalPages);
      const stats = normalizedData.reduce(
        (acc, summary) => ({
          totalVacations: acc.totalVacations + 1,
          totalRevenue: acc.totalRevenue + summary.recettesSysteme,
          totalTransactions: acc.totalTransactions + summary.transactions,
          totalSystemAmount: acc.totalSystemAmount + summary.recettesSysteme,
          totalDeclaredAmount: acc.totalDeclaredAmount + summary.recettesDeclare,
          totalDifference: acc.totalDifference + summary.ecart,
        }),
        {
          totalVacations: 0,
          totalRevenue: 0,
          totalTransactions: 0,
          totalSystemAmount: 0,
          totalDeclaredAmount: 0,
          totalDifference: 0,
        }
      );

      setSummaryStats(stats);
    } catch (error) {
      console.error("Error loading data:", error);
    }
     finally {
      setLoading(false);
    }
  };
/* 
  useEffect(() => {
    loadVacationSummaries();
  }, [currentPage, filters]);
 */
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

  const loadVacationSummaries = async (page: number = currentPage) => {
    try {
      setLoading(true);

      // Get vacations with filters
      const vacationData = await vacationService.getScheduled(
        page,
        itemsPerPage,
        filters.status || undefined,
        filters.laneId || undefined,
        filters.caissierId || undefined,
        filters.vacationTypeId || undefined,
        filters.startDate || undefined,
        filters.search || undefined
      );

      // For each vacation, get detailed summary
      const summaries: VacationSummary[] = await Promise.all(
        vacationData.data.map(async (vacation: Vacation) => {
          try {
            // Get transactions for this vacation
            const transactions =
              await transactionService.getAllTransactionByFilters({
                date: vacation.date.toISOString().split("T")[0],
                cashierId: vacation.caissierId,
                laneId: vacation.laneId,
              });

            // Calculate category breakdown
            const categoryMap = new Map<
              string,
              { count: number; amount: number }
            >();
            transactions.content.forEach((transaction) => {
              const categoryName = transaction.category?.label || "Inconnu";
              const existing = categoryMap.get(categoryName) || {
                count: 0,
                amount: 0,
              };
              categoryMap.set(categoryName, {
                count: existing.count + 1,
                amount: existing.amount + transaction.amount,
              });
            });

            const categoryBreakdown = Array.from(categoryMap.entries()).map(
              ([categoryName, data]) => ({
                categoryName,
                count: data.count,
                amount: data.amount,
              })
            );

            // Get settlement if exists
            let settlement: Settlement | undefined;
            try {
              const settlements = await settlementService.getAll(
                1,
                1,
                undefined,
                vacation.id
              );
              if (settlements.data.length > 0) {
                settlement = settlements.data[0];
              }
            } catch (error) {
              // Settlement might not exist
            }

            return {
              vacation,
              totalRevenue: transactions.content.reduce(
                (sum, t) => sum + t.amount,
                0
              ),
              transactionCount: transactions.totalElements,
              categoryBreakdown,
              settlement,
              systemAmount: transactions.content.reduce(
                (sum, t) => sum + t.amount,
                0
              ),
              declaredAmount: settlement?.declaredRevenue || 0,
              difference:
                (settlement?.declaredRevenue || 0) -
                transactions.content.reduce((sum, t) => sum + t.amount, 0),
            };
          } catch (error) {
            console.error(
              `Error loading summary for vacation ${vacation.id}:`,
              error
            );
            return {
              vacation,
              totalRevenue: 0,
              transactionCount: 0,
              categoryBreakdown: [],
              systemAmount: 0,
              declaredAmount: 0,
              difference: 0,
            };
          }
        })
      );

      setVacations(summaries);
      setTotalPages(vacationData.totalPages);
      setCurrentPage(vacationData.currentPage);

      // Calculate summary stats
      const stats = summaries.reduce(
        (acc, summary) => ({
          totalVacations: acc.totalVacations + 1,
          totalRevenue: acc.totalRevenue + summary.totalRevenue,
          totalTransactions: acc.totalTransactions + summary.transactionCount,
          totalSystemAmount: acc.totalSystemAmount + summary.systemAmount,
          totalDeclaredAmount: acc.totalDeclaredAmount + summary.declaredAmount,
          totalDifference: acc.totalDifference + summary.difference,
        }),
        {
          totalVacations: 0,
          totalRevenue: 0,
          totalTransactions: 0,
          totalSystemAmount: 0,
          totalDeclaredAmount: 0,
          totalDifference: 0,
        }
      );

      setSummaryStats(stats);
    } catch (error) {
      console.error("Error loading vacation summaries:", error);
      toast.error(t('errorLoadingVacationSummaries'));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    const newValue = value === "all" ? "" : value;
    setFilters((prev) => ({ ...prev, [key]: newValue }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: "closed",
      laneId: "",
      caissierId: "",
      vacationTypeId: "",
      startDate: "",
      endDate: "",
      search: "",
    });
    setCurrentPage(1);
  };

  const exportData = () => {
    // Simple CSV export
    const csvData = vacations.map((summary) => ({
      Date: new Date(summary.vacation.date).toLocaleDateString("fr-FR"),
      Caissier: summary.vacation.caissier?.fullName || "",
      Voie: summary.vacation.lane?.name || "",
      "Type Vacation": summary.vacation.vacationType?.name || "",
      "Recettes Totales": summary.totalRevenue,
      "Nombre Transactions": summary.transactionCount,
      "Montant Système": summary.systemAmount,
      "Montant Déclaré": summary.declaredAmount,
      Écart: summary.difference,
    }));

    const csvString = [
      Object.keys(csvData[0]).join(","),
      ...csvData.map((row) => Object.values(row).join(",")),
    ].join("\n");

    const blob = new Blob([csvString], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vacation-summaries.csv";
    link.click();
    window.URL.revokeObjectURL(url);

    toast.success(t('dataExported'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-6">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('backButton')}
            </Button>
            <h1 className="text-3xl font-bold">{t('vacationSummaryLabel')}</h1>
          </div>
          <div className="text-center py-12">{t('loading')}...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title={t('vacationSummaryLabel')}
        subtitle="Synthèse des recettes et transactions par vacation"
        icon={Calculator}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">
                      {t('totalVacationsLabel')}
                    </p>
                    <p className="text-2xl font-bold">
                      {summaryStats.totalVacations}
                    </p>
                  </div>
                  <Calculator className="h-8 w-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">
                      {t('totalRevenueLabel')}
                    </p>
                    <p className="text-2xl font-bold">
                      {summaryStats.totalRevenue.toFixed(2)} CFA
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium">
                      {t('totalTransactionsLabel')}
                    </p>
                    <p className="text-2xl font-bold">
                      {summaryStats.totalTransactions}
                    </p>
                  </div>
                  <Receipt className="h-8 w-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm font-medium">
                      {t('totalDifferenceLabel')}
                    </p>
                    <p className="text-2xl font-bold">
                      {summaryStats.totalDifference.toFixed(2)} CFA
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-5 w-5" />
                {t('filtersAndSearch')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search">{t('search')}</Label>
                  <Input
                    id="search"
                    placeholder={t('searchPlaceholder')}
                    value={filters.search}
                    onChange={(e) =>
                      handleFilterChange("search", e.target.value)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">{t('status')}</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) =>
                      handleFilterChange("status", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('allStatusesLabel')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="closed">{t('closedVacations')}</SelectItem>
                      <SelectItem value="active">{t('activeVacations')}</SelectItem>
                      <SelectItem value="scheduled">{t('scheduledVacations')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lane">{t('lane')}</Label>
                  <Select
                    value={filters.laneId}
                    onValueChange={(value) =>
                      handleFilterChange("laneId", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('allLanesLabel')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('allLanesLabel')}</SelectItem>
                      {lanes.map(
                        (lane) =>
                          lane.id && (
                            <SelectItem key={lane.id} value={lane.id}>
                              {lane.name}
                            </SelectItem>
                          )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cashier">{t('cashier')}</Label>
                  <Select
                    value={filters.caissierId}
                    onValueChange={(value) =>
                      handleFilterChange("caissierId", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('allCashiersLabel')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('allCashiersLabel')}</SelectItem>
                      {cashiers.map((cashier) => (
                        <SelectItem key={cashier.id} value={cashier.id}>
                          {cashier.fullName} ({cashier.pseudo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4">
                <Button variant="outline" onClick={clearFilters}>
                  {t('clearFilters')}
                </Button>
                <Button
                  onClick={exportData}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t('exportCSV')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Vacation Summary Table */}
          <Card className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
            <CardHeader>
              <CardTitle>{t('vacationDetails')}</CardTitle>
              <CardDescription>
                {t('vacationDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('dateLabel')}</TableHead>
                      <TableHead>{t('cashierLabel')}</TableHead>
                      <TableHead>{t('laneLabel')}</TableHead>
                      <TableHead>{t('type')}</TableHead>
                      <TableHead className="text-right">{t('revenueLabel')}</TableHead>
                      <TableHead className="text-right">{t('totalTransactionsLabel')}</TableHead>
                      <TableHead className="text-center">{t('categoriesLabel')}</TableHead>
                      <TableHead className="text-right">{t('systemLabel')}</TableHead>
                      <TableHead className="text-right">{t('declaredLabel')}</TableHead>
                      <TableHead className="text-right">{t('differenceLabel')}</TableHead>
                      <TableHead>{t('status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((summary) => (
                      <TableRow key={summary.sessionId}>
                        {/* Date */}
                        <TableCell>
                          {summary.date}
                        </TableCell>

                        {/* Caissier */}
                        <TableCell>
                          <p className="font-medium">{summary.caissier}</p>
                        </TableCell>

                        {/* Voie */}
                        <TableCell>{summary.voie}</TableCell>

                        {/* Type */}
                        <TableCell>{summary.type}</TableCell>

                        {/* Recettes */}
                        <TableCell className="text-right font-medium">
                          {summary.recettesSysteme} CFA
                        </TableCell>

                        {/* Transactions */}
                        <TableCell className="text-right">
                          {summary.transactions}
                        </TableCell>

                        {/* Catégories */}
                        <TableCell className="text-center">
                          <div className="space-y-1">
                            {Array.isArray(summary.categories) && summary.categories.length > 0 ? (
                              (summary.categories as any[]).map((category: any) => (
                                <div
                                  key={category.categoryId}
                                  className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded"
                                >
                                  <span className="font-medium">
                                    {category.categoryName}
                                  </span>
                                  : {category.count} (
                                  {category.amount} CFA)
                                </div>
                              ))
                            ) : (
                              <span className="text-gray-500">
                                {t('noDataLabel')}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Système */}
                        <TableCell className="text-right">
                          {summary.recettesSysteme  ?? 0} CFA
                        </TableCell>

                        {/* Déclaré */}
                        <TableCell className="text-right">
                          {summary.recettesDeclare ?? 0} CFA
                        </TableCell>

                        {/* Écart */}
                        <TableCell className="text-right">
                          <span
                            className={`font-medium ${
                              summary.ecart === 0
                                ? "text-green-600"
                                : summary.ecart > 0
                                  ? "text-blue-600"
                                  : "text-red-600"
                            }`}
                          >
                            {summary.ecart  ?? 0} CFA
                          </span>
                        </TableCell>

                        {/* Statut */}
                        <TableCell>
                          <Badge
                            variant={
                              summary.statut === "CLOSED"
                                ? "default"
                                : summary.statut === "ACTIVE"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {summary.statut === "CLOSED"
                              ? "Fermée"
                              : summary.statut === "ACTIVE"
                                ? "Active"
                                : "Programmée"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {data.length === 0 && (
                <div className="text-center py-12">
                  <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    {t('noVacationFound')}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {t('noVacationMatch')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center">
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
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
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
      </div>
    </div>
  );
}

export default function VacationSummaryPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <VacationSummaryContent />
    </ProtectedRoute>
  );
}
