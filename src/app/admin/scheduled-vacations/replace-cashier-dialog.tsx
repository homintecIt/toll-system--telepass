"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Cashier, Vacation } from "@/types";
import { UserCog } from "lucide-react";

interface ReplaceCashierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vacation: Vacation | null;
  cashiers: Cashier[];
  onConfirm: (newCashierId: string) => void;
}

export function ReplaceCashierDialog({
  open,
  onOpenChange,
  vacation,
  cashiers,
  onConfirm,
}: ReplaceCashierDialogProps) {
  const [selectedCashierId, setSelectedCashierId] = useState<string>("");

  const handleConfirm = () => {
    if (selectedCashierId) {
      onConfirm(selectedCashierId);
      setSelectedCashierId("");
    }
  };

  const availableCashiers = cashiers.filter(
    (c) => c.active && c.id !== vacation?.caissier?.id
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Remplacer le caissier
          </DialogTitle>
          <DialogDescription>
            Sélectionnez un nouveau caissier pour remplacer{" "}
            <strong>{vacation?.caissier?.fullName}</strong> sur cette vacation
            active.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="cashier">Nouveau caissier</Label>
            <Select
              value={selectedCashierId}
              onValueChange={setSelectedCashierId}
            >
              <SelectTrigger id="cashier">
                <SelectValue placeholder="Sélectionner un caissier" />
              </SelectTrigger>
              <SelectContent>
                {availableCashiers.map((cashier) => (
                  <SelectItem key={cashier.id} value={cashier.id}>
                    {cashier.fullName} ({cashier.pseudo})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {vacation && (
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Voie:</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {vacation.lane?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Type de vacation:
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {vacation.vacationType?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Horaire:
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {vacation.vacationType?.startTime} -{" "}
                  {vacation.vacationType?.endTime}
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setSelectedCashierId("");
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedCashierId}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
          >
            Confirmer le remplacement
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
