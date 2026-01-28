"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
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
  vacationService,
  vacationTypeService,
  laneService,
  cashierService,
} from "@/services/apiService";
import { VacationType, Lane, Cashier, Vacation } from "@/types";
import { toast } from "sonner";
import {
  Clock,
  User,
  DollarSign,
  Save,
  Loader2,
  Briefcase,
  Car,
  Calendar
} from "lucide-react";

interface VacationFormProps {
  vacation?: Vacation;
  onSuccess: () => void;
  onCancel: () => void;
}

export function VacationForm({
  vacation,
  onSuccess,
  onCancel,
}: VacationFormProps) {
  const [loading, setLoading] = useState(false);
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [formData, setFormData] = useState({
    vacationTypeId: "",
    laneId: "",
    cashierId: "",
    startTime: "",
    openingBalance: 200.0,
  });

  const isEditing = !!vacation;

  useEffect(() => {
    loadData();
    if (isEditing && vacation) {
      setFormData({
        vacationTypeId: vacation.vacationTypeId || "",
        laneId: vacation.laneId || "",
        cashierId: vacation.caissierId || vacation.caissier?.id || "",
        startTime: vacation.startDatetime
          ? new Date(vacation.startDatetime).toISOString().slice(0, 16)
          : "",
        openingBalance: vacation.openingBalance || 200.0,
      });
    }
  }, [vacation, isEditing]);

  const loadData = async () => {
    try {
      const [typesData, lanesData, cashiersData] = await Promise.all([
        vacationTypeService.getAll(),
        laneService.getAll(),
        cashierService.getAll(),
      ]);
      setVacationTypes(typesData);
      setLanes(lanesData);
      setCashiers(cashiersData);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Erreur lors du chargement des données");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.vacationTypeId ||
      !formData.laneId ||
      !formData.cashierId ||
      !formData.startTime
    ) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    try {
      const startTime = new Date(formData.startTime);

      if (isEditing && vacation) {
        await vacationService.update(vacation.id, {
          vacationTypeId: formData.vacationTypeId,
          laneId: formData.laneId,
          caissierId: formData.cashierId,
          date: startTime,
          status: vacation.status,
          openingBalance: formData.openingBalance,
        });
        toast.success("Vacation modifiée avec succès");
      } else {
        await vacationService.create({
          vacationTypeId: formData.vacationTypeId,
          laneId: formData.laneId,
          caissierId: formData.cashierId,
          date: startTime,
          status: "scheduled",
          openingBalance: formData.openingBalance,
        });
        toast.success("Vacation créée avec succès");
      }

      onSuccess();
    } catch (error) {
      console.error("Error saving vacation:", error);
      toast.error(
        `Erreur lors de ${isEditing ? "la modification" : "la création"} de la vacation`
      );
    } finally {
      setLoading(false);
    }
  };

  const getAvailableLanes = () => {
    // Filter out lanes that already have active vacations
    return lanes.filter((lane) => {
      // For now, allow all lanes - in a real app, you'd check for conflicts
      return lane.status === "online" || lane.status === "approved";
    });
  };

  const getAvailableCashiers = () => {
    // Filter out cashiers that already have active vacations
    return cashiers.filter((cashier) => {
      // For now, allow all cashiers - in a real app, you'd check for conflicts
      return cashier.active;
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-600 text-slate-900 flex items-center justify-center shadow-lg">
              <Briefcase className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                {isEditing ? "Modifier une vacation" : "Créer une vacation"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Renseignez les informations obligatoires pour planifier la vacation.
              </p>
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-gray-900/5 dark:bg-white/10 px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-200">
            Champs requis: *
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-2xl border border-yellow-400/30 dark:border-yellow-500/30 bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm shadow-lg overflow-hidden">
          <div className="p-6">
            <div className="grid gap-5 md:grid-cols-2">
              {/* Type de Vacation */}
              <div className="space-y-2">
                <Label htmlFor="vacationType" className="text-xs font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase">
                  Type de Vacation <span className="text-red-500 ml-1">*</span>
                </Label>
                <Select
                  value={formData.vacationTypeId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, vacationTypeId: value })
                  }
                >
                  <SelectTrigger className="h-12 border border-gray-200/80 dark:border-gray-700 bg-white/60 dark:bg-gray-950/20 rounded-xl transition-colors focus:ring-2 focus:ring-yellow-500/20">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Sélectionner un type de vacation" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-gray-200 dark:border-gray-700">
                    {vacationTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id} className="h-10 rounded-md">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span className="font-medium">{type.name}</span>
                          <span className="text-gray-500 text-sm">({type.startTime} - {type.endTime})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Voie */}
              <div className="space-y-2 gap-7">
                <Label htmlFor="lane" className="text-xs font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase">
                  Voie <span className="text-red-500 ml-1">*</span>
                </Label>
                <Select
                  value={formData.laneId}
                  onValueChange={(value) => setFormData({ ...formData, laneId: value })}
                >
                  <SelectTrigger className="h-12 border border-gray-200/80 dark:border-gray-700 bg-white/60 dark:bg-gray-950/20 rounded-xl transition-colors focus:ring-2 focus:ring-yellow-500/20">
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Sélectionner une voie" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-gray-200 dark:border-gray-700">
                    {getAvailableLanes()
                      .filter((lane) => !!lane.id)
                      .map((lane) => (
                        <SelectItem key={lane.id as string} value={lane.id as string} className="h-10 rounded-md">
                          <div className="flex items-center space-x-2">
                            <Car className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">{lane.name}</span>
                            <span className="text-gray-500 text-sm">- {lane.direction === "entry" ? "Entrée" : lane.direction === "exit" ? "Sortie" : "Inconnu"}</span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Caissier */}
              <div className="space-y-2">
                <Label htmlFor="cashier" className="text-xs font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase">
                  Caissier <span className="text-red-500 ml-1">*</span>
                </Label>
                <Select
                  value={formData.cashierId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, cashierId: value })
                  }
                >
                  <SelectTrigger className="h-12 border border-gray-200/80 dark:border-gray-700 bg-white/60 dark:bg-gray-950/20 rounded-xl transition-colors focus:ring-2 focus:ring-yellow-500/20">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Sélectionner un caissier" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-gray-200 dark:border-gray-700">
                    {getAvailableCashiers().map((cashier) => (
                      <SelectItem key={cashier.id} value={cashier.id} className="h-10 rounded-md">
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-medium">{cashier.fullName}</span>
                          <span className="text-gray-500 text-sm">({cashier.pseudo})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-xs font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase">
                  Date de Début <span className="text-red-500 ml-1">*</span>
                </Label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="startTime"
                    type="date"
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: e.target.value })
                    }
                    required
                    className="h-12 pl-10 border border-gray-200/80 dark:border-gray-700 bg-white/60 dark:bg-gray-950/20 rounded-xl transition-colors focus:ring-2 focus:ring-yellow-500/20"
                  />
                </div>
              </div>

              {/* Solde d'Ouverture */}
              <div className="space-y-2">
                <Label htmlFor="openingBalance" className="text-xs font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase">
                  Solde d'Ouverture (CFA)
                </Label>
                <div className="relative">
                  <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="openingBalance"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.openingBalance}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        openingBalance: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-12 pl-10 border border-gray-200/80 dark:border-gray-700 bg-white/60 dark:bg-gray-950/20 rounded-xl transition-colors focus:ring-2 focus:ring-yellow-500/20"
                    placeholder="200.00"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200/70 dark:border-gray-800/80 bg-white/50 dark:bg-gray-950/10 px-6 py-4">
            <div className="text-xs text-muted-foreground">
              {isEditing ? "Vous modifiez une vacation existante." : "Vous créez une nouvelle vacation."}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="border-yellow-400/30 dark:border-yellow-500/30 bg-white/60 dark:bg-gray-950/20"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Modification..." : "Création..."}
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {isEditing ? "Modifier la Vacation" : "Créer la Vacation"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
