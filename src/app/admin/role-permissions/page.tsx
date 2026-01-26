"use client";

import { useEffect, useState, FormEvent } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Shield, Save, Users, Settings, Plus } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { MenuItem, RolePermissions, UserRole } from "@/types";
import { rolePermissionsService } from "@/services/rolePermissionsService";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function RolePermissionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <RolePermissionsContent />
    </ProtectedRoute>
  );
}

function RolePermissionsContent() {
  const { t } = useLanguage();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissions[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAddRoleDialogOpen, setIsAddRoleDialogOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [creatingRole, setCreatingRole] = useState(false);
  const [isAddMenuDialogOpen, setIsAddMenuDialogOpen] = useState(false);
  const [creatingMenu, setCreatingMenu] = useState(false);
  const [newMenuTitle, setNewMenuTitle] = useState("");
  const [newMenuPath, setNewMenuPath] = useState("");
  const [newMenuIcon, setNewMenuIcon] = useState("FileText");
  const [newMenuDescription, setNewMenuDescription] = useState("");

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

  const handleToggleAll = async (role: UserRole, allowed: boolean) => {
    const allIds = menuItems.map((m) => m.id);
    setRolePermissions((prev) =>
      prev.map((rp) =>
        rp.role === role ? { ...rp, allowedMenus: allowed ? allIds : [] } : rp
      )
    );

    try {
      const current = rolePermissions.find((rp) => rp.role === role);
      if (!current) return;
      const updated: RolePermissions = {
        ...current,
        allowedMenus: allowed ? allIds : [],
      };
      await rolePermissionsService.update(role, updated);
    } catch (error) {
      console.error("Error toggling all permissions:", error);
    }
  };

  const handleAddRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = newRoleName.trim();
    if (!value) return;

    try {
      setCreatingRole(true);
      await rolePermissionsService.createRole(value);
      await loadData();
      setIsAddRoleDialogOpen(false);
      setNewRoleName("");
    } catch (error) {
      console.error("Error creating role:", error);
    } finally {
      setCreatingRole(false);
    }
  };

  const handleAddMenu = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newMenuTitle.trim();
    const path = newMenuPath.trim();
    const icon = newMenuIcon.trim() || "FileText";
    const description =
      newMenuDescription.trim() || `Menu pour ${title || "nouveau menu"}`;

    if (!title || !path) return;

    try {
      setCreatingMenu(true);
      await rolePermissionsService.createMenus([
        { title, path, icon, description },
      ]);
      await loadData();
      setIsAddMenuDialogOpen(false);
      setNewMenuTitle("");
      setNewMenuPath("");
      setNewMenuIcon("FileText");
      setNewMenuDescription("");
    } catch (error) {
      console.error("Error creating menu:", error);
    } finally {
      setCreatingMenu(false);
    }
  };

  const handlePermissionChange = async (
    role: UserRole,
    menuId: string,
    allowed: boolean
  ) => {
    // Mise à jour optimiste de l'UI
    setRolePermissions((prev) =>
      prev.map((rp) => {
        if (rp.role === role) {
          const exists = rp.allowedMenus.includes(menuId);
          const allowedMenus = allowed
            ? exists
              ? rp.allowedMenus
              : [...rp.allowedMenus, menuId]
            : rp.allowedMenus.filter((id) => id !== menuId);
          return { ...rp, allowedMenus };
        }
        return rp;
      })
    );

    try {
      const current = rolePermissions.find((rp) => rp.role === role);
      if (!current) return;

      const exists = current.allowedMenus.includes(menuId);
      const updated: RolePermissions = {
        ...current,
        allowedMenus: allowed
          ? exists
            ? current.allowedMenus
            : [...current.allowedMenus, menuId]
          : current.allowedMenus.filter((id) => id !== menuId),
      };

      await rolePermissionsService.update(role, updated);
    } catch (error) {
      console.error("Error updating permission:", error);
      // En cas d'erreur, on pourrait recharger depuis le backend
      // await loadData();
    }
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
        return t('cashierUser');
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
      <AdminTopBar
        title={t('rolePermissions')}
        subtitle="Configurer les permissions d'accès aux menus"
        icon={Shield}
        showBackButton
        rightSlot={
          <Button variant="outline" className="hidden md:inline-flex">
            <Settings className="h-4 w-4 mr-2" />
            {t('settings')}
          </Button>
        }
      />
 
      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('permissions')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Définissez quels menus chaque rôle peut accéder
            </p>
          </div>

          <div className="mb-6 flex items-center gap-4">
            <Button
              onClick={() => setIsAddRoleDialogOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg"
            >
              <Users className="h-4 w-4 mr-2" />
              {t('addRole')}
            </Button>
            <Button
              onClick={() => setIsAddMenuDialogOpen(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg"
            >
              <Plus className="h-4 w-4 mr-2" />
              {t('addMenu')}
            </Button>
            <Button
              onClick={savePermissions}
              disabled={saving}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? t('saving') : t('saveChanges')}
            </Button>
          </div>

          <div className="grid gap-6">
            {rolePermissions.map((rolePerm) => (
              <Card
                key={rolePerm.role}
                className="shadow-lg bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Users className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle className="text-xl text-gray-900 dark:text-white">
                          {getRoleLabel(rolePerm.role)}
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300">
                          {t('permissions')} pour le rôle {rolePerm.role}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getRoleColor(rolePerm.role)}>
                        {rolePerm.allowedMenus.length} menu(s) autorisé(s)
                      </Badge>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 dark:text-gray-300">{t('allowAll')}</span>
                        <Switch
                          checked={
                            menuItems.length > 0 &&
                            menuItems.every((m) =>
                              rolePerm.allowedMenus.includes(m.id)
                            )
                          }
                          onCheckedChange={(checked) =>
                            handleToggleAll(rolePerm.role, checked)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {menuItems.map((menu) => {
                      const isAllowed = rolePerm.allowedMenus.includes(menu.id);
                      return (
                        <div
                          key={menu.id}
                          className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {menu.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {menu.description}
                            </p>
                            <Badge
                              variant="outline"
                              className="mt-1 text-xs text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600"
                            >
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
                          />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog
            open={isAddRoleDialogOpen}
            onOpenChange={setIsAddRoleDialogOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un Rôle</DialogTitle>
                <DialogDescription>
                  Créez un nouveau rôle. Vous pourrez ensuite lui associer des
                  menus via les interrupteurs ci-dessus.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddRole} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Nom du rôle
                  </label>
                  <Input
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    placeholder="Ex: SUPERVISOR, CASHIER, etc."
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddRoleDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={creatingRole || !newRoleName.trim()}
                  >
                    {creatingRole ? "Création..." : "Créer le rôle"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={isAddMenuDialogOpen}
            onOpenChange={setIsAddMenuDialogOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un Menu</DialogTitle>
                <DialogDescription>
                  Créez un nouveau menu. Vous pourrez ensuite l'affecter aux
                  rôles via les interrupteurs ci-dessus.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddMenu} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Titre du menu
                  </label>
                  <Input
                    value={newMenuTitle}
                    onChange={(e) => setNewMenuTitle(e.target.value)}
                    placeholder="Ex: Tableau de Bord"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Chemin
                  </label>
                  <Input
                    value={newMenuPath}
                    onChange={(e) => setNewMenuPath(e.target.value)}
                    placeholder="Ex: /admin"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Icône
                  </label>
                  <Input
                    value={newMenuIcon}
                    onChange={(e) => setNewMenuIcon(e.target.value)}
                    placeholder="Ex: LayoutDashboard"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Description
                  </label>
                  <Input
                    value={newMenuDescription}
                    onChange={(e) => setNewMenuDescription(e.target.value)}
                    placeholder="Ex: Vue d'ensemble du système"
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddMenuDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      creatingMenu ||
                      !newMenuTitle.trim() ||
                      !newMenuPath.trim()
                    }
                  >
                    {creatingMenu ? "Création..." : "Créer le menu"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
