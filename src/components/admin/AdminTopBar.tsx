"use client";

import React, { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Lock, LogOut, Save } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Input } from "../ui/input";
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
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");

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

  const handleChangePassword = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError("");

    if (!newPassword || !confirmPassword) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    try {
      const response = await changePassword(
        displayName,
        currentPassword,
        newPassword
      );
      // Here you would call backend API to update password
      toast.success("Mot de passe changé avec succès !");

      setPasswordModalOpen(false);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
      toast.error(
        "Erreur de changment de mot de passe.Veuillez verifier l'ancien mot de passe"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm border-b border-gray-200/80 dark:border-yellow-500/30 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="bg-white/60 dark:bg-slate-900/60 border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
              >
                Retour
              </Button>
            )}
            {Icon && (
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-lg p-2 border border-yellow-400/30">
                <Icon className="h-7 w-7 text-yellow-600 dark:text-yellow-400" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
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
              <p className="text-xs text-muted-foreground">
                Connecté en tant que
              </p>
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

            <Dialog
              open={passwordModalOpen}
              onOpenChange={setPasswordModalOpen}
            >
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Lock className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Changer le mot de passe</DialogTitle>
                  <DialogDescription>
                    Entrez votre mot de passe actuel et choisissez un nouveau
                    mot de passe.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="current" className="text-right">
                      Actuel
                    </Label>
                    <Input
                      id="current"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="col-span-3"
                      placeholder="Mot de passe actuel"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="new" className="text-right">
                      Nouveau
                    </Label>
                    <Input
                      id="new"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="col-span-3"
                      placeholder="Nouveau mot de passe"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="confirm" className="text-right">
                      Confirmer
                    </Label>
                    <Input
                      id="confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="col-span-3"
                      placeholder="Confirmer le mot de passe"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPasswordModalOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button onClick={handleChangePassword}>
                    <Save className="h-4 w-4 mr-2" />
                    Changer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white hover:bg-red-50 dark:hover:bg-red-900/20"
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
