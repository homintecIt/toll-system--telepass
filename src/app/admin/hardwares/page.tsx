"use client";

import { useEffect, useRef, useState } from "react";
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
import { Hardware, Lane, Site } from "@/types";
import { hardwareService, laneService, siteService } from "@/services/apiService";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function HardwaresPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <HardwaresContent />
    </ProtectedRoute>
  );
}

function HardwaresContent() {
  const { t } = useLanguage();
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
/* 
    const socketRef = useRef<WebSocket | null>(null);
    const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080"; */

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
        toast.error(t('errorLoadingLanes'));
      }
    };

    loadLanes();
  }, []);
/* 
useEffect(() => {
  let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      const ws = new WebSocket(`${API_URL.replace(/^http/, "ws")}/ws/hardware-monitor`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connecté !");
        //ws.send("getHardwareStatus");
      };

      ws.onmessage = (event) => {
        try {
          const updatedDevices: Hardware[] = JSON.parse(event.data);
          setHardwares(updatedDevices);
          console.log("Mise à jour des matériels via WebSocket :", updatedDevices);
        } catch (err) {
          console.error("Erreur JSON WebSocket:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket fermé, reconnexion dans 3s...");
        reconnectTimer = setTimeout(connect, 5000);
      };

      ws.onerror = (err) => console.error("WebSocket erreur:", err);
    };

    connect();

    return () => {
      socketRef.current?.close();
      clearTimeout(reconnectTimer);
    };
}, []);
 */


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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Gestion des Matériels"
        subtitle="Configuration des matériel de voie"
        icon={Route}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Matériel
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion des Matériels de voie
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
                  Ajouter un matériel
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingHardware ? "Modifier" : "Ajouter"} un matériel
                  </DialogTitle>
                  <DialogDescription>
                    Informations du matériel
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 py-4">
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
                      <Label htmlFor="ip">Adresse ip</Label>
                      <Input
                        id="ip"
                        type="text"
                        value={formData.ip}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            ip: (e.target.value),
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
                            port: (e.target.value),
                          })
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
                        required>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner la voie" /></SelectTrigger>
                        <SelectContent>
                          {lanes.map((lane) => (
                            <SelectItem key={lane.id} value={lane.id || ""}>
                              {lane.name} {lane.toll ? `( ${lane.toll.name})` : ""}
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
                            type: value as Hardware["type"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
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
                          <SelectValue />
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

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {hardwares.map((hardware, index) => {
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
                  default:
                    return "bg-gray-500";
                }
              };

              return (
                <Card
                  key={hardware.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          {/* <div className="h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold">
                            {hardware.name}
                          </div> */}
                          <span className="text-gray-900 dark:text-white">
                            {hardware.name}
                          </span>
                          <Badge
                            className={`${getStatusColor(hardware.status)} text-white`}
                          >
                            {hardware.status === "online"? "Active": hardware.status === "offline"? "Inactive": hardware.status}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          Ip : {hardware.ip}
                        </CardDescription>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          Port : {hardware.port}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Voie
                        </p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                          {hardware.lane?.name} {hardware.lane?.toll ? `( ${hardware.lane?.toll.name})` : ""  }
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Type
                        </p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">
                          {hardware.type === "computer" ? "computer" : hardware.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(hardware)}
                        className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(hardware.id)}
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
