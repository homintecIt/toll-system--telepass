"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ArrowLeft, DollarSign, TrendingUp, Activity } from "lucide-react";
import { transactionService } from "@/services/apiService";

export default function StatsPage() {
  return (
    <ProtectedRoute allowedRoles={["cashier"]}>
      <StatsContent />
    </ProtectedRoute>
  );
}

function StatsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    averageAmount: 0,
    byCategory: [] as Array<{ name: string; amount: number; count: number }>,
    byPaymentMethod: [] as Array<{
      method: string;
      amount: number;
      count: number;
    }>,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const cashierId =
        user?.id === "3" ? "c1" : user?.id === "4" ? "c2" : "c3";
      const transactions = await transactionService.getAll({ cashierId });

      const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
      const totalTransactions = transactions.length;

      // By category
      const categoryMap = new Map<string, { amount: number; count: number }>();
      transactions.forEach((t) => {
        const existing = categoryMap.get(
          t.vehicleCategory?.name || "Unknown"
        ) || { amount: 0, count: 0 };
        categoryMap.set(t.vehicleCategory?.name || "Unknown", {
          amount: existing.amount + t.amount,
          count: existing.count + 1,
        });
      });

      const byCategory = Array.from(categoryMap.entries()).map(
        ([name, data]) => ({
          name,
          ...data,
        })
      );

      // By payment method
      const methodMap = new Map<string, { amount: number; count: number }>();
      transactions.forEach((t) => {
        const existing = methodMap.get(t.paymentMethod) || {
          amount: 0,
          count: 0,
        };
        methodMap.set(t.paymentMethod, {
          amount: existing.amount + t.amount,
          count: existing.count + 1,
        });
      });

      const byPaymentMethod = Array.from(methodMap.entries()).map(
        ([method, data]) => ({
          method,
          ...data,
        })
      );

      setStats({
        totalRevenue,
        totalTransactions,
        averageAmount:
          totalTransactions > 0 ? totalRevenue / totalTransactions : 0,
        byCategory,
        byPaymentMethod,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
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
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => router.back()} className="border-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Statistiques Vacation</h1>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-yellow-400/30 dark:border-yellow-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
              <CardTitle className="text-sm font-medium">
                Transactions
              </CardTitle>
              <Activity className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalTransactions}
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-400/30 dark:border-yellow-500/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
              <CardTitle className="text-sm font-medium">
                Montant Moyen
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.averageAmount.toFixed(2)} €
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-yellow-400/30 dark:border-yellow-500/30">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
            <CardTitle className="bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Passages par Catégorie</CardTitle>
            <CardDescription>
              Nombre de passages par type de véhicule
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.byCategory.map((cat, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border border-slate-200 dark:border-yellow-500/20 rounded hover:bg-yellow-50 dark:hover:bg-yellow-900/10 transition-colors"
                >
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {cat.count} passages
                    </p>
                  </div>
                  <p className="text-xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">{cat.count}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
