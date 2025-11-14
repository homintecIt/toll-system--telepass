"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { Cashier } from '@/types';
import { cashierService } from '@/services/apiService';

export default function CashiersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <CashiersContent />
    </ProtectedRoute>
  );
}

function CashiersContent() {
  const router = useRouter();
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCashiers();
  }, []);

  const loadCashiers = async () => {
    try {
      setLoading(true);
      const data = await cashierService.getAll();
      setCashiers(data);
    } catch (error) {
      console.error('Error loading cashiers:', error);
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-3xl font-bold">Gestion des Caissiers</h1>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un Caissier
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cashiers.map((cashier) => (
            <Card key={cashier.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {cashier.user?.firstName} {cashier.user?.lastName}
                  </CardTitle>
                  <Badge variant={cashier.active ? 'default' : 'secondary'}>
                    {cashier.active ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>
                <CardDescription>{cashier.employeeNumber}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <span className="text-muted-foreground">Email: </span>
                  <span className="font-medium">{cashier.user?.email}</span>
                </div>
                {cashier.phone && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Téléphone: </span>
                    <span className="font-medium">{cashier.phone}</span>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-1" />
                    Modifier
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
