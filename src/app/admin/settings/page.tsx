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
} from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut } from "lucide-react";

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <SettingsContent />
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const router = useRouter();

  const menuItems = [
    {
      title: "Gestion des Sites",
      description: "Créer, modifier et gérer les sites de péage",
      icon: Route,
      path: "/admin/sites",
    },
    {
      title: "Gestion des Voies",
      description: "Créer, modifier et gérer les voies des différents sites",
      icon: Route,
      path: "/admin/lanes",
    },
    {
      title: "Catégories de Véhicules",
      description: "Configurer les catégories et tarifs",
      icon: Car,
      path: "/admin/categories",
    },
    {
      title: "Gestion des Caissiers",
      description: "Gérer les caissiers et leurs accès",
      icon: Users,
      path: "/admin/cashiers",
    },
    {
      title: "Utilisateurs",
      description: "Gérer les utilisateurs et permissions",
      icon: Users,
      path: "/admin/users",
    },
    {
      title: "Types de Vacations",
      description: "Configurer les types de vacations",
      icon: Calendar,
      path: "/admin/vacation-types",
    },
    {
      title: "Calendrier des Vacations",
      description: "Afficher et gérer les vacations programmées",
      icon: Calendar,
      path: "/admin/scheduled-vacations",
    },
    {
      title: "Rapports",
      description: "Accéder aux rapports et statistiques",
      icon: FileText,
      path: "/admin/reports",
    },
    {
      title: "Gestion des Rôles et Menus",
      description: "Configurer les permissions d'accès aux menus",
      icon: Shield,
      path: "/admin/role-permissions",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Paramètres"
        subtitle="Configuration du système"
        icon={Settings}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Modules de Gestion
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Accédez rapidement aux différentes sections d'administration
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const colors = [
                "border-l-4 border-l-slate-500 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/20 dark:to-gray-800",
                "border-l-4 border-l-gray-500 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/20 dark:to-gray-800",
                "border-l-4 border-l-zinc-500 bg-gradient-to-r from-zinc-50 to-white dark:from-zinc-900/20 dark:to-gray-800",
                "border-l-4 border-l-neutral-500 bg-gradient-to-r from-neutral-50 to-white dark:from-neutral-900/20 dark:to-gray-800",
                "border-l-4 border-l-stone-500 bg-gradient-to-r from-stone-50 to-white dark:from-stone-900/20 dark:to-gray-800",
                "border-l-4 border-l-red-500 bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-800",
                "border-l-4 border-l-orange-500 bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/20 dark:to-gray-800",
              ];
              const colorClass = colors[index % colors.length];

              return (
                <Card
                  key={item.path}
                  className={`cursor-pointer group transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-0 overflow-hidden ${colorClass} shadow-lg`}
                  onClick={() => router.push(item.path)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-r from-slate-500 to-gray-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-gray-900 dark:group-hover:text-white">
                        {item.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-gray-600 dark:text-gray-300 group-hover:text-gray-700 dark:group-hover:text-gray-200">
                      {item.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
