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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Shield, Save, Users, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MenuItem, RolePermissions, UserRole } from "@/types";
import { rolePermissionsService } from "@/services/rolePermissionsService";

export default function RolePermissionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <RolePermissionsContent />
    </ProtectedRoute>
  );
}

function RolePermissionsContent() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissions[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [menusData, permissionsData] = await Promise.all([
        rolePermissionsService.getMenuItems(),
        rolePermissionsService.getAll(),
      ]);
      setMenuItems(menusData);
      setRolePermissions(permissionsData);
    } catch (error) {
      console.error("Error loading role permissions data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (
    role: UserRole,
    menuId: string,
    allowed: boolean
  ) => {
    setRolePermissions((prev) =>
      prev.map((rp) => {
        if (rp.role === role) {
          const allowedMenus = allowed
            ? [...rp.allowedMenus, menuId]
            : rp.allowedMenus.filter((id) => id !== menuId);
          return { ...rp, allowedMenus };
        }
        return rp;
      })
    );
  };

  const savePermissions = async () => {
    try {
      setSaving(true);
      await Promise.all(
        rolePermissions.map((rp) => rolePermissionsService.update(rp.role, rp))
      );
      // Show success message or toast
    } catch (error) {
      console.error("Error saving permissions:", error);
    } finally {
      setSaving(false);
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "Administrateur";
      case "supervisor":
        return "Superviseur";
      case "cashier":
        return "Caissier";
      default:
        return role;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "supervisor":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "cashier":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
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
      <header className="bg-gradient-to-r from-slate-600 via-gray-600 to-zinc-600 dark:from-slate-800 dark:via-gray-800 dark:to-zinc-800 shadow-xl">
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
                <Shield className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Gestion des Rôles et Menus
                </h1>
                <p className="text-sm text-slate-100">
                  Configurer les permissions d'accès aux menus
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-slate-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-slate-100">Heure</p>
                <p className="font-mono font-semibold text-white">
                  {new Date().toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Paramètres
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Configuration des Permissions
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Définissez quels menus chaque rôle peut accéder
            </p>
          </div>

          <div className="mb-6">
            <Button
              onClick={savePermissions}
              disabled={saving}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Sauvegarde..." : "Sauvegarder les Modifications"}
            </Button>
          </div>

          <div className="grid gap-6">
            {rolePermissions.map((rolePerm) => (
              <Card key={rolePerm.role} className="shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Users className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle className="text-xl">
                          {getRoleLabel(rolePerm.role)}
                        </CardTitle>
                        <CardDescription>
                          Permissions pour le rôle {rolePerm.role}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getRoleColor(rolePerm.role)}>
                      {rolePerm.allowedMenus.length} menu(s) autorisé(s)
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {menuItems.map((menu) => {
                      const isAllowed = rolePerm.allowedMenus.includes(menu.id);
                      return (
                        <div
                          key={menu.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {menu.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {menu.description}
                            </p>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {menu.category}
                            </Badge>
                          </div>
                          <Switch
                            checked={isAllowed}
                            onCheckedChange={(checked) =>
                              handlePermissionChange(
                                rolePerm.role,
                                menu.id,
                                checked
                              )
                            }
                            disabled={rolePerm.role === "admin"} // Admin always has all permissions
                          />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
