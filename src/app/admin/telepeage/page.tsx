"use client";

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

export default function TelepeagePage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageContent />
    </ProtectedRoute>
  );
}

function TelepeageContent() {
  const router = useRouter();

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
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Module Télépéage
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Accédez aux principaux écrans du télépéage.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                  -
                </div>
                <p className="mt-1 text-xs text-muted-foreground">À connecter à l’API</p>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                  -
                </div>
                <p className="mt-1 text-xs text-muted-foreground">À connecter à l’API</p>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                  -
                </div>
                <p className="mt-1 text-xs text-muted-foreground">À connecter à l’API</p>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                  -
                </div>
                <p className="mt-1 text-xs text-muted-foreground">À connecter à l’API</p>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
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
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">
                  -
                </div>
                <p className="mt-1 text-xs text-muted-foreground">À connecter à l’API</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card
              className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/subscriptions")}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                  Abonnements
                </CardTitle>
                <CardDescription>Créer, suspendre, renouveler</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="bg-white/60 dark:bg-gray-950/20">
                  Ouvrir
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card
              className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/customers")}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                  Clients
                </CardTitle>
                <CardDescription>Souscripteurs et véhicules</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="bg-white/60 dark:bg-gray-950/20">
                  Ouvrir
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card
              className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/tags")}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                  Badges/Tags
                </CardTitle>
                <CardDescription>Affectation, statut, inventaire</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="bg-white/60 dark:bg-gray-950/20">
                  Ouvrir
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card
              className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/recharges")}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                  Rechargements
                </CardTitle>
                <CardDescription>Crédits et mouvements</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="bg-white/60 dark:bg-gray-950/20">
                  Ouvrir
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card
              className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => router.push("/admin/telepeage/plans")}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                  Plans
                </CardTitle>
                <CardDescription>Formules et tarifs</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="bg-white/60 dark:bg-gray-950/20">
                  Ouvrir
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base">Connexion API</CardTitle>
              <CardDescription>
                Donne-moi la liste des endpoints (ou Swagger) et je branche toutes les
                pages V1 sur l’API.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                Exemple attendu : `GET /api/telepeage/subscriptions`, `POST /api/telepeage/tags`, etc.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
