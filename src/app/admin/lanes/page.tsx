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

export default function LanesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <LanesContent />
    </ProtectedRoute>
  );
}

function LanesContent() {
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
      console.error("Error loading lanes:", error);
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
        toast.error("Impossible de charger les voies");
      }
    };

    loadSites();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLane && editingLane.id) {
        await laneService.update(editingLane.id, formData);
        toast.success("Voie mise à jour avec succès");
      } else {
        await laneService.create(formData);
        toast.success("Voie créée avec succès");
      }
      setIsDialogOpen(false);
      resetForm();
      loadLanes();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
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
      toast.error("id de voie invalide");
      return;
    }
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette voie ?")) return;
    try {
      await laneService.delete(id);
      toast.success("Voie supprimée avec succès");
      loadLanes();
    } catch (error) {
      toast.error("Erreur lors de la suppression");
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <AdminTopBar
        title="Gestion des Voies"
        subtitle="Configuration des voies de péage"
        icon={Route}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent mb-2">
              Voies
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
                <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une Voie
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
                    {editingLane ? "Modifier" : "Ajouter"} une Voie
                  </DialogTitle>
                  <DialogDescription className="text-gray-600 dark:text-gray-300">
                    Configurez les paramètres de la voie de péage
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom de la voie</Label>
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
                      <Label htmlFor="code">Numéro de voie</Label>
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
                      <Label htmlFor="siteId">Site</Label>
                      <Select
                        value={formData.siteId || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, siteId: value })
                        }
                        required>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un site" />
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
                      <Label htmlFor="type">Type</Label>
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
                          <SelectItem value="manual">Manuel</SelectItem>
                          <SelectItem value="automatic">Automatique</SelectItem>
                          <SelectItem value="mixed">Mixte</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Statut</Label>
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
                          <SelectItem value="online">Active</SelectItem>
                          <SelectItem value="offline">Inactive</SelectItem>
                          <SelectItem value="maintenance">
                            Maintenance
                          </SelectItem>
                          <SelectItem value="closed">Fermée</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="direction">Direction</Label>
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
                          <SelectItem value="entry">Entrée</SelectItem>
                          <SelectItem value="exit">Sortie</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter className="gap-2">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      className="border-gray-300 dark:border-gray-700"
                    >
                      Annuler
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-semibold shadow-lg"
                    >
                      {editingLane ? "✓ Mettre à jour" : "+ Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {lanes.map((lane, index) => {
              const colors = [
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                "border-l-4 border-l-yellow-600 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950",
                "border-l-4 border-l-yellow-400 bg-gradient-to-r from-slate-50 to-white dark:from-blue-950 dark:to-slate-900",
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                "border-l-4 border-l-yellow-600 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-blue-950",
                "border-l-4 border-l-yellow-400 bg-gradient-to-r from-yellow-50 to-white dark:from-blue-950 dark:to-slate-900",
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
                  className={`group transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${colorClass} border-0 shadow-lg overflow-hidden`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold text-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                            {lane.code}
                          </div>
                          <div className={`absolute -top-1 -right-1 h-4 w-4 rounded-full ${getStatusColor(lane.status)} border-2 border-white dark:border-slate-800 animate-pulse`}></div>
                        </div>
                        <div className="space-y-1">
                          <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
                            {lane.name}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${getStatusColor(lane.status)} text-white border-0 text-xs`}
                            >
                              {lane.status === "online"
                                ? "Active"
                                : lane.status === "offline"
                                  ? "Inactive"
                                  : lane.status === "maintenance"
                                    ? "Maintenance"
                                    : "Fermée"}
                            </Badge>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {lane.toll?.name || "Site non défini"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/50 dark:bg-slate-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1 flex items-center gap-1">
                          <Route className="h-3 w-3" />
                          Type
                        </p>
                        <p className="text-base font-bold text-gray-900 dark:text-white capitalize">
                          {lane.type === "manual"
                            ? "Manuel"
                            : lane.type === "automatic"
                              ? "Automatique"
                              : "Mixte"}
                        </p>
                      </div>
                      <div className="bg-white/50 dark:bg-slate-950/30 rounded-lg p-3 border border-gray-200/50 dark:border-gray-700/50">
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">
                          Direction
                        </p>
                        <p className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1">
                          {lane.direction === "entry" ? "→ Entrée" : "← Sortie"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-3 border-t border-gray-200/50 dark:border-gray-700/50">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(lane)}
                        className="flex-1 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 hover:from-yellow-500/20 hover:to-yellow-600/20 border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white font-medium"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(lane.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 border-red-300 dark:border-red-800/50 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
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
