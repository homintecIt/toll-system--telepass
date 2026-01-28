"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, LayoutDashboard, CreditCard, FileCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role?.name === 'cashier') {
        router.push('/lane/login');
      } else {
        router.push('/admin');
      }
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-50 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-white rounded-2xl shadow-2xl mb-6 p-3">
              <img src="/fsr_b_logo.png" alt="FSR-B Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
              Système de Péage
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl">
              Solution complète de gestion de péage et télépéage avec supervision en temps réel
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 w-full max-w-6xl mt-12">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-yellow-400/30 dark:border-yellow-500/30" onClick={() => router.push('/lane/login')}>
              <CardHeader className="bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center shadow-lg">
                    <CreditCard className="h-6 w-6 text-slate-900" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Application Voie</CardTitle>
                <CardDescription className="text-base">
                  Interface caissier pour le traitement des transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Mode automatique et manuel</li>
                  <li>• Gestion des vacations</li>
                  <li>• Suivi recette en temps réel</li>
                  <li>• Impression tickets</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-yellow-400/30 dark:border-yellow-500/30" onClick={() => router.push('/admin/login')}>
              <CardHeader className="bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-slate-800 to-blue-950 flex items-center justify-center shadow-lg">
                    <LayoutDashboard className="h-6 w-6 text-yellow-400" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Application Admin</CardTitle>
                <CardDescription className="text-base">
                  Supervision et gestion du système de péage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Dashboard temps réel</li>
                  <li>• Gestion vacations et voies</li>
                  <li>• Rapports et statistiques</li>
                  <li>• Configuration système</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-yellow-400/30 dark:border-yellow-500/30" onClick={() => router.push('/settlement/login')}>
              <CardHeader className="bg-gradient-to-r from-slate-50 to-yellow-50/30 dark:from-slate-900 dark:to-blue-950">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center shadow-lg">
                    <FileCheck className="h-6 w-6 text-slate-900" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">Application Reddition</CardTitle>
                <CardDescription className="text-base">
                  Gestion des redditions percepteur
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Billetterie automatique</li>
                  <li>• Calcul des écarts</li>
                  <li>• Validation percepteur</li>
                  <li>• Génération PDF</li>
                </ul>
              </CardContent>
            </Card>
          </div>

      
        </div>
      </div>
    </div>
  );
}