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
  telepeageSubscriptionService,
  telepeageTopUpService,
  TelepeageSubscriptionResponseDTO,
  TelepeageTopUpCreateDTO,
  TelepeageTopUpMethod,
  TelepeageTopUpResponseDTO,
  TelepeageTopUpStatus,
} from "@/services/telepeageService";
import { Plus, Wallet } from "lucide-react";
import { toast } from "sonner";

export default function TelepeageRechargesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageRechargesContent />
    </ProtectedRoute>
  );
}

function TelepeageRechargesContent() {
  const [loading, setLoading] = useState(true);
  const [topups, setTopups] = useState<TelepeageTopUpResponseDTO[]>([]);
  const [subscriptions, setSubscriptions] = useState<
    TelepeageSubscriptionResponseDTO[]
  >([]);

  const [filters, setFilters] = useState<{
    status?: TelepeageTopUpStatus;
    subscriptionId?: string;
  }>({});

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState<TelepeageTopUpCreateDTO>({
    subscriptionId: "",
    amount: 0,
    method: "CARD",
    currency: "XOF",
    reference: "",
  });

  const load = async () => {
    try {
      setLoading(true);
      const [t, s] = await Promise.all([
        telepeageTopUpService.list(filters),
        telepeageSubscriptionService.list(),
      ]);
      setTopups(t);
      setSubscriptions(s);
    } catch (error) {
      console.error("Error loading telepeage topups:", error);
      toast.error("Impossible de charger les rechargements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    load();
  }, [filters.status, filters.subscriptionId]);

  const resetForm = () => {
    setFormData({
      subscriptionId: "",
      amount: 0,
      method: "CARD",
      currency: "XOF",
      reference: "",
    });
  };

  const create = async () => {
    if (!formData.subscriptionId) {
      toast.error("Abonnement requis");
      return;
    }
    try {
      await telepeageTopUpService.create(formData);
      toast.success("Rechargement créé");
      setIsCreateOpen(false);
      resetForm();
      load();
    } catch (error) {
      console.error("Error creating topup:", error);
      toast.error("Erreur lors de la création");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Rechargements"
        subtitle="Crédits, mouvements et historique"
        icon={Wallet}
        showBackButton
        rightSlot={
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau rechargement
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Rechargements</CardTitle>
            <CardDescription>
              Historique des rechargements.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <Select
                value={filters.status || "ALL"}
                onValueChange={(value) =>
                  setFilters((p) => ({
                    ...p,
                    status:
                      value === "ALL" ? undefined : (value as TelepeageTopUpStatus),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les statuts</SelectItem>
                  <SelectItem value="PENDING">En attente</SelectItem>
                  <SelectItem value="COMPLETED">Terminé</SelectItem>
                  <SelectItem value="FAILED">Échec</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.subscriptionId || "ALL"}
                onValueChange={(value) =>
                  setFilters((p) => ({
                    ...p,
                    subscriptionId: value === "ALL" ? undefined : value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Abonnement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les abonnements</SelectItem>
                  {subscriptions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="py-10 text-center text-muted-foreground">
                Chargement...
              </div>
            ) : topups.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                Aucun rechargement à afficher.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-gray-200/70 dark:border-gray-800/70">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Abonnement</TableHead>
                      <TableHead className="text-right">Montant</TableHead>
                      <TableHead>Méthode</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Référence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topups.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">{t.subscriptionId}</TableCell>
                        <TableCell className="text-right">{String(t.amount ?? "-")}</TableCell>
                        <TableCell>{t.method}</TableCell>
                        <TableCell>{t.status}</TableCell>
                        <TableCell>{t.reference || "-"}</TableCell>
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
        open={isCreateOpen}
        onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nouveau rechargement</DialogTitle>
            <DialogDescription>Créer un rechargement Télépéage.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Abonnement</Label>
              <Select
                value={formData.subscriptionId || ""}
                onValueChange={(value) =>
                  setFormData((p) => ({ ...p, subscriptionId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un abonnement" />
                </SelectTrigger>
                <SelectContent>
                  {subscriptions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Montant</Label>
              <Input
                type="number"
                value={String(formData.amount ?? "")}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, amount: Number(e.target.value) }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Devise</Label>
              <Input
                value={formData.currency || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, currency: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Méthode</Label>
              <Select
                value={(formData.method || "CARD") as TelepeageTopUpMethod}
                onValueChange={(value) =>
                  setFormData((p) => ({
                    ...p,
                    method: value as TelepeageTopUpMethod,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Méthode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CARD">Carte</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="MOBILE_MONEY">Mobile money</SelectItem>
                  <SelectItem value="TRANSFER">Virement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Référence</Label>
              <Input
                value={formData.reference || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, reference: e.target.value }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Annuler
            </Button>
            <Button onClick={create}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
