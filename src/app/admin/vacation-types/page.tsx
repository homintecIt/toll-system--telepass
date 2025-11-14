"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Edit, Trash2, Clock } from 'lucide-react';
import { VacationType } from '@/types';
import { vacationTypeService } from '@/services/apiService';

export default function VacationTypesPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <VacationTypesContent />
    </ProtectedRoute>
  );
}

function VacationTypesContent() {
  const router = useRouter();
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVacationTypes();
  }, []);

  const loadVacationTypes = async () => {
    try {
      setLoading(true);
      const data = await vacationTypeService.getAll();
      setVacationTypes(data);
    } catch (error) {
      console.error('Error loading vacation types:', error);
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
            <h1 className="text-3xl font-bold">Types de Vacations</h1>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un Type
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vacationTypes.map((vacationType) => (
            <Card key={vacationType.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{vacationType.name}</CardTitle>
                  <Badge variant={vacationType.active ? 'default' : 'secondary'}>
                    {vacationType.active ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>
                <CardDescription>{vacationType.code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {vacationType.description && (
                  <p className="text-sm text-muted-foreground">{vacationType.description}</p>
                )}
                <div className="flex items-center space-x-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {vacationType.startTime} - {vacationType.endTime}
                  </span>
                </div>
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
