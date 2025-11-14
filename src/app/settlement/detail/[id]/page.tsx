"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, ArrowLeft, CheckCircle, Clock, XCircle, Printer, Download } from 'lucide-react';
import { settlementService } from '@/services/apiService';
import { SettlementDetail } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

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
    settlement.cashCount.bills.b10000 * 100 +
    settlement.cashCount.bills.b5000 * 50 +
    settlement.cashCount.bills.b2000 * 20 +
    settlement.cashCount.bills.b1000 * 10 +
    settlement.cashCount.bills.b500 * 5 +
    settlement.cashCount.bills.b200 * 2 +
    settlement.cashCount.bills.b100 * 1;

  const coinsTotal =
    settlement.cashCount.coins.c100 * 1 +
    settlement.cashCount.coins.c50 * 0.50 +
    settlement.cashCount.coins.c25 * 0.25 +
    settlement.cashCount.coins.c10 * 0.10 +
    settlement.cashCount.coins.c5 * 0.05 +
    settlement.cashCount.coins.c1 * 0.01;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push('/settlement/history')}>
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Reddition #{settlement.id}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Créée le {format(new Date(settlement.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </p>
            </div>
            {getStatusBadge(settlement.status)}
          </div>
        </CardHeader>
      </Card>

      {/* Vacation Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informations Vacation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Caissier</p>
              <p className="font-semibold">
                {settlement.cashier?.user?.firstName} {settlement.cashier?.user?.lastName}
              </p>
              <p className="text-xs text-muted-foreground">
                {settlement.cashier?.employeeNumber}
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
                {settlement.vacation && format(new Date(settlement.vacation.startTime), 'HH:mm', { locale: fr })}
                {settlement.vacation?.endTime && ` - ${format(new Date(settlement.vacation.endTime), 'HH:mm', { locale: fr })}`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cash Count Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bills */}
        <Card>
          <CardHeader>
            <CardTitle>Détail Billets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: '100 €', count: settlement.cashCount.bills.b10000, value: 100 },
                { label: '50 €', count: settlement.cashCount.bills.b5000, value: 50 },
                { label: '20 €', count: settlement.cashCount.bills.b2000, value: 20 },
                { label: '10 €', count: settlement.cashCount.bills.b1000, value: 10 },
                { label: '5 €', count: settlement.cashCount.bills.b500, value: 5 },
                { label: '2 €', count: settlement.cashCount.bills.b200, value: 2 },
                { label: '1 €', count: settlement.cashCount.bills.b100, value: 1 },
              ].map(({ label, count, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label} × {count}</span>
                  <span className="font-medium">{(count * value).toFixed(2)} €</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Billets:</span>
                  <span>{billsTotal.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Coins */}
        <Card>
          <CardHeader>
            <CardTitle>Détail Pièces</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: '1.00 €', count: settlement.cashCount.coins.c100, value: 1 },
                { label: '0.50 €', count: settlement.cashCount.coins.c50, value: 0.50 },
                { label: '0.25 €', count: settlement.cashCount.coins.c25, value: 0.25 },
                { label: '0.10 €', count: settlement.cashCount.coins.c10, value: 0.10 },
                { label: '0.05 €', count: settlement.cashCount.coins.c5, value: 0.05 },
                { label: '0.01 €', count: settlement.cashCount.coins.c1, value: 0.01 },
              ].map(({ label, count, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label} × {count}</span>
                  <span className="font-medium">{(count * value).toFixed(2)} €</span>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Pièces:</span>
                  <span>{coinsTotal.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Payments */}
      {(settlement.cashCount.checks > 0 || settlement.cashCount.cards > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Autres Moyens de Paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {settlement.cashCount.checks > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Chèques</span>
                  <span className="font-medium">{settlement.cashCount.checks.toFixed(2)} €</span>
                </div>
              )}
              {settlement.cashCount.cards > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cartes</span>
                  <span className="font-medium">{settlement.cashCount.cards.toFixed(2)} €</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions Summary */}
      <Card>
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
                      <span className="font-medium">{item.category.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">({item.count} passages)</span>
                    </div>
                    <span className="font-bold">{item.amount.toFixed(2)} €</span>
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
                    <div key={item.method} className="flex justify-between items-center">
                      <div>
                        <span className="font-medium capitalize">{item.method}</span>
                        <span className="text-sm text-muted-foreground ml-2">({item.count})</span>
                      </div>
                      <span className="font-bold">{item.amount.toFixed(2)} €</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Récapitulatif Financier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-lg">
              <span className="font-medium">Total Système:</span>
              <span className="font-bold">{settlement.systemRevenue.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-medium">Total Déclaré:</span>
              <span className="font-bold">{settlement.declaredRevenue.toFixed(2)} €</span>
            </div>
            <div className="border-t pt-3">
              <div className={`flex justify-between text-xl font-bold ${
                settlement.difference === 0 ? 'text-green-600' : 
                settlement.difference > 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                <span>Écart:</span>
                <span>
                  {settlement.difference > 0 ? '+' : ''}{settlement.difference.toFixed(2)} €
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {settlement.cashierDeclaration.observations && (
            <Card>
              <CardHeader>
                <CardTitle>Observations du Caissier</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{settlement.cashierDeclaration.observations}</p>
              </CardContent>
            </Card>
          )}

          {settlement.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Remarques du Percepteur</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{settlement.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Approval Info */}
      {settlement.status === 'approved' && settlement.approvedBy && settlement.approvedAt && (
        <Card>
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
  );
}
