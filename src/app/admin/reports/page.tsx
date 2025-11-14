"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Download, FileText, Printer } from 'lucide-react';
import { Cashier, Lane, VehicleCategory } from '@/types';
import { cashierService, laneService, categoryService, reportService } from '@/services/apiService';
import { toast } from 'sonner';

export default function ReportsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <ReportsContent />
    </ProtectedRoute>
  );
}

function ReportsContent() {
  const router = useRouter();
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    cashierId: '',
    laneId: 'all',
    categoryId: 'all',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cashiersData, lanesData, categoriesData] = await Promise.all([
        cashierService.getAll(),
        laneService.getAll(),
        categoryService.getAll(),
      ]);
      setCashiers(cashiersData);
      setLanes(lanesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      if (!filters.cashierId) {
        toast.error('Veuillez sélectionner un caissier');
        return;
      }

      const report = await reportService.getCashierReport(filters.cashierId, {
        startDate: new Date(filters.startDate),
        endDate: new Date(filters.endDate),
        laneId: filters.laneId !== 'all' ? filters.laneId : undefined,
        vehicleCategoryId: filters.categoryId !== 'all' ? filters.categoryId : undefined,
      });

      toast.success('Rapport généré avec succès');
      console.log('Report:', report);
      // In real app, would download PDF or show report
    } catch (error) {
      toast.error('Erreur lors de la génération du rapport');
      console.error('Error generating report:', error);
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
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold">Rapports et Statistiques</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Rapport Caissier</CardTitle>
            <CardDescription>Générer un rapport détaillé par caissier et période</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Date de fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cashier">Caissier</Label>
              <Select value={filters.cashierId} onValueChange={(value) => setFilters({ ...filters, cashierId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un caissier" />
                </SelectTrigger>
                <SelectContent>
                  {cashiers.map((cashier) => (
                    <SelectItem key={cashier.id} value={cashier.id}>
                      {cashier.user?.firstName} {cashier.user?.lastName} ({cashier.employeeNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lane">Voie (optionnel)</Label>
              <Select value={filters.laneId} onValueChange={(value) => setFilters({ ...filters, laneId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les voies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les voies</SelectItem>
                  {lanes.map((lane) => (
                    <SelectItem key={lane.id} value={lane.id}>
                      {lane.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Catégorie (optionnel)</Label>
              <Select value={filters.categoryId} onValueChange={(value) => setFilters({ ...filters, categoryId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les catégories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={generateReport} className="flex-1">
                <FileText className="h-4 w-4 mr-2" />
                Générer Rapport
              </Button>
              <Button variant="outline" onClick={generateReport}>
                <Download className="h-4 w-4 mr-2" />
                Télécharger PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Coupon Vacation</CardTitle>
              <CardDescription>Imprimer le coupon de vacation</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                <Printer className="h-4 w-4 mr-2" />
                Générer Coupon
              </Button>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Reddition Percepteur</CardTitle>
              <CardDescription>Rapport de clôture et réconciliation</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Générer Reddition
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}