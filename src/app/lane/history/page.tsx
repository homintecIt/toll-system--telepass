"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Transaction } from '@/types';
import { transactionService } from '@/services/apiService';

export default function HistoryPage() {
  return (
    <ProtectedRoute allowedRoles={['cashier']}>
      <HistoryContent />
    </ProtectedRoute>
  );
}

function HistoryContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = transactions.filter(t => 
        t.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.plate?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTransactions(filtered);
    } else {
      setFilteredTransactions(transactions);
    }
  }, [searchTerm, transactions]);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const cashierId = user?.id === '3' ? 'c1' : user?.id === '4' ? 'c2' : 'c3';
      const allTransactions = await transactionService.getAll({ cashierId });
      setTransactions(allTransactions);
      setFilteredTransactions(allTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()} className="border-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Historique des Transactions</h1>
          </div>
        </div>

        <Card className="border-yellow-400/30 dark:border-yellow-500/30">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
            <div className="flex items-center space-x-4">
              <Search className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <Input
                placeholder="Rechercher par n° ticket ou plaque..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border border-slate-200 dark:border-yellow-500/20 rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/10 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <p className="font-mono font-semibold">{transaction.ticketNumber}</p>
                      <Badge variant={transaction.mode === 'automatic' ? 'default' : 'secondary'}>
                        {transaction.mode === 'automatic' ? 'Auto' : 'Manuel'}
                      </Badge>
                      <Badge variant="outline">{transaction.paymentMethod}</Badge>
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground space-y-1">
                      <p>Catégorie: {transaction.vehicleCategory?.name}</p>
                      {transaction.plate && <p>Plaque: {transaction.plate}</p>}
                      <p>{new Date(transaction.timestamp).toLocaleString('fr-FR')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
                      {transaction.amount.toFixed(2)} €
                    </p>
                  </div>
                </div>
              ))}

              {filteredTransactions.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  Aucune transaction trouvée
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
