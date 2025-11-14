"use client";

import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Users, Route, Car, FileText, Calendar } from 'lucide-react';

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <SettingsContent />
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const router = useRouter();

  const menuItems = [
    {
      title: 'Gestion des Voies',
      description: 'Créer, modifier et gérer les voies de péage',
      icon: Route,
      path: '/admin/lanes',
    },
    {
      title: 'Catégories de Véhicules',
      description: 'Configurer les catégories et tarifs',
      icon: Car,
      path: '/admin/categories',
    },
    {
      title: 'Gestion des Caissiers',
      description: 'Gérer les caissiers et leurs accès',
      icon: Users,
      path: '/admin/cashiers',
    },
    {
      title: 'Utilisateurs',
      description: 'Gérer les utilisateurs et permissions',
      icon: Users,
      path: '/admin/users',
    },
    {
      title: 'Types de Vacations',
      description: 'Configurer les types de vacations',
      icon: Calendar,
      path: '/admin/vacation-types',
    },
    {
      title: 'Rapports',
      description: 'Accéder aux rapports et statistiques',
      icon: FileText,
      path: '/admin/reports',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold">Paramètres et Configuration</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.path}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => router.push(item.path)}
              >
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{item.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}