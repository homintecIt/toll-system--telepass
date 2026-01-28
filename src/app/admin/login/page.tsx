"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, Loader2, Lock, Save, Shield, User, KeyRound, Building2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, resetPassword } = useAuth();
  const router = useRouter();
  const [isFirstLogin, setIsFirstLogin] = useState(true); // Assume true for first login
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login({ username, password });

      if (
        (response && response.user.firstLogin === false) ||
        response.user.firstLogin == null
      ) {
        setPasswordModalOpen(true);
        return;
      }

      if (response && response.user.role?.name !== "PERCEPTEUR") {
        router.push("/admin");
      } else {
        setError("Vous n'êtes pas autorisé à vous connecter.");
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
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
      const response = await resetPassword(username, newPassword);
      // Here you would call backend API to update password
      toast.success("Mot de passe changé avec succès !");

      setIsFirstLogin(true);
      setPasswordModalOpen(false);
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
      toast.success("Erreur de changment de mot de passe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      {/* Animated gradient orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1000ms' }}></div>
      
     {/*  <div className="absolute top-6 left-6 z-10">
        <Button 
          variant="ghost" 
          onClick={() => router.push("/")}
          className="text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm border border-white/20"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      </div> */}
      
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo/Brand section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-2xl shadow-2xl mb-4 p-2">
            <img src="/fsr_b_logo.png" alt="FSR-B Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Toll Management Advanced eXpress</h1>
          <p className="text-yellow-200">Péage Télépass - Panneau de Contrôle</p>
        </div>

        <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
          <CardHeader className="space-y-1 pb-6">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-5 h-5 text-yellow-400" />
              <CardTitle className="text-xl font-semibold text-white">
                Connexion Administrateur
              </CardTitle>
            </div>
            <CardDescription className="text-yellow-200">
              Accédez au tableau de bord de gestion
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="backdrop-blur-sm bg-red-500/20 border-red-500/50">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-white">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-3">
                <Label htmlFor="username" className="text-yellow-200 text-sm font-medium flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  Nom d'utilisateur
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Entrez votre identifiant"
                  required
                  disabled={loading}
                  autoFocus
                  className="bg-white/10 border-white/20 text-white placeholder-yellow-300/50 focus:border-yellow-400 focus:ring-yellow-400/20 backdrop-blur-sm"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="password" className="text-yellow-200 text-sm font-medium flex items-center">
                  <KeyRound className="w-4 h-4 mr-2" />
                  Mot de passe
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe"
                  required
                  disabled={loading}
                  className="bg-white/10 border-white/20 text-white placeholder-yellow-300/50 focus:border-yellow-400 focus:ring-yellow-400/20 backdrop-blur-sm"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-semibold py-3 shadow-lg transform transition-all duration-200 hover:scale-[1.02]" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    Se connecter
                  </>
                )}
              </Button>
            </form>
            
            <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
              <DialogTrigger asChild></DialogTrigger>
              <DialogContent className="backdrop-blur-xl bg-slate-900/95 border-white/20 shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-yellow-400" />
                    Changement du mot de passe
                  </DialogTitle>
                  <DialogDescription className="text-yellow-200">
                    Sécurisez votre compte avec un nouveau mot de passe
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="new" className="text-yellow-200 text-sm font-medium">
                      Nouveau mot de passe
                    </Label>
                    <Input
                      id="new"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-white/10 border-white/20 text-white placeholder-yellow-300/50 focus:border-yellow-400 focus:ring-yellow-400/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm" className="text-yellow-200 text-sm font-medium">
                      Confirmer le mot de passe
                    </Label>
                    <Input
                      id="confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-white/10 border-white/20 text-white placeholder-yellow-300/50 focus:border-yellow-400 focus:ring-yellow-400/20"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setPasswordModalOpen(false)}
                    className="border-white/20 text-yellow-200 hover:bg-white/10"
                  >
                    Annuler
                  </Button>
                  <Button 
                    onClick={handleChangePassword}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Mettre à jour
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
        
        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-yellow-300/60 text-sm">
            © 2024 Toll Management Advanced eXpress - Tous droits réservés
          </p>
        </div>
      </div>
    </div>
  );
}
