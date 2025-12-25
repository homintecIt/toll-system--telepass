"use client";

import { useEffect, useMemo, useState } from "react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  telepeagePlanService,
  telepeageSubscriptionService,
  TelepeageClientResponseDTO,
  TelepeagePlanResponseDTO,
  TelepeageSubscriptionResponseDTO,
  TelepeageSubscriptionStatus,
} from "@/services/telepeageService";
import { CreditCard, MoreVertical, Plus } from "lucide-react";
import { toast } from "sonner";

export default function TelepeageSubscriptionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageSubscriptionsContent />
    </ProtectedRoute>
  );
}

function TelepeageSubscriptionsContent() {
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState<
    TelepeageSubscriptionResponseDTO[]
  >([]);
  const [clients, setClients] = useState<TelepeageClientResponseDTO[]>([]);
  const [plans, setPlans] = useState<TelepeagePlanResponseDTO[]>([]);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createPayload, setCreatePayload] = useState({
    clientId: "",
    planId: "",
  });

  const clientById = useMemo(() => {
    const map = new Map<string, TelepeageClientResponseDTO>();
    clients.forEach((c) => map.set(c.id, c));
    return map;
  }, [clients]);

  const planById = useMemo(() => {
    const map = new Map<string, TelepeagePlanResponseDTO>();
    plans.forEach((p) => map.set(p.id, p));
    return map;
  }, [plans]);

  const load = async () => {
    try {
      setLoading(true);
      const [subs, cls, pls] = await Promise.all([
        telepeageSubscriptionService.list(),
        telepeageClientService.list(),
        telepeagePlanService.list(),
      ]);
      setSubscriptions(subs);
      setClients(cls);
      setPlans(pls);
    } catch (error) {
      console.error("Error loading telepeage subscriptions:", error);
      toast.error("Impossible de charger les abonnements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const formatMoney = (value: unknown, currency?: string) => {
    const suffix = currency ? ` ${currency}` : "";
    if (value === null || value === undefined) return "-";
    if (typeof value === "number") return `${value}${suffix}`;
    if (typeof value === "string") return `${value}${suffix}`;
    try {
      return `${JSON.stringify(value)}${suffix}`;
    } catch {
      return `-${suffix}`;
    }
  };

  const getStatusBadge = (status: TelepeageSubscriptionStatus) => {
    switch (status) {
      case "ACTIVE":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
            Actif
          </Badge>
        );
      case "SUSPENDED":
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20">
            Suspendu
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/20">
            Annulé
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const submitCreate = async () => {
    if (!createPayload.clientId || !createPayload.planId) {
      toast.error("Client et plan requis");
      return;
    }
    try {
      await telepeageSubscriptionService.create({
        clientId: createPayload.clientId,
        planId: createPayload.planId,
      });
      toast.success("Abonnement créé avec succès");
      setIsCreateOpen(false);
      setCreatePayload({ clientId: "", planId: "" });
      load();
    } catch (error) {
      console.error("Error creating subscription:", error);
      toast.error("Erreur lors de la création");
    }
  };

  const runAction = async (
    sub: TelepeageSubscriptionResponseDTO,
    action: "activate" | "suspend" | "cancel"
  ) => {
    try {
      if (action === "activate") {
        await telepeageSubscriptionService.activate(sub.id);
        toast.success("Abonnement activé");
      }
      if (action === "suspend") {
        await telepeageSubscriptionService.suspend(sub.id);
        toast.success("Abonnement suspendu");
      }
      if (action === "cancel") {
        await telepeageSubscriptionService.cancel(sub.id);
        toast.success("Abonnement annulé");
      }
      load();
    } catch (error) {
      console.error("Error updating subscription status:", error);
      toast.error("Action impossible");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Abonnements"
        subtitle="Création, renouvellement et suspension"
        icon={CreditCard}
        showBackButton
        rightSlot={
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouvel abonnement
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Abonnements</CardTitle>
            <CardDescription>
              Liste des abonnements Télépéage (création + statut).
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-10 text-center text-muted-foreground">
                Chargement...
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                Aucun abonnement à afficher.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-gray-200/70 dark:border-gray-800/70">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Solde</TableHead>
                      <TableHead className="w-[80px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.map((sub) => {
                      const client = clientById.get(sub.clientId);
                      const plan = planById.get(sub.planId);

                      return (
                        <TableRow key={sub.id}>
                          <TableCell className="font-medium">
                            {client?.fullName || client?.companyName || sub.clientId}
                          </TableCell>
                          <TableCell>{plan?.name || sub.planId}</TableCell>
                          <TableCell>{getStatusBadge(sub.status)}</TableCell>
                          <TableCell className="text-right">
                            {formatMoney(sub.balance, sub.currency)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => runAction(sub, "activate")}
                                >
                                  Activer
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => runAction(sub, "suspend")}
                                >
                                  Suspendre
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => runAction(sub, "cancel")}
                                >
                                  Annuler
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nouvel abonnement</DialogTitle>
            <DialogDescription>
              Sélectionne un client et un plan pour créer un abonnement.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm font-medium">Client</div>
              <Select
                value={createPayload.clientId}
                onValueChange={(value) =>
                  setCreatePayload((p) => ({ ...p, clientId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.fullName || c.companyName || c.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Plan</div>
              <Select
                value={createPayload.planId}
                onValueChange={(value) =>
                  setCreatePayload((p) => ({ ...p, planId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submitCreate}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
