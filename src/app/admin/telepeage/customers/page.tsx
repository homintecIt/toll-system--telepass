"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  telepeageClientService,
  TelepeageClientRequestDTO,
  TelepeageClientResponseDTO,
  TelepeageClientType,
} from "@/services/telepeageService";
import { Pencil, Plus, Users } from "lucide-react";
import { toast } from "sonner";

export default function TelepeageCustomersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageCustomersContent />
    </ProtectedRoute>
  );
}

function TelepeageCustomersContent() {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<TelepeageClientResponseDTO[]>([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] =
    useState<TelepeageClientResponseDTO | null>(null);
  const [formData, setFormData] = useState<TelepeageClientRequestDTO>({
    type: "INDIVIDUAL",
    fullName: "",
    companyName: "",
    phone: "",
    email: "",
    address: "",
  });

  const load = async () => {
    try {
      setLoading(true);
      const data = await telepeageClientService.list();
      setClients(data);
    } catch (error) {
      console.error("Error loading telepeage clients:", error);
      toast.error("Impossible de charger les clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingClient(null);
    setFormData({
      type: "INDIVIDUAL",
      fullName: "",
      companyName: "",
      phone: "",
      email: "",
      address: "",
    });
  };

  const openCreate = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEdit = (client: TelepeageClientResponseDTO) => {
    setEditingClient(client);
    setFormData({
      type: client.type,
      fullName: client.fullName ?? "",
      companyName: client.companyName ?? "",
      phone: client.phone ?? "",
      email: client.email ?? "",
      address: client.address ?? "",
    });
    setIsDialogOpen(true);
  };

  const submit = async () => {
    try {
      if (editingClient) {
        await telepeageClientService.update(editingClient.id, formData);
        toast.success("Client mis à jour");
      } else {
        await telepeageClientService.create(formData);
        toast.success("Client créé");
      }
      setIsDialogOpen(false);
      resetForm();
      load();
    } catch (error) {
      console.error("Error saving telepeage client:", error);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const toggleActive = async (client: TelepeageClientResponseDTO) => {
    try {
      if (client.active) {
        await telepeageClientService.deactivate(client.id);
        toast.success("Client désactivé");
      } else {
        await telepeageClientService.activate(client.id);
        toast.success("Client activé");
      }
      load();
    } catch (error) {
      console.error("Error toggling client active:", error);
      toast.error("Action impossible");
    }
  };

  const activeBadge = (active: boolean) =>
    active ? (
      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
        Actif
      </Badge>
    ) : (
      <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/20">
        Inactif
      </Badge>
    );

  const setField = (key: keyof TelepeageClientRequestDTO, value: string) => {
    setFormData((p) => ({ ...p, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Clients"
        subtitle="Souscripteurs, véhicules et informations"
        icon={Users}
        showBackButton
        rightSlot={
          <Button
            onClick={openCreate}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau client
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Clients</CardTitle>
            <CardDescription>
              Gestion des clients Télépéage (création, édition, activation).
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-10 text-center text-muted-foreground">
                Chargement...
              </div>
            ) : clients.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                Aucun client à afficher.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-gray-200/70 dark:border-gray-800/70">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-[160px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">
                          {c.fullName || c.companyName || c.id}
                        </TableCell>
                        <TableCell>
                          {c.type === "COMPANY" ? "Entreprise" : "Particulier"}
                        </TableCell>
                        <TableCell>{c.phone || "-"}</TableCell>
                        <TableCell>{c.email || "-"}</TableCell>
                        <TableCell>{activeBadge(c.active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEdit(c)}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Éditer
                            </Button>
                            <Button
                              variant={c.active ? "secondary" : "default"}
                              size="sm"
                              onClick={() => toggleActive(c)}
                            >
                              {c.active ? "Désactiver" : "Activer"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editingClient ? "Modifier le client" : "Nouveau client"}
            </DialogTitle>
            <DialogDescription>
              Renseigne les informations du client Télépéage.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={(formData.type || "INDIVIDUAL") as TelepeageClientType}
                onValueChange={(value) =>
                  setFormData((p) => ({
                    ...p,
                    type: value as TelepeageClientType,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INDIVIDUAL">Particulier</SelectItem>
                  <SelectItem value="COMPANY">Entreprise</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input
                value={formData.phone || ""}
                onChange={(e) => setField("phone", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Nom complet</Label>
              <Input
                value={formData.fullName || ""}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="Nom du client"
              />
            </div>

            <div className="space-y-2">
              <Label>Entreprise</Label>
              <Input
                value={formData.companyName || ""}
                onChange={(e) => setField("companyName", e.target.value)}
                placeholder="Nom de l'entreprise"
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                value={formData.email || ""}
                onChange={(e) => setField("email", e.target.value)}
                type="email"
              />
            </div>

            <div className="space-y-2">
              <Label>Adresse</Label>
              <Input
                value={formData.address || ""}
                onChange={(e) => setField("address", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submit}>{editingClient ? "Enregistrer" : "Créer"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
