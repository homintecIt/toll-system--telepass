"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, LayoutDashboard, CreditCard, FileCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import Image from 'next/image';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="absolute top-4 right-4 flex items-center space-x-4">
        <LanguageSelector />
        <ThemeToggle />
      </div>
      
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-8">
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-6">
              <Image 
                src="/logofundo.jpeg" 
                alt="Fundo Conservação Rodoviária - República da Guiné Bissau" 
                width={200} 
                height={120}
                priority
                className="object-contain"
              />
            </div>
            <h1 className="text-5xl font-bold tracking-tight text-gray-900 dark:text-white">
              {t('tollSystem')}
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl">
              {t('pageDescription')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 w-full max-w-6xl mt-12">
{/*             <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/lane/login')}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
                <CardTitle className="text-2xl">{t('laneApp')}</CardTitle>
                <CardDescription className="text-base">
                  {t('laneAppDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• {t('autoManualMode')}</li>
                  <li>• {t('vacationManagement')}</li>
                  <li>• {t('realtimeTracking')}</li>
                  <li>• {t('ticketPrinting')}</li>
                </ul>
              </CardContent>
            </Card> */}

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/admin/login')}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                    <LayoutDashboard className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
                <CardTitle className="text-2xl">{t('adminApp')}</CardTitle>
                <CardDescription className="text-base">
                  {t('adminAppDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• {t('realtimeDashboard')}</li>
                  <li>• {t('laneManagement')}</li>
                  <li>• {t('reportsStats')}</li>
                  <li>• {t('systemConfig')}</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/settlement/login')}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                    <FileCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
                <CardTitle className="text-2xl">{t('settlementApp')}</CardTitle>
                <CardDescription className="text-base">
                  {t('settlementAppDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• {t('automaticTicketing')}</li>
                  <li>• {t('gapCalculation')}</li>
                  <li>• {t('collectorValidation')}</li>
                  <li>• {t('pdfGeneration')}</li>
                </ul>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}