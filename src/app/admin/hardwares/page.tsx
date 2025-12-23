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
import { Plus, Edit, Trash2, Route, Cpu, Wifi, AlertTriangle } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Hardware, Lane } from "@/types";
import { hardwareService, laneService } from "@/services/apiService";
import { toast } from "sonner";

export default function HardwaresPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <HardwaresContent />
    </ProtectedRoute>
  );
}

function HardwaresContent() {
  const [hardwares, setHardwares] = useState<Hardware[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);

  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHardware, setEditingHardware] = useState<Hardware | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    laneId: "",
    ip: "",
    protocol: "",
    config: "",
    type: "",
    status: "",
    port: "",
  });


  useEffect(() => {
    loadHardwares();
  }, []);

  const loadHardwares = async () => {
    try {
      setLoading(true);
      const data = await hardwareService.getAll();
      setHardwares(data);
    } catch (error) {
      console.error("Error loading hardwares:", error);
    } finally {
      setLoading(false);
    }
  };

    
  useEffect(() => {
   const loadLanes = async () => {
      try {
        const data = await laneService.getAll();
        
        setLanes(data);
      } catch (error) {
        console.error("Erreur lors du chargement des voies:", error);
        toast.error("Impossible de charger les voies");
      }
    };

    loadLanes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHardware && editingHardware.id) {
        await hardwareService.update(editingHardware.id, formData);
        toast.success("materiel mis à jour avec succès");
      } else {
        await hardwareService.create(formData);
        toast.success("matériel créé avec succès");
      }
      setIsDialogOpen(false);
      resetForm();
      loadHardwares();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
      console.error("Error saving hardware:", error);
    }
  };

  const handleEdit = (hardware: Hardware) => {
    setEditingHardware(hardware);
    console.log(hardware)
    setFormData({
      name: hardware.name,
      ip: hardware.ip,
      type: hardware.type,
      status: hardware.status,
      laneId: hardware.lane?.id ?? "",
      port: hardware?.port ?? "",
      protocol: hardware.protocol?? "",
      config: hardware.config?? "",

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
      await hardwareService.delete(id);
      toast.success("Voie supprimée avec succès");
      loadHardwares();
    } catch (error) {
      toast.error("Erreur lors de la suppression");
      console.error("Error deleting hardware:", error);
    }
  };

  const resetForm = () => {
    setEditingHardware(null);
    setFormData({
     name: "",
      ip: "",
      type: "",
      status: "",
      laneId: "",
      port:  "",
      protocol: "",
      config:  "",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const onlineCount = hardwares.filter((h) => h.status === "online").length;
  const offlineCount = hardwares.filter((h) => h.status === "offline").length;
  const issueCount = hardwares.filter((h) => h.status === "warning" || h.status === "error").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Gestion des Matériels"
        subtitle="Configuration des matériel de voie"
        icon={Route}
        showBackButton
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <div className="grid gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Matériels
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Gestion des matériels de voie (IP, ports, statut et rattachement)
              </p>
            </div>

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
                  Ajouter un matériel
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-3xl lg:max-w-5xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingHardware ? "Modifier" : "Ajouter"} un matériel
                  </DialogTitle>
                  <DialogDescription>
                    Informations du matériel
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom du matériel</Label>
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
                      <Label htmlFor="laneId">Voie</Label>
                      <Select
                        value={formData.laneId || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, laneId: value })
                        }
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner la voie" />
                        </SelectTrigger>
                        <SelectContent>
                          {lanes
                            .filter((lane) => !!lane.id)
                            .map((lane) => (
                              <SelectItem key={lane.id as string} value={lane.id as string}>
                                {lane.name} {lane.toll ? `( ${lane.toll.name})` : ""}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ip">Adresse IP</Label>
                      <Input
                        id="ip"
                        type="text"
                        value={formData.ip}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            ip: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="port">Port</Label>
                      <Input
                        id="port"
                        type="text"
                        value={formData.port}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            port: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type">Type</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            type: value as Hardware["type"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="computer">Computer</SelectItem>
                          <SelectItem value="network_device">Network Device</SelectItem>
                          <SelectItem value="camera">Camera</SelectItem>
                          <SelectItem value="printer">Printer</SelectItem>
                          <SelectItem value="barrier">Barrier</SelectItem>
                          <SelectItem value="autre">Autres</SelectItem>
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
                            status: value as Hardware["status"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="online">Active</SelectItem>
                          <SelectItem value="offline">Inactive</SelectItem>
                          <SelectItem value="warning">Warning</SelectItem>
                          <SelectItem value="error">Error</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">
                      {editingHardware ? "Mettre à jour" : "Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Matériels actifs</CardTitle>
                  <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                    <Wifi className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">{onlineCount}</div>
                <p className="text-xs text-muted-foreground mt-1">Statut online</p>
              </CardContent>
            </Card>
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Hors ligne</CardTitle>
                  <div className="rounded-lg bg-rose-500/10 p-2 text-rose-600 dark:text-rose-400">
                    <Cpu className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">{offlineCount}</div>
                <p className="text-xs text-muted-foreground mt-1">Statut offline</p>
              </CardContent>
            </Card>
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Alertes</CardTitle>
                  <div className="rounded-lg bg-amber-500/10 p-2 text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold text-gray-900 dark:text-white">{issueCount}</div>
                <p className="text-xs text-muted-foreground mt-1">warning / error</p>
              </CardContent>
            </Card>
          </div>

          {hardwares.length === 0 ? (
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardContent className="py-14 text-center text-muted-foreground">
                Aucun matériel trouvé.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {hardwares.map((hardware) => {
                const getStatusColor = (status: string) => {
                  switch (status) {
                    case "online":
                      return "bg-emerald-500";
                    case "offline":
                      return "bg-rose-500";
                    case "warning":
                      return "bg-amber-500";
                    case "error":
                      return "bg-red-600";
                    case "maintenance":
                      return "bg-blue-600";
                    default:
                      return "bg-gray-500";
                  }
                };

                return (
                  <Card
                    key={hardware.id}
                    className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <span className="truncate">{hardware.name}</span>
                            <Badge className={`${getStatusColor(hardware.status)} text-white`}>
                              {hardware.status === "online" ? "Active" : hardware.status === "offline" ? "Inactive" : hardware.status}
                            </Badge>
                          </CardTitle>
                          <CardDescription className="mt-1 text-gray-600 dark:text-gray-300">
                            IP: {hardware.ip} • Port: {hardware.port}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Voie</p>
                          <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                            {hardware.lane?.name} {hardware.lane?.toll ? `( ${hardware.lane?.toll.name})` : ""}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Type</p>
                          <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                            {hardware.type}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2 border-t border-gray-200/70 dark:border-gray-800/80 pt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(hardware)}
                          className="flex-1 bg-white/60 dark:bg-gray-950/20 border-gray-200 dark:border-gray-700"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(hardware.id)}
                          className="flex-1 bg-red-50 hover:bg-red-100 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400"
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
          )}
        </div>
      </div>
    </div>
  );
}
