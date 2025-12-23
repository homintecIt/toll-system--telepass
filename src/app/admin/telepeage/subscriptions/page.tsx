"use client";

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
import { CreditCard, Plus } from "lucide-react";

export default function TelepeageSubscriptionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <TelepeageSubscriptionsContent />
    </ProtectedRoute>
  );
}

function TelepeageSubscriptionsContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Télépéage / Abonnements"
        subtitle="Création, renouvellement et suspension"
        icon={CreditCard}
        showBackButton
        rightSlot={
          <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg">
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
              Cette page est prête à être branchée sur l’API (liste + CRUD).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="py-10 text-center text-muted-foreground">
              Aucun abonnement à afficher (API non branchée).
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
