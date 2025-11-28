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
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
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

export default function LaneLoginPage() {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Button variant="ghost" onClick={() => router.push("/")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      </div>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Connexion
          </CardTitle>
          <CardDescription>
            Connectez-vous pour accéder à votre poste de péage
            {selectedVoie && (
              <p className="text-2xl font-bold text-center">
                <h1 className="">{selectedVoie.name}</h1>
              </p>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="username">Nom d'utilisateur</Label>
              <Input
                id="username"
                type="text"
                readOnly
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Entrez votre nom d'utilisateur"
                required
                disabled={loading}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                required
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </Button>
          </form>

          <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
            <DialogTrigger asChild></DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Changement du mot de passe</DialogTitle>
                <DialogDescription>
                  Choisissez un nouveau mot de passe.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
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
                <Button onClick={handleChangePassword}>
                  <Save className="h-4 w-4 mr-2" />
                  Changer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-500 space-y-4">
            {/* Configuration Modal */}
            <Dialog
              open={openConfig}
              onOpenChange={(open) => {
                setOpenConfig(open);
                loadLanes();
              }}
            >
              <DialogTrigger asChild>
                <button type="button" className="text-blue-600 hover:underline">
                  Configuration
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Configuration de la Guérite </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Label>Guérite</Label>
                  <Select
                    value={selectedVoie?.id || ""}
                    onValueChange={handleVoieSelect}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une voie" />
                    </SelectTrigger>
                    <SelectContent>
                      {lanes.map(
                        (voie) =>
                          voie.id && (
                            <SelectItem key={voie.id} value={voie.id}>
                              {voie.name}
                            </SelectItem>
                          )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button onClick={() => setOpenConfig(false)}>Fermer</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Affichage de la voie sélectionnée */}
            {selectedVoie && (
              <p className="text-sm text-gray-600">
                Cabine sélectionnée : <strong>{selectedVoie.name}</strong>
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
