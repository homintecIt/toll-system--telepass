"use client";

import React, { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut } from "lucide-react";

export interface AdminTopBarProps {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  showBackButton?: boolean;
  onBack?: () => void;
  rightSlot?: ReactNode;
}

export function AdminTopBar({
  title,
  subtitle,
  icon: Icon,
  showBackButton = false,
  onBack,
  rightSlot,
}: AdminTopBarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const displayName = user?.fullName || user?.email || "Utilisateur";

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/80 dark:border-gray-800 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="bg-white/60 dark:bg-gray-900/60 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-white dark:hover:bg-gray-800"
              >
                Retour
              </Button>
            )}
            {Icon && (
              <div className="bg-primary/10 rounded-lg p-2">
                <Icon className="h-7 w-7 text-primary" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-muted-foreground dark:text-gray-300">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Connecté en tant que</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {displayName}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Heure</p>
              <p className="font-mono font-semibold text-gray-900 dark:text-white">
                {currentTime.toLocaleTimeString("fr-FR")}
              </p>
            </div>
            <ThemeToggle />
            {rightSlot}
            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}