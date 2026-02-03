"use client";

import { useEffect, useState } from "react";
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
import { AlertCircle, ArrowLeft, Loader2, Save, Car, Shield, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import Image from "next/image";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lane } from "@/types";
import { laneService, vacationService } from "@/services/apiService";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function LaneLoginPage() {
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, resetPassword } = useAuth();
  const router = useRouter();

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const [openConfig, setOpenConfig] = useState(false);
  const [selectedVoie, setSelectedVoie] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [lanes, setLanes] = useState<Lane[]>([]);

  const [user, setUser] = useState<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null>(null);

  // Charger voie depuis localStorage au premier chargement
  useEffect(() => {
    if (selectedVoie?.id) {
      localStorage.setItem("selectedVoie", JSON.stringify(selectedVoie));
      getSession();
    }
  }, [selectedVoie]);

  const loadLanes = async () => {
    try {
      setLoading(true);
      const data = await laneService.getAll();
      setLanes(data);
    } catch (error) {
      console.error("Error loading lanes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
          const response =   await login({ username, password });
       if (
        (response && response.user.firstLogin === false) ||
        response.user.firstLogin == null
      ) {
        setPasswordModalOpen(true);
        return;
      }
      /// return;
      router.push("/lane/booth");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  // Fonction appelée quand une voie est sélectionnée
  const handleVoieSelect = (id: string) => {
    const voie = lanes.find((v) => v.id === id);
    console.log("lane id:", id);

    if (voie && voie.id) {
      const newVoie = { id: voie.id, name: voie.name };
      setSelectedVoie(newVoie); // mise à jour de l'état
      console.log("new selected voie:", selectedVoie); // ici on log la bonne valeur

      // localStorage.setItem("selectedVoie", JSON.stringify(newVoie));

      getSession();
    }
  };

  const getSession = async () => {
    try {
      if (!selectedVoie?.id) {
        throw new Error("Aucune voie sélectionnée");
      }
      const data = await vacationService.getSessionVacationByLane(
        selectedVoie.id
      );
      setUsername(data.caissierEmail);
      // Tu peux stocker les infos ici :
      localStorage.setItem("session", JSON.stringify(data));

      return data;
    } catch (error) {
      console.error("Erreur de récupération de la session :", error);
      throw error;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>

        {/* Additional floating elements */}
        <div className="absolute top-20 left-20 w-4 h-4 bg-blue-400/30 rounded-full animate-bounce delay-300"></div>
        <div className="absolute bottom-32 right-32 w-6 h-6 bg-purple-400/20 rounded-full animate-bounce delay-700"></div>
        <div className="absolute top-1/3 right-20 w-3 h-3 bg-indigo-400/40 rounded-full animate-bounce delay-1000"></div>
        <div className="absolute bottom-20 left-1/3 w-5 h-5 bg-pink-400/25 rounded-full animate-bounce delay-500"></div>
      </div>

      <div className="absolute top-4 left-4">
      {/*   <Button variant="ghost" onClick={() => router.push("/")} className="backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button> */}
      </div>
      <div className="absolute top-4 right-4">
        <LanguageSelector />
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-md border-2 border-dashed border-gradient-to-r from-blue-400 to-purple-400 shadow-xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
        <CardHeader className="space-y-4 pb-6">
          <div className="flex justify-center mb-3">
            <Image 
              src="/logofundo.jpeg" 
              alt="Fundo Conservação Rodoviária" 
              width={150} 
              height={90}
              priority
              className="object-contain"
            />
          </div>
          <div className="flex justify-center">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-lg">
              <Shield className="h-8 w-8 text-white" />
            </div>
          </div>
          <div className="text-center space-y-2">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {t('laneLoginTitle')}
            </CardTitle>
            <CardDescription className="text-base">
              {t('loginToAccess')}
            </CardDescription>
            {selectedVoie && (
              <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-center space-x-2">
                  <Car className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <span className="text-lg font-semibold text-blue-800 dark:text-blue-200">
                    {selectedVoie.name}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="destructive" className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="font-medium">{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-3">
              <Label htmlFor="username" className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>{t('laneUsernameLabel')}</span>
              </Label>
              <Input
                id="username"
                type="text"
                readOnly
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('enterUsername')}
                required
                disabled={loading}
                autoFocus
                className="h-12 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200 bg-gray-50 dark:bg-gray-800/50"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="password" className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>{t('lanePasswordLabel')}</span>
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('enterPassword')}
                required
                disabled={loading}
                className="h-12 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200 bg-gray-50 dark:bg-gray-800/50"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-blue-500 via-purple-600 to-blue-600 hover:from-blue-600 hover:via-purple-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden"
              disabled={loading}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('loggingIn')}
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-200" />
                  {t('signIn')}
                </>
              )}
            </Button>
          </form>

          <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
            <DialogTrigger asChild></DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>{t('changePassword')}</span>
                </DialogTitle>
                <DialogDescription>
                  {t('chooseNewPassword')}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="new" className="text-sm font-medium">{t('newPasswordLabel')}</Label>
                  <Input
                    id="new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-400 transition-colors"
                    placeholder={t('newPasswordLabel')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm" className="text-sm font-medium">{t('confirmPasswordLabel')}</Label>
                  <Input
                    id="confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-11 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-400 transition-colors"
                    placeholder={t('confirmPasswordLabel')}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPasswordModalOpen(false)}
                  className="border-2"
                >
                  {t('cancel')}
                </Button>
                <Button onClick={handleChangePassword} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                  <Save className="h-4 w-4 mr-2" />
                  {t('change')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          {/* Footer */}
          <div className="mt-8 text-center space-y-6">
            {/* Configuration Modal */}
            <Dialog
              open={openConfig}
              onOpenChange={(open) => {
                setOpenConfig(open);
                loadLanes();
              }}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 hover:bg-blue-100/50 dark:hover:bg-blue-900/30 transition-all duration-200"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {t('configuration')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md border-2 border-blue-200 dark:border-blue-700">
                <DialogHeader>
                  <DialogTitle className="flex items-center space-x-2 text-lg">
                    <Settings className="h-5 w-5 text-blue-600" />
                    <span>{t('boothConfiguration')}</span>
                  </DialogTitle>
                  <DialogDescription>
                    {t('selectBooth')}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Label className="text-sm font-semibold flex items-center space-x-2">
                    <Car className="h-4 w-4" />
                    <span>{t('booth')}</span>
                  </Label>
                  <Select
                    value={selectedVoie?.id || ""}
                    onValueChange={handleVoieSelect}
                  >
                    <SelectTrigger className="h-11 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-400">
                      <SelectValue placeholder={t('selectLane')} />
                    </SelectTrigger>
                    <SelectContent>
                      {lanes.map(
                        (voie) =>
                          voie.id && (
                            <SelectItem key={voie.id} value={voie.id} className="h-10">
                              {voie.name}
                            </SelectItem>
                          )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button
                    onClick={() => setOpenConfig(false)}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    {t('close')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Affichage de la voie sélectionnée */}
            {selectedVoie && (
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 px-4 py-2 rounded-full border border-blue-200 dark:border-blue-800 shadow-sm">
                  <Car className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    {t('cabin')} : <strong>{selectedVoie.name}</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Footer text */}
            <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
              <p>Système de Gestion de Péage</p>
              <p>© 2025 - Version 1.0.0</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
