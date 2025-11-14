"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  LogOut, 
  Car, 
  Truck, 
  AlertCircle, 
  CheckCircle, 
  DollarSign,
  Clock,
  Printer,
  BarChart3,
  Settings
} from 'lucide-react';
import { Vacation, VehicleCategory } from '@/types';
import { vacationService, categoryService, transactionService } from '@/services/apiService';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function BoothPage() {
  return (
    <ProtectedRoute allowedRoles={['cashier']}>
      <BoothContent />
    </ProtectedRoute>
  );
}

function BoothContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [vacation, setVacation] = useState<Vacation | null>(null);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [revenue, setRevenue] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadData();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Find cashier ID from user
      const cashierId = user?.id === '3' ? 'c1' : user?.id === '4' ? 'c2' : 'c3';
      
      // Load active vacation
      const activeVacation = await vacationService.getActiveByCashier(cashierId);
      
      if (!activeVacation) {
        // No active vacation - redirect to vacation start
        router.push('/lane/no-vacation');
        return;
      }
      
      setVacation(activeVacation);
      setRevenue(activeVacation.totalRevenue || 0);
      setTransactionCount(activeVacation.transactionCount || 0);
      
      // Load categories
      const cats = await categoryService.getAll();
      setCategories(cats.filter(c => c.active));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransaction = async (categoryId: string) => {
    if (!vacation) return;
    
    try {
      const category = categories.find(c => c.id === categoryId);
      if (!category) return;

      // Create transaction
      await transactionService.create({
        laneId: vacation.laneId,
        cashierId: vacation.cashierId,
        vacationId: vacation.id,
        vehicleCategoryId: category.id,
        amount: category.basePrice,
        paymentMethod: 'cash',
        mode,
        status: 'completed',
        timestamp: new Date(),
      });

      // Update local state
      setRevenue(prev => prev + category.basePrice);
      setTransactionCount(prev => prev + 1);
      setSelectedCategory(null);

      // Show success feedback
      // In real app, would show ticket print dialog
    } catch (error) {
      console.error('Error processing transaction:', error);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/lane/login');
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold">Poste {vacation?.lane?.name}</h1>
            <Badge variant={vacation?.status === 'active' ? 'default' : 'secondary'}>
              {vacation?.status === 'active' ? 'Actif' : 'Fermé'}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Caissier</p>
              <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Heure</p>
              <p className="font-mono font-semibold">{currentTime.toLocaleTimeString('fr-FR')}</p>
            </div>
            <ThemeToggle />
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="bg-blue-600 dark:bg-blue-700 text-white px-6 py-3">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm opacity-90">Recette Vacation</p>
            <p className="text-3xl font-bold">{revenue.toFixed(2)} €</p>
          </div>
          <div>
            <p className="text-sm opacity-90">Passages</p>
            <p className="text-3xl font-bold">{transactionCount}</p>
          </div>
          <div>
            <p className="text-sm opacity-90">Moyenne</p>
            <p className="text-3xl font-bold">
              {transactionCount > 0 ? (revenue / transactionCount).toFixed(2) : '0.00'} €
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Mode Selection */}
        <div className="mb-6 flex gap-4">
          <Button
            size="lg"
            variant={mode === 'automatic' ? 'default' : 'outline'}
            onClick={() => setMode('automatic')}
            className="flex-1"
          >
            <CheckCircle className="h-5 w-5 mr-2" />
            Mode Automatique
          </Button>
          <Button
            size="lg"
            variant={mode === 'manual' ? 'default' : 'outline'}
            onClick={() => setMode('manual')}
            className="flex-1"
          >
            <Settings className="h-5 w-5 mr-2" />
            Mode Manuel
          </Button>
        </div>

        {mode === 'automatic' && (
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Mode automatique : La détection du véhicule se fait automatiquement. Validez le montant affiché.
            </AlertDescription>
          </Alert>
        )}

        {/* Vehicle Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category) => (
            <Card 
              key={category.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedCategory === category.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                    category.code === 'CAT1' ? 'bg-green-100 dark:bg-green-900' :
                    category.code === 'CAT2' ? 'bg-blue-100 dark:bg-blue-900' :
                    category.code === 'CAT3' ? 'bg-yellow-100 dark:bg-yellow-900' :
                    category.code === 'CAT4' ? 'bg-orange-100 dark:bg-orange-900' :
                    'bg-red-100 dark:bg-red-900'
                  }`}>
                    {category.axleCount && category.axleCount <= 2 ? (
                      <Car className="h-6 w-6" />
                    ) : (
                      <Truck className="h-6 w-6" />
                    )}
                  </div>
                  <Badge>{category.code}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
                <p className="text-2xl font-bold text-primary">{category.basePrice.toFixed(2)} €</p>
                {category.axleCount && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {category.axleCount} essieux
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        {selectedCategory && (
          <div className="mt-6 flex gap-4">
            <Button 
              size="lg" 
              className="flex-1" 
              onClick={() => handleTransaction(selectedCategory)}
            >
              <CheckCircle className="h-5 w-5 mr-2" />
              Valider Transaction
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => setSelectedCategory(null)}
            >
              Annuler
            </Button>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <Button variant="outline" size="lg" onClick={() => router.push('/lane/history')}>
            <Clock className="h-5 w-5 mr-2" />
            Historique
          </Button>
          <Button variant="outline" size="lg">
            <Printer className="h-5 w-5 mr-2" />
            Réimprimer Ticket
          </Button>
          <Button variant="outline" size="lg" onClick={() => router.push('/lane/stats')}>
            <BarChart3 className="h-5 w-5 mr-2" />
            Statistiques
          </Button>
        </div>
      </div>
    </div>
  );
}
