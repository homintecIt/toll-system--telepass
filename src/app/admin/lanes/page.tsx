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
import { ArrowLeft, Plus, Edit, Trash2, Route, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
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
  const router = useRouter();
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
    status: "active" as Lane["status"],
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
    setFormData({
      name: lane.name,
      code: lane.code,
      type: lane.type,
      status: lane.status,
      direction: lane.direction || "entry",
     siteId: lane.siteId ?? ""
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string| undefined) => {
    if(!id){
      toast.error("id de voie invalide");
      return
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
      status: "active",
      direction: "entry",
      siteId: ''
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
      {/* Header */}
      <header className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 dark:from-cyan-800 dark:via-blue-800 dark:to-indigo-800 shadow-xl">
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
                <Route className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Gestion des Voies
                </h1>
                <p className="text-sm text-cyan-100">
                  Configuration des voies de péage
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-cyan-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-cyan-100">Heure</p>
                <p className="font-mono font-semibold text-white">
                  {new Date().toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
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
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une Voie
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingLane ? "Modifier" : "Ajouter"} une Voie
                  </DialogTitle>
                  <DialogDescription>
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
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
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
                  <DialogFooter>
                    <Button type="submit">
                      {editingLane ? "Mettre à jour" : "Créer"}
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
                  case "active":
                    return "bg-green-500";
                  case "inactive":
                    return "bg-gray-500";
                  case "maintenance":
                    return "bg-yellow-500";
                  case "closed":
                    return "bg-red-500";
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
                            {lane.status === "active"
                              ? "Active"
                              : lane.status === "inactive"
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
