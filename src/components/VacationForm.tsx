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
  Calendar,
  Clock,
  User,
  MapPin,
  DollarSign,
  Save,
  X,
  Loader2,
  Briefcase,
  Car,
  CreditCard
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
  const [openCashierPopover, setOpenCashierPopover] = useState(false);
  const [formData, setFormData] = useState({
    vacationTypeId: "",
    laneId: "",
    cashierId: "",
    startTime: "",
    openingBalance: 200.0,
  });
const handleVacationTypeChange = async (vacationTypeId: string) => {
  setFormData((prevData) => ({
    ...prevData,
    vacationTypeId,
  }));

  if (!formData.startTime) {
    return;
  }

  try {
    // Ensure we have just the date part (YYYY-MM-DD)
    const dateOnly = formData.startTime.includes('T') 
      ? formData.startTime.split('T')[0] 
      : formData.startTime;
    
    const lanesData = await laneService.getAllAvailableLane(
      dateOnly,
      vacationTypeId
    );

    setLanes(lanesData);

    const cashiersData = await cashierService.getAllAvailableCashier(
      dateOnly,
      vacationTypeId
    );

    setCashiers(cashiersData);
  } catch (error) {
    console.error("Erreur lors du chargement des voies", error);
  }

};

const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const date = e.target.value;
  setFormData((formData) => ({
    ...formData,
    startTime: date,
  }));

  if (!formData.vacationTypeId) {
    return;
  }

  try {
    // Date input already gives us YYYY-MM-DD format
    const lanesData = await laneService.getAllAvailableLane(
      date,
      formData.vacationTypeId,
    );

    setLanes(lanesData);

    const cashiersData = await cashierService.getAllAvailableCashier(
      date,
      formData.vacationTypeId,
    );

    setCashiers(cashiersData);
  } catch (error) {
    console.error("Erreur lors du chargement des voies", error);
  }

};

  const isEditing = !!vacation;

  useEffect(() => {
    loadData();
    if (isEditing && vacation) {
      // Extract just the date part (YYYY-MM-DD) for date input
      const startTime = vacation.startDatetime
        ? new Date(vacation.startDatetime).toISOString().slice(0, 10)
        : "";
      
      setFormData({
        vacationTypeId: vacation.vacationTypeId || "",
        laneId: vacation.laneId || "",
        cashierId: vacation.caissier?.id || vacation.caissierId || "",
        startTime: startTime,
        openingBalance: vacation.openingBalance || 200.0,
      });
      
      // Load available lanes and cashiers for the vacation being edited
      if (startTime && vacation.vacationTypeId) {
        loadAvailableData(startTime, vacation.vacationTypeId);
      }
    }
  }, [vacation, isEditing]);
  
  const loadAvailableData = async (date: string, vacationTypeId: string) => {
    try {
      const [lanesData, cashiersData] = await Promise.all([
        laneService.getAllAvailableLane(date, vacationTypeId),
        cashierService.getAllAvailableCashier(date, vacationTypeId),
      ]);
      
      // When editing, ensure the current vacation's lane and cashier are included
      if (isEditing && vacation) {
        // Add current lane if not in the list
        if (vacation.lane && !lanesData.find(l => l.id === vacation.laneId)) {
          lanesData.push(vacation.lane);
        }
        // Add current cashier if not in the list
        if (vacation.caissier && !cashiersData.find(c => c.id === vacation.caissierId)) {
          cashiersData.push(vacation.caissier);
        }
      }
      
      setLanes(lanesData);
      setCashiers(cashiersData);
    } catch (error) {
      console.error("Error loading available data:", error);
    }
  };

  const loadData = async () => {
    try {
     /*  const [typesData, cashiersData,lanesData] = await Promise.all([
        vacationTypeService.getAll(),
        cashierService.getAllAvailableCashier(formData.startTime, formData.vacationTypeId),
        laneService.getAllAvailableLane(formData.startTime, formData.vacationTypeId),
      ]);
      setVacationTypes(typesData);
      setLanes(lanesData);
      setCashiers(cashiersData); */
      
      const typesData = await vacationTypeService.getAll();

      setVacationTypes(typesData);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Erreur lors du chargement des données");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.startTime) {
      toast.error("Veuillez choisir la date de début de la vacation");
      return;
    }else if (!formData.vacationTypeId) {
      toast.error("Veuillez choisir la vacation");
      return;
    }else if (!formData.laneId) {
      toast.error("Veuillez choisir la voie");
      return;
    }else if (!formData.cashierId) {
      toast.error("Veuillez choisir le caissier");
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
    <div className="max-w-2xl mx-auto">
    

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
          <div className="space-y-6">

              {/* Date */}
            <div className="space-y-3">
              <Label htmlFor="startTime" className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase text-xs">
                Date de Début <span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="startTime"
                type="date"
                value={formData.startTime}
                onChange={(e) =>handleDateChange(e)}
                required
                className="h-12 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500"
              />
            </div>
            {/* Type de Vacation */}
            <div className="space-y-3">
              <Label htmlFor="vacationType" className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase text-xs">
                Type de Vacation <span className="text-red-500 ml-1">*</span>
              </Label>
              <Select
                value={formData.vacationTypeId}
                /* onValueChange={(value) =>
                  setFormData({ ...formData, vacationTypeId: value })
                } */
               onValueChange={handleVacationTypeChange}
              >
                <SelectTrigger className="h-12 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500">
                  <SelectValue placeholder="Sélectionner un type de vacation" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-gray-200 dark:border-gray-600">
                  {vacationTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id} className="h-10 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20">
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
            <div className="space-y-3">
              <Label htmlFor="lane" className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase text-xs">
                Voie <span className="text-red-500 ml-1">*</span>
              </Label>
              <Select
                value={formData.laneId}
                onValueChange={(value) => setFormData({ ...formData, laneId: value })}
              >
                <SelectTrigger className="h-12 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500">
                  <SelectValue placeholder="Sélectionner une voie" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-gray-200 dark:border-gray-600">
                  {lanes.filter(lane => lane.id).map((lane) => (
                    <SelectItem key={lane.id} value={lane.id!} className="h-10 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20">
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
            <div className="space-y-3">
              <Label htmlFor="cashier" className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase text-xs">
                Caissier <span className="text-red-500 ml-1">*</span>
              </Label>
              <Select
                value={formData.cashierId}
                onValueChange={(value) =>
                  setFormData({ ...formData, cashierId: value })
                }
              >
                <SelectTrigger className="h-12 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500">
                  <SelectValue placeholder="Sélectionner un caissier" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-2 border-gray-200 dark:border-gray-600">
                  {getAvailableCashiers().map((cashier) => (
                    <SelectItem key={cashier.id} value={cashier.id} className="h-10 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20">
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

            {/* Solde d'Ouverture */}
            <div className="space-y-3">
              <Label htmlFor="openingBalance" className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide uppercase text-xs">
                Solde d'Ouverture (CFA)
              </Label>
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
                className="h-12 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500"
                placeholder="200.00"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="px-8 py-3 border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 font-medium"
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 font-semibold"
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
      </form>
    </div>
  );
}
