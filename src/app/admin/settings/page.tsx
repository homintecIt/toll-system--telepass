"use client";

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
import {
  Users,
  Route,
  Car,
  FileText,
  Calendar,
  Settings,
  Shield,
  UserCheck,
  LayoutDashboard,
  CreditCard,
  History,
  Clock,
  BarChart3,
} from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { useAuth } from "@/contexts/AuthContext";

const iconMap = {
  Users,
  Route,
  Car,
  FileText,
  Calendar,
  Settings,
  Shield,
  UserCheck,
  LayoutDashboard,
  CreditCard,
  History,
  Clock,
  BarChart3,
} as const;

function getIconComponent(name: string) {
  return iconMap[name as keyof typeof iconMap] ?? Settings;
}

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <SettingsContent />
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const router = useRouter();
  const { user } = useAuth();

  const roleName = user?.role?.name ?? "";
  const roleNameLower = roleName.toLowerCase();
  const accessLabel = roleNameLower.includes("admin")
    ? "Admin"
    : roleName
      ? "Super"
      : "-";

  const menuItems = (user?.role?.menus ?? []).filter((menu) =>
    menu.path.startsWith("/admin")
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <AdminTopBar
        title="Paramètres"
        subtitle="Configuration du système"
        icon={Settings}
        showBackButton
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <div className="grid gap-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Profil</CardTitle>
                <CardDescription>Compte et accès</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-600 text-slate-900 flex items-center justify-center font-semibold">
                    {(user?.fullName || user?.email || "U")
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white truncate">
                      {user?.fullName || "Utilisateur"}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {user?.email || "-"}
                    </div>
                    <div className="mt-2">
                      <span className="inline-flex items-center rounded-full bg-gray-900/5 dark:bg-white/10 px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-200">
                        Rôle: {user?.role?.name || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Accès rapides</CardTitle>
                <CardDescription>Fonctions les plus utilisées</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button
                  variant="outline"
                  className="justify-start bg-white/50 dark:bg-gray-950/20"
                  onClick={() => router.push("/admin")}
                >
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  Tableau de bord
                </Button>
                <Button
                  variant="outline"
                  className="justify-start bg-white/50 dark:bg-gray-950/20"
                  onClick={() => router.push("/admin/lanes")}
                >
                  <Route className="h-4 w-4 mr-2" />
                  Gestion des voies
                </Button>
                <Button
                  variant="outline"
                  className="justify-start bg-white/50 dark:bg-gray-950/20"
                  onClick={() => router.push("/admin/reports")}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Rapports
                </Button>
              </CardContent>
            </Card>

            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Vue d'ensemble</CardTitle>
                <CardDescription>Résumé des modules</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-gray-200/60 dark:border-gray-800/70 bg-white/60 dark:bg-gray-950/20 p-3">
                    <div className="text-xs text-muted-foreground">Modules disponibles</div>
                    <div className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                      {menuItems.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200/60 dark:border-gray-800/70 bg-white/60 dark:bg-gray-950/20 p-3">
                    <div className="text-xs text-muted-foreground">Accès</div>
                    <div className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                      {accessLabel}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
                Modules de gestion
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Accédez rapidement aux différentes sections d'administration
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {menuItems.map((menu, index) => {
                const Icon = getIconComponent(menu.icon);
                const accents = [
                  { ring: "ring-yellow-500/20", bg: "bg-yellow-500/10", text: "text-yellow-600 dark:text-yellow-400" },
                  { ring: "ring-yellow-600/20", bg: "bg-yellow-600/10", text: "text-yellow-700 dark:text-yellow-300" },
                  { ring: "ring-slate-500/20", bg: "bg-slate-500/10", text: "text-slate-700 dark:text-slate-400" },
                  { ring: "ring-blue-500/20", bg: "bg-blue-500/10", text: "text-blue-700 dark:text-blue-400" },
                  { ring: "ring-yellow-500/20", bg: "bg-yellow-500/10", text: "text-yellow-700 dark:text-yellow-400" },
                  { ring: "ring-slate-600/20", bg: "bg-slate-600/10", text: "text-slate-700 dark:text-slate-400" },
                ];
                const accent = accents[index % accents.length];

                return (
                  <Card
                    key={menu.path}
                    className="group cursor-pointer overflow-hidden border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                    onClick={() => router.push(menu.path)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-11 w-11 rounded-xl ${accent.bg} ${accent.text} ring-1 ${accent.ring} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-base font-semibold text-gray-900 dark:text-white truncate">
                            {menu.title}
                          </CardTitle>
                          <div className="text-xs text-muted-foreground truncate">
                            {menu.path}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-gray-600 dark:text-gray-300 line-clamp-2">
                        {menu.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
