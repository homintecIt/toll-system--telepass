"use client";

import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, LogOut } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function NoVacationPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/lane/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Aucune Vacation Active</CardTitle>
          <CardDescription>
            Bonjour {user?.firstName} {user?.lastName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Vacation requise</AlertTitle>
            <AlertDescription>
              Vous devez avoir une vacation active pour accéder au poste de péage.
              Veuillez contacter votre superviseur pour ouvrir une vacation.
            </AlertDescription>
          </Alert>

          <div className="pt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Une vacation doit être créée et assignée avant de pouvoir traiter des transactions.
            </p>
          </div>

          <Button variant="outline" className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Se déconnecter
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
