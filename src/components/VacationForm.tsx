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
  const [openCashierPopover, setOpenCashierPopover] = useState(false);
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
        cashierId: vacation.caissier?.id || "",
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
          startDatetime: startTime,
          status: vacation.status,
          openingBalance: formData.openingBalance,
        });
        toast.success("Vacation modifiée avec succès");
      } else {
        await vacationService.create({
          vacationTypeId: formData.vacationTypeId,
          laneId: formData.laneId,
          caissierId: formData.cashierId,
          startDatetime: startTime,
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
      return lane.status === "active";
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
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 h-full">
      <div className="space-y-2">
        <Label htmlFor="vacationType">Type de Vacation *</Label>
        <Select
          value={formData.vacationTypeId}
          onValueChange={(value) =>
            setFormData({ ...formData, vacationTypeId: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner vacation" />
          </SelectTrigger>
          <SelectContent>
            {vacationTypes.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.name} ({type.startTime} - {type.endTime})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lane">Voie *</Label>
        <Select
          value={formData.laneId}
          onValueChange={(value) => setFormData({ ...formData, laneId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder=".      Sélectionner une voie" />
          </SelectTrigger>
          <SelectContent>
            {lanes.map((lane) => (
              <SelectItem key={lane.id} value={lane.id}>
                {lane.name} - {lane.direction === "entry" ? "Entrée" : "Sortie"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cashier">Caissier *</Label>
        <Select
          value={formData.cashierId}
          onValueChange={(value) =>
            setFormData({ ...formData, cashierId: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner un caissier" />
          </SelectTrigger>
          <SelectContent>
            {getAvailableCashiers().map((cashier) => (
              <SelectItem key={cashier.id} value={cashier.id}>
                {cashier.fullName} ({cashier.pseudo})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="startTime">Date et Heure de Début *</Label>
        <Input
          id="startTime"
          type="datetime-local"
          value={formData.startTime}
          onChange={(e) =>
            setFormData({ ...formData, startTime: e.target.value })
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="openingBalance">Solde d'Ouverture (€)</Label>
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
        />
      </div>

      <div className="flex gap-4 pt-6 col-span-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
        >
          {loading
            ? isEditing
              ? "Modification..."
              : "Création..."
            : isEditing
              ? "Modifier la Vacation"
              : "Créer la Vacation"}
        </Button>
      </div>
    </form>
  );
}
