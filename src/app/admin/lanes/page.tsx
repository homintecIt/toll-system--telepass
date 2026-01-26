"use client";

import { useEffect, useState } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Route } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Lane, Site } from "@/types";
import { laneService, siteService } from "@/services/apiService";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function LanesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <LanesContent />
    </ProtectedRoute>
  );
}

function LanesContent() {
  const { t } = useLanguage();
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLane, setEditingLane] = useState<Lane | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    siteId: "",
    code: "1",
    type: "mixed" as "manual" | "automatic" | "mixed",
    status: "online" as Lane["status"],
    direction: "entry" as "entry" | "exit",
  });

  useEffect(() => {
    loadLanes();
  }, []);

  const loadLanes = async () => {
    try {
      setLoading(true);
      const data = await laneService.getAll();
      setLanes(data);
    } catch (error) {
      console.error("Erreur de chargement des voies:", error);
      toast.error(t('errorLoadingLanes'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadSites = async () => {
      try {
        const data = await siteService.getAll();
        setSites(data);
      } catch (error) {
        console.error("Erreur lors du chargement des voies:", error);
        toast.error(t('loginError'));
      }
    };

    loadSites();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLane && editingLane.id) {
        await laneService.update(editingLane.id, formData);
        toast.success(t('laneUpdated'));
      } else {
        await laneService.create(formData);
        toast.success(t('laneCreated'));
      }
      setIsDialogOpen(false);
      resetForm();
      loadLanes();
    } catch (error) {
      toast.error(t('loginError'));
      console.error("Error saving lane:", error);
    }
  };

  const handleEdit = (lane: Lane) => {
    setEditingLane(lane);
    console.log(lane)
    setFormData({
      name: lane.name,
      code: lane.code,
      type: lane.type,
      status: lane.status,
      direction: lane.direction || "entry",
      siteId: lane.toll?.id ?? "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string | undefined) => {
    if (!id) {
      toast.error(t('loginError'));
      return;
    }
    if (!confirm(t('deleteConfirm'))) return;
    try {
      await laneService.delete(id);
      toast.success(t('laneDeleted'));
      loadLanes();
    } catch (error) {
      toast.error(t('loginError'));
      console.error("Error deleting lane:", error);
    }
  };

  const resetForm = () => {
    setEditingLane(null);
    setFormData({
      name: "",
      code: "1",
      type: "mixed",
      status: "online",
      direction: "entry",
      siteId: "",
    });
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
        title={t('lanesManagement')}
        subtitle="Configuration des voies de péage"
        icon={Route}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('lanesManagement')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion des voies de péage et configuration
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addLane')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingLane ? t('edit') : t('add')} une Voie
                  </DialogTitle>
                  <DialogDescription>
                    Configurez les paramètres de la voie de péage
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t('laneNameLabel')}</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="code">{t('laneCodeLabel')}</Label>
                      <Input
                        id="code"
                        type="number"
                        value={formData.code}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            code: (e.target.value),
                          })
                        }
                        required
                      />
                    </div>
                  <div className="space-y-2">
                      <Label htmlFor="siteId">{t('location')}</Label>
                      <Select
                        value={formData.siteId || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, siteId: value })
                        }
                        required>
                        <SelectTrigger>
                          <SelectValue placeholder={t('select')} />
                        </SelectTrigger>
                        <SelectContent>
                          {sites.map((site) => (
                            <SelectItem key={site.id} value={site.id}>
                              {site.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">{t('laneTypeLabel')}</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            type: value as Lane["type"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">{t('manual')}</SelectItem>
                          <SelectItem value="automatic">{t('automatic')}</SelectItem>
                          <SelectItem value="mixed">{t('mixed')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">{t('laneStatusLabel')}</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            status: value as Lane["status"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="online">{t('active')}</SelectItem>
                          <SelectItem value="offline">{t('inactive')}</SelectItem>
                          <SelectItem value="maintenance">
                            {t('maintenance')}
                          </SelectItem>
                          <SelectItem value="closed">{t('closed')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="direction">{t('laneDirectionLabel')}</Label>
                      <Select
                        value={formData.direction}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            direction: value as "entry" | "exit",
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="entry">{t('entry')}</SelectItem>
                          <SelectItem value="exit">{t('exit')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">
                      {editingLane ? t('updateLane') : t('createLane')}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {lanes.map((lane, index) => {
              const colors = [
                "border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50 to-white dark:from-cyan-900/20 dark:to-gray-800",
                "border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800",
                "border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800",
                "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white dark:from-teal-900/20 dark:to-gray-800",
                "border-l-4 border-l-sky-500 bg-gradient-to-r from-sky-50 to-white dark:from-sky-900/20 dark:to-gray-800",
                "border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-900/20 dark:to-gray-800",
              ];
              const colorClass = colors[index % colors.length];

              const getStatusColor = (status: string) => {
                switch (status) {
                  case "online":
                    return "bg-green-500";
                  case "offline":
                    return "bg-red-500";
                  case "maintenance":
                    return "bg-yellow-500";
                  case "closed":
                    return "bg-gray-500";
                  default:
                    return "bg-gray-500";
                }
              };

              return (
                <Card
                  key={lane.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold">
                            {lane.code}
                          </div>
                          <span className="text-gray-900 dark:text-white">
                            {lane.name}
                          </span>
                          <Badge
                            className={`${getStatusColor(lane.status)} text-white`}
                          >
                            {lane.status === "online"
                              ? "Active"
                              : lane.status === "offline"
                                ? "Inactive"
                                : lane.status === "maintenance"
                                  ? "Maintenance"
                                  : "Fermée"}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          Voie n°{lane.code}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Type
                        </p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                          {lane.type === "manual"
                            ? "Manuel"
                            : lane.type === "automatic"
                              ? "Automatique"
                              : "Mixte"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Direction
                        </p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">
                          {lane.direction === "entry" ? "Entrée" : "Sortie"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(lane)}
                        className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(lane.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 border-red-300 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Supprimer
                      </Button>
                    </div>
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
