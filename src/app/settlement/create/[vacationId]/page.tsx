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
import { Vacation, Transaction, CashCount, CashierDeclaration, VehicleCategory } from '@/types';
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
    bills: { b10000: 0, b5000: 0, b2000: 0, b1000: 0, b500: 0, b200: 0, b100: 0 },
    coins: { c100: 0, c50: 0, c25: 0, c10: 0, c5: 0, c1: 0 },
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
    cashCount.bills.b10000 * 100 +
    cashCount.bills.b5000 * 50 +
    cashCount.bills.b2000 * 20 +
    cashCount.bills.b1000 * 10 +
    cashCount.bills.b500 * 5 +
    cashCount.bills.b200 * 2 +
    cashCount.bills.b100 * 1;

  const coinsTotal =
    cashCount.coins.c100 * 1 +
    cashCount.coins.c50 * 0.50 +
    cashCount.coins.c25 * 0.25 +
    cashCount.coins.c10 * 0.10 +
    cashCount.coins.c5 * 0.05 +
    cashCount.coins.c1 * 0.01;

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

      await settlementService.create({
        vacationId,
        cashCount,
        cashierDeclaration: {
          ...cashierDeclaration,
          totalAmount: declaredTotal,
        },
        percepteurRemarks,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push('/settlement');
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
      <Card>
        <CardHeader>
          <CardTitle>Informations Vacation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Caissier</p>
              <p className="font-medium">
                {vacation?.cashier?.user?.firstName} {vacation?.cashier?.user?.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Voie</p>
              <p className="font-medium">{vacation?.lane?.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Période</p>
              <p className="font-medium">
                {vacation && format(new Date(vacation.startTime), 'HH:mm', { locale: fr })}
                {vacation?.endTime && ` - ${format(new Date(vacation.endTime), 'HH:mm', { locale: fr })}`}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="font-medium">{transactions.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Billetterie - Bills */}
        <Card>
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
                { key: 'b10000', label: '100 €', value: 100 },
                { key: 'b5000', label: '50 €', value: 50 },
                { key: 'b2000', label: '20 €', value: 20 },
                { key: 'b1000', label: '10 €', value: 10 },
                { key: 'b500', label: '5 €', value: 5 },
                { key: 'b200', label: '2 €', value: 2 },
                { key: 'b100', label: '1 €', value: 1 },
              ].map(({ key, label, value }) => (
                <div key={key} className="flex items-center gap-4">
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
                    = {(cashCount.bills[key as keyof CashCount['bills']] * value).toFixed(2)} €
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Billets:</span>
                  <span>{billsTotal.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billetterie - Coins */}
        <Card>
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
                { key: 'c100', label: '1.00 €', value: 1 },
                { key: 'c50', label: '0.50 €', value: 0.50 },
                { key: 'c25', label: '0.25 €', value: 0.25 },
                { key: 'c10', label: '0.10 €', value: 0.10 },
                { key: 'c5', label: '0.05 €', value: 0.05 },
                { key: 'c1', label: '0.01 €', value: 0.01 },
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
                    = {(cashCount.coins[key as keyof CashCount['coins']] * value).toFixed(2)} €
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t">
                <div className="flex justify-between font-bold">
                  <span>Total Pièces:</span>
                  <span>{coinsTotal.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Autres Moyens de Paiement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Chèques (€)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={cashCount.checks}
                onChange={(e) => setCashCount(prev => ({ ...prev, checks: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Cartes (€)</Label>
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
      <Card>
        <CardHeader>
          <CardTitle>Récapitulatif</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Transactions by Category */}
            <div>
              <h4 className="font-medium mb-2">Répartition par catégorie</h4>
              <div className="space-y-2">
                {transactionsByCategory.map(item => (
                  <div key={item.category.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.category.name} ({item.count}×)
                    </span>
                    <span className="font-medium">{item.amount.toFixed(2)} €</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-lg">
                <span className="font-medium">Total Système:</span>
                <span className="font-bold">{systemTotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-lg">
                <span className="font-medium">Total Déclaré:</span>
                <span className="font-bold">{declaredTotal.toFixed(2)} €</span>
              </div>
              <div className={`flex justify-between text-xl font-bold ${
                variance === 0 ? 'text-green-600' : 
                variance > 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                <span>Écart:</span>
                <span>
                  {variance > 0 ? '+' : ''}{variance.toFixed(2)} €
                  {variance === 0 && ' (Aucun écart)'}
                  {variance > 0 && ' (Surplus)'}
                  {variance < 0 && ' (Manque)'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cashier Declaration */}
      <Card>
        <CardHeader>
          <CardTitle>Déclaration du Caissier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Observations du caissier</Label>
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
      <Card>
        <CardHeader>
          <CardTitle>Validation Percepteur</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Remarques du percepteur</Label>
              <Textarea
                value={percepteurRemarks}
                onChange={(e) => setPercepteurRemarks(e.target.value)}
                placeholder="Vos remarques sur cette reddition..."
                rows={3}
              />
            </div>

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
