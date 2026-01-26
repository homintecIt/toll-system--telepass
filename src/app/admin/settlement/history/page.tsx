"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, History, Eye, CheckCircle, Clock, XCircle, Download, Settings } from 'lucide-react';
import { settlementService, vacationService, laneService, cashierService } from '@/services/apiService';
import { Settlement, Vacation, Lane, Cashier } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from '@/components/LanguageSelector';

export default function SettlementHistoryPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [filteredSettlements, setFilteredSettlements] = useState<Settlement[]>([]);
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const itemsPerPage = 6;

  // Filters
  const [dateFilter, setDateFilter] = useState('');
  const [laneFilter, setLaneFilter] = useState('all');
  const [cashierFilter, setCashierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter states
  const [filters, setFilters] = useState({
    status: "",
    laneId: "",
    sessionId: "",
    reconciledBy: "",
  });
     useEffect(() => {
    loadSettlements();
  }, []);
  useEffect(() => {
    loadData();
  }, []);


  useEffect(() => {
    applyFilters();
  }, [settlements, dateFilter, laneFilter, cashierFilter, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vacationsData, lanesData, cashiersData] = await Promise.all([
        vacationService.getAll(),
        laneService.getAll(),
        cashierService.getAll(),
      ]);

      setVacations(vacationsData);
      setLanes(lanesData);
      setCashiers(cashiersData);
    } catch (err) {
      setError(t('errorLoadingData'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

    const loadSettlements = async (page: number = currentPage) => {
      try {
        const data = await settlementService.getAll(
          page,
          itemsPerPage,
          filters.status || undefined,
          filters.sessionId || undefined,
          filters.reconciledBy || undefined
        );
        setSettlements(data.data);
        setTotalPages(data.totalPages);
        setCurrentPage(data.currentPage);
      } catch (error) {
        console.error("Error loading scheduled vacations:", error);
      } finally {
        setLoading(false);
      }
    };
  

  const applyFilters = () => {
    let filtered = [...settlements];

    // Date filter
    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filtered = filtered.filter(s => {
        const settlementDate = new Date(s.createdAt);
        return settlementDate.toDateString() === filterDate.toDateString();
      });
    }

    // Lane filter
    if (laneFilter !== 'all') {
      filtered = filtered.filter(s => s.vacation?.laneId === laneFilter);
    }

    // Cashier filter
    if (cashierFilter !== 'all') {
      filtered = filtered.filter(s => s.cashierId === cashierFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    setFilteredSettlements(filtered);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Validée
          </Badge>
        );
      case 'disputed':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            En révision
          </Badge>
        );
      default:
        return null;
    }
  };

  const getVarianceBadge = (difference: number) => {
    if (difference === 0) {
      return <Badge variant="outline" className="bg-green-50 text-green-700">Aucun écart</Badge>;
    } else if (difference > 0) {
      return <Badge variant="outline" className="bg-blue-50 text-blue-700">+{difference.toFixed(2)} FCFA (Surplus)</Badge>;
    } else {
      return <Badge variant="outline" className="bg-red-50 text-red-700">{difference.toFixed(2)} FCFA (Manque)</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
       <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">


       <AdminTopBar
              title="Historique des Redditions"
              subtitle="Consultez et recherchez les redditions passées"
              icon={History}
              showBackButton
            />
      {/* Filters */}

      <div className="p-8 pt-28 mb-2">
        <div className="max-w-7xl mx-auto">


      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 mb-2'>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Historique des Redditions
          </CardTitle>
          <CardDescription>
            Consultez et recherchez les redditions passées
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Voie</Label>
              <Select value={laneFilter} onValueChange={setLaneFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les voies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les voies</SelectItem>
                  {lanes.map(lane => (
                    <SelectItem key={lane.id} value={lane.id}>
                      {lane.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Caissier</Label>
              <Select value={cashierFilter} onValueChange={setCashierFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les caissiers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les caissiers</SelectItem>
                  {cashiers.map(cashier => (
                    <SelectItem key={cashier.id} value={cashier.id}>
                      {cashier.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="approved">Validée</SelectItem>
                  <SelectItem value="disputed">En révision</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-2">
      {/* Results */}
    
 <Card className='hover:shadow-lg bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle>
            Résultats ({filteredSettlements.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredSettlements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune reddition trouvée avec ces filtres</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSettlements.map((settlement) => (
                <div
                  key={settlement.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">
                        {format(new Date(settlement.createdAt), 'dd MMMM yyyy - HH:mm', { locale: fr })}
                      </h3>
                      {getStatusBadge(settlement.status)}
                      {getVarianceBadge(settlement.difference)}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Caissier:</span>{' '}
                        {settlement.cashier?.fullName} 
                      </div>
                      <div>
                        <span className="font-medium">Voie:</span>{' '}
                        {settlement.vacation?.lane?.name}
                      </div>
                      <div>
                        <span className="font-medium">Système:</span>{' '}
                        <span className="font-bold text-foreground">
                          {settlement.systemRevenue.toFixed(2)} FCFA
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Déclaré:</span>{' '}
                        <span className="font-bold text-foreground">
                          {settlement.declaredRevenue.toFixed(2)} FCFA  
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Écart:</span>{' '}
                        <span className={`font-bold ${
                          settlement.difference === 0 ? 'text-green-600' :
                          settlement.difference > 0 ? 'text-blue-600' : 'text-red-600'
                        }`}>
                          {settlement.difference > 0 ? '+' : ''}{settlement.difference.toFixed(2)} F
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/admin/settlement/detail/${settlement.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Voir
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/admin/settlement/pdf/${settlement.id}`)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </div>
    </div>

    </div>

  );
}
