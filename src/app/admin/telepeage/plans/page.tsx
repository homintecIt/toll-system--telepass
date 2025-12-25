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
  telepeagePlanService,
  TelepeagePlanBillingCycle,
  TelepeagePlanRequestDTO,
  TelepeagePlanResponseDTO,
} from "@/services/telepeageService";
import { CreditCard, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

export default function TelepeagePlansPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeagePlansContent />
    </ProtectedRoute>
  );
}

function TelepeagePlansContent() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<TelepeagePlanResponseDTO[]>([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<TelepeagePlanResponseDTO | null>(
    null
  );
  const [formData, setFormData] = useState<TelepeagePlanRequestDTO>({
    name: "",
    billingCycle: "MONTHLY",
    signupFee: 0,
    recurringFee: 0,
    currency: "XOF",
  });

  const load = async () => {
    try {
      setLoading(true);
      const data = await telepeagePlanService.list();
      setPlans(data);
    } catch (error) {
      console.error("Error loading telepeage plans:", error);
      toast.error("Impossible de charger les plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingPlan(null);
    setFormData({
      name: "",
      billingCycle: "MONTHLY",
      signupFee: 0,
      recurringFee: 0,
      currency: "XOF",
    });
  };

  const openCreate = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEdit = (plan: TelepeagePlanResponseDTO) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      billingCycle: plan.billingCycle,
      signupFee: plan.signupFee as any,
      recurringFee: plan.recurringFee as any,
      currency: plan.currency,
    });
    setIsDialogOpen(true);
  };

  const submit = async () => {
    try {
      if (editingPlan) {
        await telepeagePlanService.update(editingPlan.id, formData);
        toast.success("Plan mis à jour");
      } else {
        await telepeagePlanService.create(formData);
        toast.success("Plan créé");
      }
      setIsDialogOpen(false);
      resetForm();
      load();
    } catch (error) {
      console.error("Error saving telepeage plan:", error);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const activate = async (plan: TelepeagePlanResponseDTO) => {
    try {
      await telepeagePlanService.activate(plan.id);
      toast.success("Plan activé");
      load();
    } catch (error) {
      console.error("Error activating telepeage plan:", error);
      toast.error("Activation impossible");
    }
  };

  const activeBadge = (active: boolean) =>
    active ? (
      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
        Actif
      </Badge>
    ) : (
      <Badge className="bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/20">
        Inactif
      </Badge>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Plans"
        subtitle="Formules, tarifs et conditions"
        icon={CreditCard}
        showBackButton
        rightSlot={
          <Button
            onClick={openCreate}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau plan
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Plans</CardTitle>
            <CardDescription>
              Gestion des plans Télépéage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-10 text-center text-muted-foreground">
                Chargement...
              </div>
            ) : plans.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                Aucun plan à afficher.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-gray-200/70 dark:border-gray-800/70">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Cycle</TableHead>
                      <TableHead className="text-right">Frais inscription</TableHead>
                      <TableHead className="text-right">Frais récurrents</TableHead>
                      <TableHead>Devise</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-[200px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>{p.billingCycle}</TableCell>
                        <TableCell className="text-right">{String(p.signupFee ?? "-")}</TableCell>
                        <TableCell className="text-right">{String(p.recurringFee ?? "-")}</TableCell>
                        <TableCell>{p.currency}</TableCell>
                        <TableCell>{activeBadge(p.active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEdit(p)}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Éditer
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => activate(p)}
                              disabled={p.active}
                            >
                              Activer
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
              {editingPlan ? "Modifier le plan" : "Nouveau plan"}
            </DialogTitle>
            <DialogDescription>
              Paramètres du plan Télépéage.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Nom</Label>
              <Input
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Cycle</Label>
              <Select
                value={(formData.billingCycle || "MONTHLY") as TelepeagePlanBillingCycle}
                onValueChange={(value) =>
                  setFormData((p) => ({
                    ...p,
                    billingCycle: value as TelepeagePlanBillingCycle,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Cycle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONTHLY">Mensuel</SelectItem>
                  <SelectItem value="YEARLY">Annuel</SelectItem>
                  <SelectItem value="PREPAID">Prépayé</SelectItem>
                </SelectContent>
              </Select>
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
              <Label>Frais d'inscription</Label>
              <Input
                type="number"
                value={String(formData.signupFee ?? "")}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    signupFee: Number(e.target.value),
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Frais récurrents</Label>
              <Input
                type="number"
                value={String(formData.recurringFee ?? "")}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    recurringFee: Number(e.target.value),
                  }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submit}>{editingPlan ? "Enregistrer" : "Créer"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
