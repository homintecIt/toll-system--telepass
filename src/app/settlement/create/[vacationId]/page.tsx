"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, AlertCircle, Save, ArrowLeft, Banknote, Coins, CreditCard, CheckCircle } from 'lucide-react';
import { vacationService, transactionService, settlementService, categoryService } from '@/services/apiService';
import { Vacation, Transaction, CashCount, CashierDeclaration, VehicleCategory, Settlement, ReponseSaveSettlement } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function CreateSettlementPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const vacationId = params.vacationId as string;

  const [vacation, setVacation] = useState<Vacation | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Cash Count State
  const [cashCount, setCashCount] = useState<CashCount>({
    bills: { b10000: 0, b5000: 0, b2000: 0, b1000: 0, b500: 0,},
    coins: {   c200: 0,c100: 0, c50: 0, c25: 0, c10: 0, c5: 0 },
    checks: 0,
    cards: 0,
  });

  // Cashier Declaration State
  const [cashierDeclaration, setCashierDeclaration] = useState<CashierDeclaration>({
    totalAmount: 0,
    observations: '',
    amountRemitted: 0,
    amountMissing: 0,
  });

  // Percepteur State
  const [percepteurRemarks, setPercepteurRemarks] = useState('');
  const [percepteurSignature, setPercepteurSignature] = useState(false);

  useEffect(() => {
    loadData();
  }, [vacationId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vacationData, transactionsData, categoriesData] = await Promise.all([
        vacationService.getAll(),
        transactionService.getAll({ vacationId }),
        categoryService.getAll(),
      ]);

      const foundVacation = vacationData.find(v => v.id === vacationId);
      if (!foundVacation) {
        setError('Vacation non trouvée');
        return;
      }

      setVacation(foundVacation);
      setTransactions(transactionsData);
      setCategories(categoriesData);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const billsTotal = 
    cashCount.bills.b10000 * 10000 +
    cashCount.bills.b5000 * 5000 +
    cashCount.bills.b2000 * 2000 +
    cashCount.bills.b1000 * 1000 +
    cashCount.bills.b500 * 500 ;
  const coinsTotal =
    cashCount.coins.c200 * 200 +
    cashCount.coins.c100 * 100 +
    cashCount.coins.c50 * 50 +
    cashCount.coins.c25 * 25 +
    cashCount.coins.c10 * 10 +
    cashCount.coins.c5 * 5 ;

  const declaredTotal = billsTotal + coinsTotal + cashCount.checks + cashCount.cards;
  const systemTotal = vacation?.totalRevenue || 0;
  const variance = declaredTotal - systemTotal;

  const handleBillChange = (denomination: keyof CashCount['bills'], value: string) => {
    const numValue = parseInt(value) || 0;
    setCashCount(prev => ({
      ...prev,
      bills: { ...prev.bills, [denomination]: numValue }
    }));
  };

  const handleCoinChange = (denomination: keyof CashCount['coins'], value: string) => {
    const numValue = parseInt(value) || 0;
    setCashCount(prev => ({
      ...prev,
      coins: { ...prev.coins, [denomination]: numValue }
    }));
  };

  const handleSubmit = async () => {
    if (!percepteurSignature) {
      setError('Veuillez confirmer la signature électronique');
      return;
    }

    try {
      setSaving(true);
      setError('');

    const  settlement: ReponseSaveSettlement =  await settlementService.create({
        vacationId,
        cashCount,
        cashierDeclaration: {
          ...cashierDeclaration,
          totalAmount: declaredTotal,
        },
        percepteurRemarks,
      });

      console.log("settlement",settlement)
      setSuccess(true);
      setTimeout(() => {
        router.push(`/settlement/pdf/${settlement.redditionId}`);
      }, 2000);
    } catch (err) {
      setError('Erreur lors de la création de la reddition');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !vacation) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (success) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Reddition créée avec succès</h2>
            <p className="text-muted-foreground mb-4">Redirection en cours...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Group transactions by category
  const transactionsByCategory = categories.map(cat => {
    const catTransactions = transactions.filter(t => t.vehicleCategoryId === cat.id);
    return {
      category: cat,
      count: catTransactions.length,
      amount: catTransactions.reduce((sum, t) => sum + t.amount, 0),
    };
  }).filter(item => item.count > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push('/settlement')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      </div>

      {/* Vacation Info */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle>Informations Vacation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Caissier</p>
              <p className="font-medium">
                {vacation?.caissier?.fullName} 
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Voie</p>
              <p className="font-medium">{vacation?.lane?.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Période</p>
              <p className="font-medium">
                {vacation && format(new Date(vacation.startDatetime), 'dd-MM-yy HH:mm', { locale: fr })}
                {vacation?.endDatetime && ` - ${format(new Date(vacation.endDatetime), 'dd-MM-yy HH:mm', { locale: fr })}`}
              </p>
            </div>
            <div>

            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Billetterie - Bills */}
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5" />
              Billetage - Billets
            </CardTitle>
            <CardDescription>Comptez le nombre de billets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { key: 'b10000', label: '10000 FCFA', value: 10000 },
                { key: 'b5000', label: '5000 FCFA', value: 5000 },
                { key: 'b2000', label: '2000 FCFA', value: 2000 },
                { key: 'b1000', label: '1000 FCFA', value: 1000 },
                { key: 'b500', label: '500 FCFA', value: 500 },
              ].map(({ key, label, value }) => (
                <div key={key} className="flex items-center gap-6">
                  <Label className="w-16">{label}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={cashCount.bills[key as keyof CashCount['bills']]}
                    onChange={(e) => handleBillChange(key as keyof CashCount['bills'], e.target.value)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">×</span>
                  <span className="text-sm font-medium w-20">
                    = {(cashCount.bills[key as keyof CashCount['bills']] * value).toFixed(2)} FCFA
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Billets:</span>
                  <span>{billsTotal.toFixed(2)} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billetterie - Coins */}
        <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5" />
              Billetage - Pièces
            </CardTitle>
            <CardDescription>Comptez le nombre de pièces</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { key: 'c100', label: '500 FCFA', value: 500 },
                { key: 'c200', label: '200 FCFA', value: 200 },
                { key: 'c100', label: '100 FCFA', value: 100 },
                { key: 'c50', label: '50 FCFA', value: 50 },
                { key: 'c25', label: '25 FCFA', value: 25 },
                { key: 'c10', label: '10 FCFA', value: 10 },
                { key: 'c5', label: '5 FCFA', value: 5 },

              ].map(({ key, label, value }) => (
                <div key={key} className="flex items-center gap-4">
                  <Label className="w-16">{label}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={cashCount.coins[key as keyof CashCount['coins']]}
                    onChange={(e) => handleCoinChange(key as keyof CashCount['coins'], e.target.value)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">×</span>
                  <span className="text-sm font-medium w-20">
                    = {(cashCount.coins[key as keyof CashCount['coins']] * value).toFixed(2)} FCFA
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Pièces:</span>
                  <span>{coinsTotal.toFixed(2)} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Payment Methods */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Autres Moyens de Paiement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Chèques (FCFA)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={cashCount.checks}
                onChange={(e) => setCashCount(prev => ({ ...prev, checks: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Cartes (FCFA)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={cashCount.cards}
                onChange={(e) => setCashCount(prev => ({ ...prev, cards: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle>Récapitulatif</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
  
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-lg">
                <span className="font-medium">Total Système:</span>
                <span className="font-bold">? FCFA</span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="font-medium">Total Déclaré:</span>
                <span className="font-bold">{declaredTotal.toFixed(2)} FCFA</span>
              </div>
              <div className={`flex justify-between text-xl font-bold ${
                variance === 0 ? 'text-green-600' : 
                variance > 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cashier Declaration */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle>Déclaration du Caissier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Observations du caissier/Percepteur</Label>
              <Textarea
                value={cashierDeclaration.observations}
                onChange={(e) => setCashierDeclaration(prev => ({ ...prev, observations: e.target.value }))}
                placeholder="Remarques éventuelles..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Percepteur Validation */}
      <Card className='bg-white/90 dark:bg-gray-800 border border-gray-200 dark:border-gray-800'>
        <CardHeader>
          <CardTitle>Validation Percepteur</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            

            <div className="flex items-center space-x-2">
              <Checkbox
                id="signature"
                checked={percepteurSignature}
                onCheckedChange={(checked) => setPercepteurSignature(checked as boolean)}
              />
              <label
                htmlFor="signature"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Je certifie avoir vérifié les montants et valide cette reddition
              </label>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSubmit}
                disabled={saving || !percepteurSignature}
                className="flex-1"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Valider la reddition
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
