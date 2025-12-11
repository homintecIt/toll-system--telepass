"use client";

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LogOut, FileCheck, History } from 'lucide-react';

export default function SettlementLayout({ children }: { children: ReactNode }) {
  const { user, logout, isAuthenticated } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/settlement/login');
  };

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FileCheck className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-2xl font-bold">Application Reddition</h1>
                  <p className="text-sm text-muted-foreground">Gestion des redditions percepteur</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 dark:bg-gray-800/80">
              <Button
                variant="ghost"
                onClick={() => router.push('/settlement')}
              >
                <FileCheck className="h-4 w-4 mr-2" />
                Redditions en attente
              </Button>
            {/*   <Button
                variant="ghost"
                onClick={() => router.push('/settlement/history')}
              >
                <History className="h-4 w-4 mr-2" />
                Historique
              </Button> */}
              
              <div className="h-8 w-px bg-border" />
              
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {user?.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {user?.role?.name === 'SUPERVISOR' ? 'Percepteur' : user?.role?.name}
                  </p>
                </div>
              </div>
              
              <ThemeToggle />
              
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
