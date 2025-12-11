"use client";

import { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Calendar, Clock, User, Route, Save } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useRouter } from "next/navigation";
import {
  vacationService,
  vacationTypeService,
  laneService,
  cashierService,
} from "@/services/apiService";
import { VacationType, Lane, Cashier } from "@/types";
import { toast } from "sonner";

function CreateVacationContent() {
  const router = useRouter();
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

  useEffect(() => {
    loadData();
  }, []);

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

      await vacationService.create({
        vacationTypeId: formData.vacationTypeId,
        laneId: "2300ffc2-bafa-49cb-9b7a-cae4a55f816b",
        caissierId: formData.cashierId,
        startDatetime: startTime,
        status: "scheduled",
        openingBalance: formData.openingBalance,
      });

      toast.success("Vacation créée avec succès");
      router.push("/admin/scheduled-vacations");
    } catch (error) {
      console.error("Error creating vacation:", error);
      toast.error("Erreur lors de la création de la vacation");
    } finally {
      setLoading(false);
    }
  };

  const getAvailableLanes = () => {
    // Filter out lanes that already have active vacations
    return lanes.filter((lane) => {
      // For now, allow all lanes - in a real app, you'd check for conflicts
      return lane.status === "open";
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-600 dark:from-amber-800 dark:via-yellow-800 dark:to-orange-800 shadow-xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Nouvelle Vacation
                </h1>
                <p className="text-sm text-amber-100">
                  Programmer une nouvelle vacation
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-amber-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-amber-100">Heure</p>
                <p className="font-mono font-semibold text-white">
                  {new Date().toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <Save className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8 pt-32">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Détails de la Vacation
              </CardTitle>
              <CardDescription>
                Renseignez les informations pour programmer une nouvelle
                vacation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 h-full">
                <div className="space-y-2 ">
                  <Label htmlFor="vacationType">Type de Vacation *</Label>
                  <Select
                    value={formData.vacationTypeId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, vacationTypeId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type de vacation" />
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
                    onValueChange={(value) =>
                      setFormData({ ...formData, laneId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une voie" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableLanes().map((lane) => (
                        <SelectItem key={lane.id} value={String(lane.id)}>
                          {lane.name} -{" "}
                          {lane.direction === "entry" ? "Entrée" : "Sortie"}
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
                          {cashier.fullName}  (
                          {cashier.pseudo})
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
                  <Label htmlFor="openingBalance">Solde d'Ouverture (FCFA)</Label>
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

                <div className="flex gap-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  >
                    {loading ? "Création..." : "Créer la Vacation"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CreateVacationPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <CreateVacationContent />
    </ProtectedRoute>
  );
}
