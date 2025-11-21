"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Calendar } from 'lucide-react';
import { Vacation } from '@/types';
import { vacationService } from '@/services/apiService';

export default function VacationsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <VacationsContent />
    </ProtectedRoute>
  );
}

function VacationsContent() {
  const router = useRouter();
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVacations();
  }, []);

  const loadVacations = async () => {
    try {
      setLoading(true);
      const data = await vacationService.getAll();
      setVacations(data);
    } catch (error) {
      console.error('Error loading vacations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-3xl font-bold">Gestion des Vacations</h1>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Vacation
          </Button>
        </div>

        <div className="grid gap-4">
          {vacations.map((vacation) => (
            <Card
              key={vacation.id}
              className="bg-white/90 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center space-x-3 text-gray-900 dark:text-white">
                      <span>{vacation.lane?.name}</span>
                      <Badge variant={vacation.status === 'active' ? 'default' : vacation.status === 'closed' ? 'secondary' : 'outline'}>
                        {vacation.status === 'active' ? 'Active' : vacation.status === 'closed' ? 'Fermée' : 'Annulée'}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-300">
                      {vacation.vacationType?.name} • {vacation.cashier?.user?.firstName} {vacation.cashier?.user?.lastName}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      {vacation.totalRevenue?.toFixed(2) || '0.00'} €
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {vacation.transactionCount || 0} passages
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Début</p>
                    <p className="font-medium">{new Date(vacation.startTime).toLocaleString('fr-FR')}</p>
                  </div>
                  {vacation.endTime && (
                    <div>
                      <p className="text-muted-foreground">Fin</p>
                      <p className="font-medium">{new Date(vacation.endTime).toLocaleString('fr-FR')}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground">Fonds de caisse</p>
                    <p className="font-medium">{vacation.openingBalance.toFixed(2)} €</p>
                  </div>
                  {vacation.closingBalance !== undefined && (
                    <div>
                      <p className="text-muted-foreground">Clôture</p>
                      <p className="font-medium">{vacation.closingBalance.toFixed(2)} €</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
