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
import { Input } from "@/components/ui/input";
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
  telepeageTagService,
  TelepeageSubscriptionResponseDTO,
  TelepeageTagResponseDTO,
  TelepeageTagStatus,
} from "@/services/telepeageService";
import { BadgeCheck, MoreVertical, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TelepeageTagsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageTagsContent />
    </ProtectedRoute>
  );
}

function TelepeageTagsContent() {
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState<TelepeageTagResponseDTO[]>([]);
  const [subscriptions, setSubscriptions] = useState<
    TelepeageSubscriptionResponseDTO[]
  >([]);

  const [filters, setFilters] = useState<{
    status?: TelepeageTagStatus;
    subscriptionId?: string;
  }>({});

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [tagId, setTagId] = useState("");

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [assignTag, setAssignTag] = useState<TelepeageTagResponseDTO | null>(
    null
  );
  const [assignSubscriptionId, setAssignSubscriptionId] = useState("");

  const subscriptionById = useMemo(() => {
    const map = new Map<string, TelepeageSubscriptionResponseDTO>();
    subscriptions.forEach((s) => map.set(s.id, s));
    return map;
  }, [subscriptions]);

  const load = async () => {
    try {
      setLoading(true);
      const [t, s] = await Promise.all([
        telepeageTagService.list(filters),
        telepeageSubscriptionService.list(),
      ]);
      setTags(t);
      setSubscriptions(s);
    } catch (error) {
      console.error("Error loading telepeage tags:", error);
      toast.error("Impossible de charger les tags");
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

  const statusBadge = (status: TelepeageTagStatus) => {
    switch (status) {
      case "AVAILABLE":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
            Disponible
          </Badge>
        );
      case "ASSIGNED":
        return (
          <Badge className="bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/20">
            Affecté
          </Badge>
        );
      case "LOST":
        return (
          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20">
            Perdu
          </Badge>
        );
      case "DISABLED":
        return (
          <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/20">
            Désactivé
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const create = async () => {
    if (!tagId.trim()) {
      toast.error("Identifiant tag requis");
      return;
    }
    try {
      await telepeageTagService.create({ tagId: tagId.trim() });
      toast.success("Tag créé");
      setIsCreateOpen(false);
      setTagId("");
      load();
    } catch (error) {
      console.error("Error creating tag:", error);
      toast.error("Erreur lors de la création");
    }
  };

  const openAssign = (tag: TelepeageTagResponseDTO) => {
    setAssignTag(tag);
    setAssignSubscriptionId(tag.subscriptionId || "");
    setIsAssignOpen(true);
  };

  const submitAssign = async () => {
    if (!assignTag) return;
    if (!assignSubscriptionId) {
      toast.error("Abonnement requis");
      return;
    }
    try {
      await telepeageTagService.assign(assignTag.id, {
        subscriptionId: assignSubscriptionId,
      });
      toast.success("Tag affecté");
      setIsAssignOpen(false);
      setAssignTag(null);
      setAssignSubscriptionId("");
      load();
    } catch (error) {
      console.error("Error assigning tag:", error);
      toast.error("Affectation impossible");
    }
  };

  const runAction = async (
    tag: TelepeageTagResponseDTO,
    action: "unassign" | "lost" | "disable"
  ) => {
    try {
      if (action === "unassign") {
        await telepeageTagService.unassign(tag.id);
        toast.success("Tag désaffecté");
      }
      if (action === "lost") {
        await telepeageTagService.lost(tag.id);
        toast.success("Tag marqué perdu");
      }
      if (action === "disable") {
        await telepeageTagService.disable(tag.id);
        toast.success("Tag désactivé");
      }
      load();
    } catch (error) {
      console.error("Error updating tag:", error);
      toast.error("Action impossible");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Badges & Tags"
        subtitle="Inventaire, affectation et statut"
        icon={BadgeCheck}
        showBackButton
        rightSlot={
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau tag
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-base">Badges/Tags</CardTitle>
            <CardDescription>
              Inventaire des tags Télépéage.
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
                      value === "ALL" ? undefined : (value as TelepeageTagStatus),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les statuts</SelectItem>
                  <SelectItem value="AVAILABLE">Disponible</SelectItem>
                  <SelectItem value="ASSIGNED">Affecté</SelectItem>
                  <SelectItem value="LOST">Perdu</SelectItem>
                  <SelectItem value="DISABLED">Désactivé</SelectItem>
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
            ) : tags.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                Aucun tag à afficher.
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-gray-200/70 dark:border-gray-800/70">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tag</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Abonnement</TableHead>
                      <TableHead className="w-[80px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tags.map((t) => {
                      const sub = t.subscriptionId
                        ? subscriptionById.get(t.subscriptionId)
                        : undefined;
                      return (
                        <TableRow key={t.id}>
                          <TableCell className="font-medium">{t.tagId}</TableCell>
                          <TableCell>{statusBadge(t.status)}</TableCell>
                          <TableCell>{sub?.id || t.subscriptionId || "-"}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openAssign(t)}>
                                  Affecter
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => runAction(t, "unassign")}
                                >
                                  Désaffecter
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => runAction(t, "lost")}
                                >
                                  Marquer perdu
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => runAction(t, "disable")}
                                >
                                  Désactiver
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
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Nouveau tag</DialogTitle>
            <DialogDescription>Créer un tag dans l'inventaire.</DialogDescription>
          </DialogHeader>
          <Input value={tagId} onChange={(e) => setTagId(e.target.value)} placeholder="TAG-001" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Annuler
            </Button>
            <Button onClick={create}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isAssignOpen}
        onOpenChange={(open) => {
          setIsAssignOpen(open);
          if (!open) {
            setAssignTag(null);
            setAssignSubscriptionId("");
          }
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Affecter un tag</DialogTitle>
            <DialogDescription>
              Tag: {assignTag?.tagId || "-"}
            </DialogDescription>
          </DialogHeader>
          <Select value={assignSubscriptionId} onValueChange={setAssignSubscriptionId}>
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submitAssign}>Affecter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
