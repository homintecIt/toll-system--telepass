"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, ArrowLeft, Printer } from 'lucide-react';
import { settlementService } from '@/services/apiService';
import { SettlementDetail } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function SettlementPDFPage() {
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

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !settlement) {
    return (
      <div className="min-h-screen p-8">
        <Button variant="ghost" onClick={() => router.push('/settlement/history')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || 'Reddition non trouvée'}</AlertDescription>
        </Alert>
      </div>
    );
  }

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
    <>
      {/* Print Controls - Hidden when printing */}
      <div className="print:hidden fixed top-4 right-4 z-50 flex gap-2">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <Button onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Imprimer
        </Button>
      </div>

      {/* PDF Content - A4 Format */}
      <div className="min-h-screen bg-white text-black p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="border-b-4 border-black pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2">FICHE DE REDDITION</h1>
                <p className="text-lg">Système de Péage Automatique</p>
              </div>
              <div className="text-right">
                <div className="text-sm mb-2">N° Reddition</div>
                <div className="text-2xl font-bold">{settlement.id.toUpperCase()}</div>
              </div>
            </div>
          </div>

          {/* Date & Status */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-sm text-gray-600 mb-1">Date de création</div>
              <div className="font-semibold">
                {format(new Date(settlement.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Statut</div>
              <div className="font-semibold uppercase">
                {settlement.status === 'approved' && '✓ VALIDÉE'}
                {settlement.status === 'pending' && '⏳ EN ATTENTE'}
                {settlement.status === 'disputed' && '⚠ EN RÉVISION'}
              </div>
            </div>
          </div>

          {/* Vacation Information */}
          <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">INFORMATIONS VACATION</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Caissier</div>
                <div className="font-semibold">
                  {settlement.cashier?.user?.firstName} {settlement.cashier?.user?.lastName}
                </div>
                <div className="text-sm text-gray-600">
                  {settlement.cashier?.employeeNumber}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Voie</div>
                <div className="font-semibold">{settlement.vacation?.lane?.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Type de vacation</div>
                <div className="font-semibold">{settlement.vacation?.vacationType?.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Période</div>
                <div className="font-semibold">
                  {settlement.vacation && format(new Date(settlement.vacation.startTime), 'HH:mm', { locale: fr })}
                  {settlement.vacation?.endTime && ` - ${format(new Date(settlement.vacation.endTime), 'HH:mm', { locale: fr })}`}
                </div>
              </div>
            </div>
          </div>

          {/* Cash Count */}
          <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">DÉTAIL BILLETTERIE</h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Bills */}
              <div>
                <h3 className="font-bold mb-3">Billets</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-1">Dénomination</th>
                      <th className="text-center py-1">Quantité</th>
                      <th className="text-right py-1">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: '100 €', count: settlement.cashCount.bills.b10000, value: 100 },
                      { label: '50 €', count: settlement.cashCount.bills.b5000, value: 50 },
                      { label: '20 €', count: settlement.cashCount.bills.b2000, value: 20 },
                      { label: '10 €', count: settlement.cashCount.bills.b1000, value: 10 },
                      { label: '5 €', count: settlement.cashCount.bills.b500, value: 5 },
                      { label: '2 €', count: settlement.cashCount.bills.b200, value: 2 },
                      { label: '1 €', count: settlement.cashCount.bills.b100, value: 1 },
                    ].map(({ label, count, value }) => (
                      <tr key={label} className="border-b">
                        <td className="py-1">{label}</td>
                        <td className="text-center py-1">{count}</td>
                        <td className="text-right py-1">{(count * value).toFixed(2)} €</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td colSpan={2} className="py-2">Total Billets</td>
                      <td className="text-right py-2">{billsTotal.toFixed(2)} €</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Coins */}
              <div>
                <h3 className="font-bold mb-3">Pièces</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-1">Dénomination</th>
                      <th className="text-center py-1">Quantité</th>
                      <th className="text-right py-1">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: '1.00 €', count: settlement.cashCount.coins.c100, value: 1 },
                      { label: '0.50 €', count: settlement.cashCount.coins.c50, value: 0.50 },
                      { label: '0.25 €', count: settlement.cashCount.coins.c25, value: 0.25 },
                      { label: '0.10 €', count: settlement.cashCount.coins.c10, value: 0.10 },
                      { label: '0.05 €', count: settlement.cashCount.coins.c5, value: 0.05 },
                      { label: '0.01 €', count: settlement.cashCount.coins.c1, value: 0.01 },
                    ].map(({ label, count, value }) => (
                      <tr key={label} className="border-b">
                        <td className="py-1">{label}</td>
                        <td className="text-center py-1">{count}</td>
                        <td className="text-right py-1">{(count * value).toFixed(2)} €</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td colSpan={2} className="py-2">Total Pièces</td>
                      <td className="text-right py-2">{coinsTotal.toFixed(2)} €</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Other Payments */}
            {(settlement.cashCount.checks > 0 || settlement.cashCount.cards > 0) && (
              <div className="mt-4 pt-4 border-t">
                <h3 className="font-bold mb-2">Autres Moyens de Paiement</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {settlement.cashCount.checks > 0 && (
                    <div className="flex justify-between">
                      <span>Chèques:</span>
                      <span className="font-semibold">{settlement.cashCount.checks.toFixed(2)} €</span>
                    </div>
                  )}
                  {settlement.cashCount.cards > 0 && (
                    <div className="flex justify-between">
                      <span>Cartes:</span>
                      <span className="font-semibold">{settlement.cashCount.cards.toFixed(2)} €</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Transactions Summary */}
          <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">RÉPARTITION DES TRANSACTIONS</h2>
            
            <h3 className="font-bold mb-2">Par Catégorie de Véhicule</h3>
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Catégorie</th>
                  <th className="text-center py-2">Nombre</th>
                  <th className="text-right py-2">Montant</th>
                </tr>
              </thead>
              <tbody>
                {settlement.transactionsByCategory.map(item => (
                  <tr key={item.category.id} className="border-b">
                    <td className="py-2">{item.category.name}</td>
                    <td className="text-center py-2">{item.count}</td>
                    <td className="text-right py-2">{item.amount.toFixed(2)} €</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {settlement.transactionsByPaymentMethod.length > 0 && (
              <>
                <h3 className="font-bold mb-2 mt-4">Par Mode de Paiement</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Mode</th>
                      <th className="text-center py-2">Nombre</th>
                      <th className="text-right py-2">Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlement.transactionsByPaymentMethod.map(item => (
                      <tr key={item.method} className="border-b">
                        <td className="py-2 capitalize">{item.method}</td>
                        <td className="text-center py-2">{item.count}</td>
                        <td className="text-right py-2">{item.amount.toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>

          {/* Financial Summary */}
          <div className="border-4 border-black rounded-lg p-6 mb-6 bg-gray-50">
            <h2 className="text-xl font-bold mb-4">RÉCAPITULATIF FINANCIER</h2>
            
            <div className="space-y-2 text-lg">
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold">Total Système:</span>
                <span className="font-bold">{settlement.systemRevenue.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold">Total Déclaré:</span>
                <span className="font-bold">{settlement.declaredRevenue.toFixed(2)} €</span>
              </div>
              <div className={`flex justify-between py-3 text-2xl font-bold border-t-4 border-black mt-3 ${
                settlement.difference === 0 ? 'text-green-700' : 
                settlement.difference > 0 ? 'text-blue-700' : 'text-red-700'
              }`}>
                <span>ÉCART:</span>
                <span>
                  {settlement.difference > 0 ? '+' : ''}{settlement.difference.toFixed(2)} €
                  {settlement.difference === 0 && ' ✓'}
                </span>
              </div>
              {settlement.difference !== 0 && (
                <div className="text-center text-sm mt-2">
                  {settlement.difference > 0 ? '(Surplus)' : '(Manque)'}
                </div>
              )}
            </div>
          </div>

          {/* Observations */}
          {(settlement.cashierDeclaration.observations || settlement.notes) && (
            <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
              <h2 className="text-xl font-bold mb-4 border-b pb-2">OBSERVATIONS</h2>
              
              {settlement.cashierDeclaration.observations && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">Caissier:</h3>
                  <p className="text-sm">{settlement.cashierDeclaration.observations}</p>
                </div>
              )}

              {settlement.notes && (
                <div>
                  <h3 className="font-bold mb-2">Percepteur:</h3>
                  <p className="text-sm">{settlement.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* QR Code & Signatures */}
          <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-3 gap-6">
              {/* QR Code */}
              <div className="text-center">
                <div className="border-2 border-gray-300 rounded p-4 mb-2 bg-white h-32 flex items-center justify-center">
                  <div className="text-xs text-gray-500">
                    [QR Code]<br/>
                    {settlement.qrCode}
                  </div>
                </div>
                <div className="text-xs text-gray-600">Code d'identification</div>
              </div>

              {/* Cashier Signature */}
              <div>
                <div className="border-2 border-gray-300 rounded p-4 mb-2 h-32 bg-white"></div>
                <div className="text-sm font-semibold text-center">Signature Caissier</div>
                <div className="text-xs text-center text-gray-600">
                  {settlement.cashier?.user?.firstName} {settlement.cashier?.user?.lastName}
                </div>
              </div>

              {/* Percepteur Signature */}
              <div>
                <div className="border-2 border-gray-300 rounded p-4 mb-2 h-32 bg-white">
                  {settlement.status === 'approved' && (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="text-4xl mb-2">✓</div>
                        <div className="text-xs">Validé électroniquement</div>
                        {settlement.approvedAt && (
                          <div className="text-xs mt-1">
                            {format(new Date(settlement.approvedAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-sm font-semibold text-center">Signature Percepteur</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-gray-500 pt-6 border-t">
            <p>Document généré le {format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
            <p className="mt-1">Système de Péage Automatique - Fiche de Reddition</p>
          </div>
        </div>
      </div>
    </>
  );
}
