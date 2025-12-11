"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, ArrowLeft, CheckCircle, Clock, XCircle, Printer, Download, History } from 'lucide-react';
import { settlementService } from '@/services/apiService';
import { SettlementDetail } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AdminTopBar } from '@/components/admin/AdminTopBar';

export default function SettlementDetailPage() {
  const router = useRouter();
  const params = useParams();
  const settlementId = params.id as string;

  const [settlement, setSettlement] = useState<SettlementDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSettlement();
  }, [settlementId]);

  const loadSettlement = async () => {
    try {
      setLoading(true);
      const data = await settlementService.getById(settlementId);
      if (!data) {
        setError('Reddition non trouvée');
        return;
      }
      setSettlement(data);
    } catch (err) {
      setError('Erreur lors du chargement de la reddition');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !settlement) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.push('/settlement/history')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || 'Reddition non trouvée'}</AlertDescription>
        </Alert>
      </div>
    );
  }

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

  const billsTotal =
    settlement.cashCount.bills.b10000 * 10000 +
    settlement.cashCount.bills.b5000 * 5000 +
    settlement.cashCount.bills.b2000 * 2000 +
    settlement.cashCount.bills.b1000 * 1000 +
    settlement.cashCount.bills.b500 * 500;

  const coinsTotal =
    settlement.cashCount.coins.c200 * 200 +
    settlement.cashCount.coins.c100 * 100 +
    settlement.cashCount.coins.c50 * 50 +
    settlement.cashCount.coins.c25 * 25 +
    settlement.cashCount.coins.c10 * 10 +
    settlement.cashCount.coins.c5 * 5;

  return (
       <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
  
  
         <AdminTopBar
                title="Historique des Redditions"
                subtitle="Consultez et recherchez les redditions passées"
                icon={History}
                showBackButton
                />

                      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">


      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push('/admin/settlement/history')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/settlement/pdf/${settlementId}`)}
          >
            <Printer className="h-4 w-4 mr-2" />
            Imprimer
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/settlement/pdf/${settlementId}`)}
          >
            <Download className="h-4 w-4 mr-2" />
            Télécharger PDF
          </Button>
        </div>
      </div>

      {/* Settlement Header */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 mb-2'>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Reddition #{settlement.surrenderNumber}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Créée le {format(new Date(settlement.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </p>
            </div>
            {getStatusBadge(settlement.status)}
          </div>
        </CardHeader>
      </Card>

      {/* Vacation Info */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 mb-2'>
        <CardHeader>
          <CardTitle>Informations Vacation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Caissier</p>
              <p className="font-semibold">
                 {settlement.cashier?.fullName}
              </p>
              <p className="text-xs text-muted-foreground">
                {settlement.cashier?.pseudo}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Voie</p>
              <p className="font-semibold">{settlement.vacation?.lane?.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Type de vacation</p>
              <p className="font-semibold">{settlement.vacation?.vacationType?.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Période</p>
              <p className="font-semibold">
                {settlement.vacation && format(new Date(settlement.vacation.startDatetime), 'dd MMMM yyyy  HH:mm', { locale: fr })}
                {settlement.vacation?.endDatetime && ` - ${format(new Date(settlement.vacation.endDatetime), 'dd MMMM yyyy HH:mm', { locale: fr })}`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cash Count Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-2">
        {/* Bills */}
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Détail Billets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: '10000 F', count: settlement.cashCount.bills.b10000, value: 10000 },
                { label: '5000 F', count: settlement.cashCount.bills.b5000, value: 5000 },
                { label: '2000 F', count: settlement.cashCount.bills.b2000, value: 2000 },
                { label: '1000 F', count: settlement.cashCount.bills.b1000, value: 1000 },
                { label: '500 F', count: settlement.cashCount.bills.b500, value: 500 },
              ].map(({ label, count, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label} × {count}</span>
                  <span className="font-medium">{(count * value).toFixed(2)} FCFA</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Billets:</span>
                  <span>{billsTotal.toFixed(2)} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Coins */}
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 '>
          <CardHeader>
            <CardTitle>Détail Pièces</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: '200 F', count: settlement.cashCount.coins.c200, value: 200 },
                { label: '100 F', count: settlement.cashCount.coins.c100, value: 100 },
                { label: '50 F', count: settlement.cashCount.coins.c50, value: 50 },
                { label: '25 F', count: settlement.cashCount.coins.c25, value: 25 },
                { label: '10 F', count: settlement.cashCount.coins.c10, value: 10 },
                { label: '5 F', count: settlement.cashCount.coins.c5, value: 5 },
              ].map(({ label, count, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label} × {count}</span>
                  <span className="font-medium">{(count * value).toFixed(2)} FCFA</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Pièces:</span>
                  <span>{coinsTotal.toFixed(2)} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Payments */}
      {(settlement.cashCount.checks > 0 || settlement.cashCount.cards > 0) && (
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
          <CardHeader>
            <CardTitle>Autres Moyens de Paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {settlement.cashCount.checks > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Chèques</span>
                  <span className="font-medium">{settlement.cashCount.checks.toFixed(2)} FCFA</span>
                </div>
              )}
              {settlement.cashCount.cards > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cartes</span>
                  <span className="font-medium">{settlement.cashCount.cards.toFixed(2)} FCFA</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions Summary */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 mb-2'>
        <CardHeader>
          <CardTitle>Répartition des Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* By Category */}
            <div>
              <h4 className="font-medium mb-3">Par catégorie de véhicule</h4>
              <div className="space-y-2">
                {settlement.transactionsByCategory.map(item => (
                  <div key={item.category.id} className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{item.category.label}</span>
                      <span className="text-sm text-muted-foreground ml-2">({item.count} passages)</span>
                    </div>
                    <span className="font-bold">{item.amount.toFixed(2)} FCFA</span>
                  </div>
                ))}
              </div>
            </div>

            {/* By Payment Method */}
            {settlement.transactionsByPaymentMethod.length > 0 && (
              <div className="pt-4 border-t">
                <h4 className="font-medium mb-3">Par mode de paiement</h4>
                <div className="space-y-2">
                  {settlement.transactionsByPaymentMethod.map(item => (
                    <div key={item.paymentMethod} className="flex justify-between items-center">
                      <div>
                        <span className="font-medium capitalize">{item.paymentMethod}</span>
                        <span className="text-sm text-muted-foreground ml-2">({item.count})</span>
                      </div>
                      <span className="font-bold">{item.amount.toFixed(2)} FCFA</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 mb-2'>
        <CardHeader>
          <CardTitle>Récapitulatif Financier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-lg">
              <span className="font-medium">Total Système:</span>
              <span className="font-bold">{settlement.systemRevenue.toFixed(2)} FCFA</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-medium">Total Déclaré:</span>
              <span className="font-bold">{settlement.declaredRevenue.toFixed(2)} FCFA</span>
            </div>
            <div className="border-t pt-3">
              <div className={`flex justify-between text-xl font-bold ${
                settlement.difference === 0 ? 'text-green-600' : 
                settlement.difference > 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                <span>Écart:</span>
                <span>
                  {settlement.difference > 0 ? '+' : ''}{settlement.difference.toFixed(2)} FCFA
                  {settlement.difference === 0 && ' (Aucun écart)'}
                  {settlement.difference > 0 && ' (Surplus)'}
                  {settlement.difference < 0 && ' (Manque)'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observations */}
      {(settlement.cashierDeclaration.observations || settlement.notes) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-2">
          {settlement.cashierDeclaration.observations && (
            <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
              <CardHeader>
                <CardTitle>Observations du Caissier</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{settlement.cashierDeclaration.observations}</p>
              </CardContent>
            </Card>
          )}

          {settlement.notes && (
            <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
              <CardHeader>
                <CardTitle>Remarques du controleur</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{settlement.noteController}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Approval Info */}
      {settlement.status === 'approved' && settlement.approvedBy && settlement.approvedAt && (
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
          <CardHeader>
            <CardTitle>Validation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium">Reddition validée</p>
                <p className="text-sm text-muted-foreground">
                  Le {format(new Date(settlement.approvedAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
        </div>

        </div>
        
  );
}
