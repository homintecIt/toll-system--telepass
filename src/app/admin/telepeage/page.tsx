"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CreditCard,
  Users,
  BadgeCheck,
  Wallet,
  Layers,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  telepeageClientService,
  telepeagePlanService,
  telepeageSubscriptionService,
  telepeageTagService,
  telepeageTopUpService,
} from "@/services/telepeageService";
import { toast } from "sonner";

export default function TelepeagePage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageContent />
    </ProtectedRoute>
  );
}

function TelepeageContent() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    subscriptions: 0,
    clients: 0,
    tags: 0,
    topups: 0,
    plans: 0,
  });
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const loadCounts = async () => {
    try {
      setLoading(true);
      const [subscriptions, clients, tags, topups, plans] = await Promise.all([
        telepeageSubscriptionService.list(),
        telepeageClientService.list(),
        telepeageTagService.list(),
        telepeageTopUpService.list(),
        telepeagePlanService.list(),
      ]);

      setCounts({
        subscriptions: subscriptions.length,
        clients: clients.length,
        tags: tags.length,
        topups: topups.length,
        plans: plans.length,
      });
      setLastUpdatedAt(new Date());
    } catch (error) {
      console.error("Error loading telepeage dashboard counts:", error);
      toast.error("Impossible de charger les compteurs Télépéage");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCounts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage"
        subtitle="Abonnements, clients, badges et rechargements"
        icon={CreditCard}
        showBackButton
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <div className="grid gap-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Module Télépéage
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Abonnements, clients, tags et rechargements.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-xs text-muted-foreground">
                {lastUpdatedAt
                  ? `Dernière mise à jour: ${lastUpdatedAt.toLocaleString()}`
                  : "-"}
              </div>
              <Button variant="outline" onClick={loadCounts} disabled={loading}>
                Actualiser
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card
              className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/subscriptions")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Abonnements
                  </CardTitle>
                  <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                    <Layers className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {loading ? "-" : counts.subscriptions}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Total abonnements</p>
                  </div>

                  <Button
                    variant="outline"
                    className="bg-white/60 dark:bg-gray-950/20"
                  >
                    Ouvrir
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card
              className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/customers")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Clients
                  </CardTitle>
                  <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {loading ? "-" : counts.clients}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Total clients</p>
                  </div>

                  <Button
                    variant="outline"
                    className="bg-white/60 dark:bg-gray-950/20"
                  >
                    Ouvrir
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card
              className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/tags")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Badges/Tags
                  </CardTitle>
                  <div className="rounded-lg bg-amber-500/10 p-2 text-amber-700 dark:text-amber-400">
                    <BadgeCheck className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {loading ? "-" : counts.tags}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Total tags</p>
                  </div>

                  <Button
                    variant="outline"
                    className="bg-white/60 dark:bg-gray-950/20"
                  >
                    Ouvrir
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card
              className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/recharges")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Rechargements
                  </CardTitle>
                  <div className="rounded-lg bg-purple-500/10 p-2 text-purple-700 dark:text-purple-400">
                    <Wallet className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {loading ? "-" : counts.topups}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Total rechargements</p>
                  </div>

                  <Button
                    variant="outline"
                    className="bg-white/60 dark:bg-gray-950/20"
                  >
                    Ouvrir
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card
              className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/plans")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Plans
                  </CardTitle>
                  <div className="rounded-lg bg-slate-500/10 p-2 text-slate-700 dark:text-slate-300">
                    <CreditCard className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {loading ? "-" : counts.plans}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Total plans</p>
                  </div>

                  <Button
                    variant="outline"
                    className="bg-white/60 dark:bg-gray-950/20"
                  >
                    Ouvrir
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base">État API</CardTitle>
              <CardDescription>
                Ce module est branché sur l’API Télépéage. Utilise les pages ci-dessus
                pour créer clients, plans, abonnements, tags et rechargements.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                Base URL: {process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080"}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
