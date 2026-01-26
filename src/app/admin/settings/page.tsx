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
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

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
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const menuItems = (user?.role?.menus ?? []).filter((menu) =>
    menu.path.startsWith("/admin")
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title={t('systemSettings')}
        subtitle="Configuration du système"
        icon={Settings}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('systemSettings')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Accédez rapidement aux différentes sections d'administration
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {menuItems.map((menu, index) => {
              const Icon = getIconComponent(menu.icon);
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
                  key={menu.path}
                  className={`cursor-pointer group transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-0 overflow-hidden ${colorClass} shadow-lg`}
                  onClick={() => router.push(menu.path)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-r from-slate-500 to-gray-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-gray-900 dark:group-hover:text-white">
                        {menu.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-gray-600 dark:text-gray-300 group-hover:text-gray-700 dark:group-hover:text-gray-200">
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
  );
}
