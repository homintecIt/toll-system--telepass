"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  LogOut,
  Car,
  Truck,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Clock,
  Printer,
  BarChart3,
  Settings,
  Save,
  Sliders,
  Lock,
  Mic,
  Volume2,
  ArrowLeft,
  Wifi,
  WifiOff,
  Bell,
  Lightbulb,
  DoorOpen,
  XCircle,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { Vacation, VehicleCategory, VehicleDetections } from "@/types";
import {
  vacationService,
  categoryService,
  transactionService,
} from "@/services/apiService";
import { ThemeToggle } from "@/components/ThemeToggle";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useServerStatus } from "@/hooks/useServerStatus";
import { toast } from "sonner";
import { SafePassageStore } from "../../../../lib/syncStore";
import SyncListener from "../../../../lib/SyncListener";
import { v4 as uuidv4 } from "uuid";
import { useVehicleSocket } from "@/hooks/useVehicleSocket";
import { Cancel } from "@radix-ui/react-alert-dialog";
import { se } from "date-fns/locale";

type PendingPassage = {
  id: number;
  data: any;
  createdAt: number;
  retries: number;
};

export default function BoothPage() {
  return (
    <ProtectedRoute>
      <BoothContent />
      <SyncListener />
    </ProtectedRoute>
  );
}

function BoothContent() {
  const { user, logout, logoutCaissier, changePassword } = useAuth();
  const router = useRouter();
  const [vacation, setVacation] = useState<Vacation | null>(null);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState<"automatic" | "manual" | "mixed">(
    "automatic"
  );

  const [type, setType] = useState<"automatic" | "manual" | "mixed">(
    "automatic"
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [revenue, setRevenue] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastValidatedTransaction, setLastValidatedTransaction] = useState<{
    category: VehicleCategory;
    amount: number;
    timestamp: Date;
  } | null>(null);
  const [telepeagePassagesCount, setTelepeagePassagesCount] = useState(0);
  const [licensePlateActive, setLicensePlateActive] = useState(false);
  const [ledPanelActive, setLedPanelActive] = useState(false);
  const [approachLightsActive, setApproachLightsActive] = useState(false);
  const [passageLightActive, setPassageLightActive] = useState(false);
  const [barrierActive, setBarrierActive] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [avccAddress, setAvccAddress] = useState("192.168.1.100");
  const [anprAddress, setAnprAddress] = useState("192.168.1.101");
  const [panelAddress, setPanelAddress] = useState("192.168.1.102");
  const [showControls, setShowControls] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [serverConnected, setServerConnected] = useState(true);
  const [pending, setPending] = useState<PendingPassage[]>([]);
  const [dead, setDead] = useState<PendingPassage[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<
    "exonore" | "cash" | "gopass"
  >("cash");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [pendingPaymentMethod, setPendingPaymentMethod] = useState<
    "exonore" | "cash" | null
  >(null);
  const vehicleStream = useVehicleSocket();
  const [vehicleDetections, setVehicleDetections] = useState<
    VehicleDetections[]
  >([]);
  const [infoScreenValidation, setInfoScreenValidation] = useState<{
    price: number | null;
    type: string | null;
    name: string | null;
    essieux: string | null;
    essieuxCapter: number | null;
    categorieCapter: string | null;
    vehicleBase64: string | null;
    plaque: string | null;
    plaqueBase64: string | null;
    vehicleClass: string | null;
  }>({
    price: null,
    type: null,
    name: null,
    essieux: null,
    essieuxCapter: null,
    categorieCapter: null,
    vehicleBase64: null,
    plaque: null,
    plaqueBase64: null,
    vehicleClass: null,
  });
  const [plate, setPlate] = useState<{
    registration_number?: string;
    imagePlate64?: string;
  } | null>(null);
  let vehicleDetection;
  const [detect, setDetect] = useState(false);

  const [currentVehicle, setCurrentVehicle] =
    useState<VehicleDetections | null>(null);

  const warningContent = (() => {
    switch (true) {
      case !selectedCategory:
        return "!";
      case !detect:
        return "!";
      default:
        return null;
    }
  })();

  const loadData = async () => {
    try {
      setLoading(true);

      const cashierId = user?.id;
      const sessionData = localStorage.getItem("session");

      const sessions = sessionData ? JSON.parse(sessionData) : null;

      if (!sessions?.id) {
        router.push("/lane/login");
        return;
      }

      const activeVacation = await vacationService.getActiveByCashier(
        sessions.id
      );

      if (!activeVacation) {
        router.push("/lane/no-vacation");
        return;
      }

      setVacation(activeVacation);
      if (activeVacation.lane?.type === "automatic") {
        setType("automatic");
        setMode("automatic");
      }
      if (activeVacation.lane?.type === "manual") {
        setType("manual");
        setMode("manual");
      }

      if (activeVacation.lane?.type === "mixed") {
        setMode("automatic");
        setType("mixed");
        setMode("mixed");
      }

      setTransactionCount(activeVacation.transactionCount || 0);
      setTelepeagePassagesCount(0);

      const cats = await categoryService.getAll();
      setCategories(cats);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (vehicleStream) {
      const subscription = vehicleStream.subscribe({
        next: (vehicleData: VehicleDetections) => {
          if (
            vehicleData.vehicleType === "person" ||
            vehicleData.vehicleType === "exempt" ||
            vehicleData.vehicleType === "cycle"
          ) {
            console.warn(
              " Véhicule sans device reçu, ignoré UNKNOWN:",
              vehicleData.vehicleType
            );
            return;
          }
          console.log("🚘 Véhicule reçu :", vehicleData);
          /// setVehicleDetections((prevVehicles) => [
          // ...prevVehicles,
          // vehicleData,
          // ]);
          handleVehicleClassification(vehicleData);
        },
        error: (err: any) => {
          console.error("WebSocket Error:", err);
        },
        complete: () => {
          console.log("WebSocket stream completed");
        },
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [vehicleStream]);

  const refresh = async () => {
    const all = (await SafePassageStore.getPending()) as PendingPassage[];
    setPending(all);
    setDead(all.filter((i) => i.retries >= 10));
  };

  useEffect(() => {
    refresh();
  }, []);

  const config = {
    urlServer: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080",
  };

  const getTypeVehicleClassification = (type: string): string => {
    const typeMappings: Record<string, string> = {
      tricycle: "TRICYCLE",
      motorcycle: "MOTO",
      bus: "AUTOBUS",
      minibus: "MINIBUS",
      truck: "PL",
      car: "VL",
    };

    return typeMappings[type.toLowerCase()] || type;
  };

  const infoScreenValidationAlls = (
    vehicle: VehicleDetections | null
  ): void => {
    const vehicleType = getTypeVehicleClassification(
      vehicle?.vehicleType || ""
    );
    const isTruck = vehicleType === "PL";
    const axleCount = vehicle?.axleCount;
    const axleText = axleCount ? `${axleCount} Essieux` : null;

    setInfoScreenValidation((prevState) => ({
      ...prevState,
      price: vehicle?.tarrif ?? null,
      type: isTruck ? "PL" : "VL",
      name: isTruck ? axleText : vehicleType,
      essieux: axleCount?.toString() ?? null,
      essieuxCapter: axleCount ?? null,
      categorieCapter: isTruck ? axleText : vehicleType,
      vehicleBase64: vehicle?.imageBase64 ?? null,
      plaque: plate?.registration_number ?? null,
      plaqueBase64: plate?.imagePlate64 ?? null,
      vehicleClass: vehicle?.vehicleClass ?? null,
    }));

    setInfoScreenValidation((updatedState) => {
      console.debug("infoScreenValidation in all", updatedState);
      return updatedState;
    });
  };

  // 🔁 LOAD
  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = localStorage.getItem("VehicleDetections");
    if (stored) {
      setVehicleDetections(JSON.parse(stored));
    }
  }, []);

  // 💾 SAVE
  useEffect(() => {
    if (typeof window === "undefined") return;

    localStorage.setItem(
      "VehicleDetections",
      JSON.stringify(vehicleDetections)
    );
  }, [vehicleDetections]);

  useEffect(() => {
    if (vehicleDetections.length === 0) {
      setCurrentVehicle(null);
      setDetect(false);
      return;
    }

    const last = vehicleDetections[0];
    setCurrentVehicle(last);
    infoScreenValidationAlls(last);
  }, [vehicleDetections]);

  const getLastVehicleInQueue = () => {
    if (vehicleDetections.length > 0) {
      vehicleDetection = vehicleDetections[0];
      infoScreenValidationAlls(vehicleDetection);
      console.log(" Véhicule actuel dans la queue:", vehicleDetection);
    } else {
      vehicleDetection = null;
    }
  };

  const handleVehicleClassification = (vehicle: VehicleDetections) => {
    const sessionData = localStorage.getItem("session");
    const sessions = sessionData ? JSON.parse(sessionData) : null;
    if (mode !== "automatic") return;
    if (vehicle.device == sessions?.laneName) {
      /// console.log("Handling vehicle:", vehicle);
      setDetect(true);
      // ✅ MISE À JOUR IMMUTABLE
      setVehicleDetections((prev) => [vehicle, ...prev]);
      ////saveVehiclesToStorage();
      /// getLastVehicleInQueue();
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const isUp = useServerStatus(config);

  useEffect(() => {
    const interval = setInterval(() => {
      refresh();
    }, 5000);

    return () => clearInterval(interval);
  }, [isUp]);

  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "fr-FR";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const command = event.results[0][0].transcript.toLowerCase();
        handleVoiceCommand(command);
      };

      (window as any).speechRecognition = recognition;
    }
  }, [categories]);

  const handleVoiceCommand = (command: string) => {
    console.log("Voice command:", command);

    const categoryMatch = command.match(/catégorie\s+(\d+)|select\s+(\d+)/);
    if (categoryMatch) {
      const categoryIndex = parseInt(categoryMatch[1] || categoryMatch[2]) - 1;
      if (categories[categoryIndex]) {
        setSelectedCategory(categories[categoryIndex].id);
      }
      return;
    }

    if (command.includes("confirmer") || command.includes("valider")) {
      if (selectedCategory) {
        handleTransaction(selectedCategory);
      }
      return;
    }

    if (command.includes("automatique")) {
      setMode("automatic");
      return;
    }

    if (command.includes("manuel")) {
      setMode("manual");
      return;
    }

    if (command.includes("urgence") || command.includes("emergency")) {
      setEmergencyMode(true);
      return;
    }
  };

  const speak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "fr-FR";
      window.speechSynthesis.speak(utterance);
    }
  };

  const startVoiceRecognition = () => {
    if ((window as any).speechRecognition) {
      (window as any).speechRecognition.start();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartX || !touchStartY) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    const minSwipeDistance = 50;

    if (
      Math.abs(deltaX) > Math.abs(deltaY) &&
      Math.abs(deltaX) > minSwipeDistance
    ) {
      if (deltaX > 0) {
        const currentIndex = categories.findIndex(
          (c) => c.id === selectedCategory
        );
        const prevIndex =
          currentIndex > 0 ? currentIndex - 1 : categories.length - 1;
        setSelectedCategory(categories[prevIndex].id);
        speak(`Catégorie ${categories[prevIndex].label}`);
      } else {
        const currentIndex = categories.findIndex(
          (c) => c.id === selectedCategory
        );
        const nextIndex =
          currentIndex < categories.length - 1 ? currentIndex + 1 : 0;
        setSelectedCategory(categories[nextIndex].id);
        speak(`Catégorie ${categories[nextIndex].label}`);
      }
    }

    setTouchStartX(null);
    setTouchStartY(null);
  };

  const updateLastVehicleInQueue = () => {
    setVehicleDetections((prev) => {
         console.log("okookok +++++++++++llllllllllllllll!", prev)

      if (prev.length === 0) {
        setCurrentVehicle(null);
         setDetect(false);

         console.log("okookok +++++++++++ decte", detect)
        return prev;
      }

      const updated = prev.slice(1);
      setDetect(true);
      setCurrentVehicle(updated.length > 0 ? updated[0] : null);
         console.log("okookok +++++++++++lllllllllllllokokokokokol!", prev)

      return updated;
    });
  };

  const handleTransaction = async (categoryId: string) => {
    if (!vacation) return;

    try {
      const category = categories.find((c) => c.id === categoryId);
      const categoryDetect = categories.find((c) => c.label === infoScreenValidation.name);

      if (!category) return;

      if (isUp) {
        await transactionService.create({
          laneId: vacation.lane?.id,
          cashierId: vacation.caissier?.id,
          vacationId: vacation.id,
          vehicleCategoryId: category.id,
          amount: category.amount,
          paymentMethod: paymentMethod,
          mode: mode === "mixed" ? "manual" : mode,
          status: "completed",
          timestamp: new Date(),
        });
      } else {
        const body = {
          laneId: vacation.lane?.id,
          caissierId: vacation.caissier?.id,
          sessionId: vacation.id,
          categoryId: category.id,
          amount: category.amount,
          paymentMethod: paymentMethod,
          mode: mode === "mixed" ? "manual" : mode,
          status: "completed",
          plateNumber: "",
          imageUrl: "",
          ticketNumber: uuidv4(),
          timestamp: new Date(),
        };

        const passage = await SafePassageStore.addPending(body);
      /*   await fetch("/api/local", {
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            laneId: vacation.lane?.id,
            cashierId: vacation.caissier?.id,
            vacationId: vacation.id,
            vehicleCategoryId: category.id,
            amount: category.amount,
            paymentMethod: "cash",
            mode: mode === "mixed" ? "manual" : mode,
            status: "completed",
            plateNumber: "",
            imageUrl: "",
            ticketNumber: uuidv4(),
          })
        }); */

      }

      // Update local state
      setRevenue((prev) => prev + category.amount);
      setTransactionCount((prev) => prev + 1);
      if (mode === "automatic") {
        /// setTelepeagePassagesCount((prev) => prev + 1);
      }
      setSelectedCategory(null);
      updateLastVehicleInQueue();
      setLastValidatedTransaction({
        category,
        amount: category.amount,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Error processing transaction:", error);
    }
  };

  const syncLocalTransactions = async () => {
    if (!isUp) return;
    try {
      await fetch("/api/local", {
        headers: {
          "Content-Type": "application/json",
        },
        method: "PATCH",
      });
    } catch (error) {
      console.error("Error syncing local transactions:", error);
    }
  };

  const handleLogout = async (e: React.FormEvent) => {
    try {
      await logoutCaissier(vacation?.id!);
      router.push("/lane/login");
    } catch (err) {
      router.push("/lane/login");

      setError(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = () => {
    console.log("Saving configuration:", {
      avccAddress,
      anprAddress,
      panelAddress,
    });
    setConfigModalOpen(false);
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
        vacation?.caissier?.email!,
        currentPassword,
        newPassword
      );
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

  const printTicket = () => {
    const category = categories.find((c) => c.id === selectedCategory);
    if (!category) return;

    const ticketHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ticket de Péage</title>
          <style>
            @page {
              margin: 0;
              size: auto;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
              @page {
                margin: 0;
                size: auto;
              }
            }
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            .content { margin: 20px 0; }
            .row { display: flex; justify-content: space-between; margin: 10px 0; }
            .total { font-size: 18px; font-weight: bold; border-top: 1px solid #000; padding-top: 10px; margin-top: 20px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${vacation?.lane?.toll?.name}</h1>
            <p>Poste ${vacation?.lane?.name}</p>
          </div>
          <div class="content">
            <div class="row">
              <span>Caissier:</span>
              <span> ${vacation?.caissier?.pseudo}</span>
            </div>
            <div class="row">
              <span>Catégorie:</span>
              <span>${category.label}</span>
            </div>
            <div class="row">
              <span>Plaque:</span>
              <span>AB-123-CD</span>
            </div>
            <div class="total">
              <div class="row">
                <span>MONTANT:</span>
                <span>${category.amount.toFixed(2)} FCFA</span>
              </div>
            </div>
          </div>
          <div class="footer">
            <p>Merci pour votre passage</p>
            <p>Conservez ce ticket</p>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(ticketHtml);
      iframeDoc.close();

      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();

      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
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
    <div
      className="min-h-screen bg-gray-100 dark:bg-gray-900"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <header
        className={`fixed top-0 left-0 right-0 z-50  bg-white dark:bg-gray-800 shadow`}
      >
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold">
              {vacation?.lane?.toll?.name}/ {vacation?.lane?.name}
            </h1>
            <Badge
              variant={
                vacation?.status === "open" || vacation?.status === "active"
                  ? "default"
                  : "secondary"
              }
            >
              {vacation?.lane?.status === "open" ||
              vacation?.status === "active"
                ? "Actif"
                : "Fermé"}
            </Badge>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Caissier</p>
              <p className="font-semibold">{vacation?.caissier?.fullName}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Heure</p>
              <p className="font-mono font-semibold">
                {currentTime.toLocaleTimeString("fr-FR")}
              </p>
            </div>
            <ThemeToggle />

            <div className="relative">
              <Bell className="h-5 w-5" />
              {pending.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {pending.length}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {isUp ? (
                <Wifi className="h-5 w-5 text-green-500" />
              ) : (
                <WifiOff className="h-5 w-5 text-red-500" />
              )}
              <span
                className={`text-sm font-medium ${isUp ? "text-green-600" : "text-red-600"}`}
              >
                {isUp ? "Connecté" : "Hors ligne"}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowControls(!showControls)}
            >
              <Sliders className="h-4 w-4" />
            </Button>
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
            <Dialog open={configModalOpen} onOpenChange={setConfigModalOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Configuration des Adresses</DialogTitle>
                  <DialogDescription>
                    Configurez les adresses IP des équipements connectés.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="avcc" className="text-right">
                      AVCC
                    </Label>
                    <Input
                      id="avcc"
                      value={avccAddress}
                      onChange={(e) => setAvccAddress(e.target.value)}
                      className="col-span-3"
                      placeholder="192.168.1.100"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="anpr" className="text-right">
                      ANPR
                    </Label>
                    <Input
                      id="anpr"
                      value={anprAddress}
                      onChange={(e) => setAnprAddress(e.target.value)}
                      className="col-span-3"
                      placeholder="192.168.1.101"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="panel" className="text-right">
                      Panneau
                    </Label>
                    <Input
                      id="panel"
                      value={panelAddress}
                      onChange={(e) => setPanelAddress(e.target.value)}
                      className="col-span-3"
                      placeholder="192.168.1.102"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setConfigModalOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button onClick={handleSaveConfig}>
                    <Save className="h-4 w-4 mr-2" />
                    Sauvegarder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <AlertDialog
              open={logoutModalOpen}
              onOpenChange={setLogoutModalOpen}
            >
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmer la déconnexion</AlertDialogTitle>
                  <AlertDialogDescription>
                    Êtes-vous sûr de vouloir vous déconnecter ?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout}>
                    PRENDRE UNE PAUSE
                  </AlertDialogAction>
                  <AlertDialogAction
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    FIN DE SESSION
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <div className="py-23 px-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Colonne 1 : Image du Véhicule et Sélection de Catégorie */}
          <div className="space-y-4">
            <Card className="border-2 border-dashed border-blue-400 dark:border-gray-600 p-1">
              <CardHeader>
                <CardTitle className="text-center">Image du Véhicule</CardTitle>
              </CardHeader>
              <CardContent className="h-90 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="h-full flex flex-col">
                  <div className="flex-1 flex items-center justify-center">
                    {selectedCategory &&
                    (mode === "manual" || mode === "automatic") ? (
                      <div className="text-center">
                        {(() => {
                          const category = categories.find(
                            (c) => c.id === selectedCategory
                          );
                          if (!category) return null;
                          return (
                            <div
                              className={`h-24 w-24 rounded-lg flex items-center justify-center mx-auto mb-4 bg-red-100 dark:bg-red-900"
                              `}
                            >
                              <img src={category.icon || ""} alt="" />
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground">
                        {mode === "automatic" && currentVehicle ? (
                          <>
                            <img
                              src={
                                "data:image/jpeg;base64," +
                                  infoScreenValidation?.vehicleBase64 || ""
                              }
                              alt="Vehicle"
                              className="w-full h-70 0 mb-2"
                            />
                          </>
                        ) : (
                          <>
                            <Car className="h-16 w-16 mx-auto mb-2 opacity-50" />
                            <p>En attente de détection...</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-1">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">
                          Catégorie
                        </p>

                        <p className="text-center text-lg font-semibold">
                          {selectedCategory
                            ? categories.find((c) => c.id === selectedCategory)
                                ?.label
                            : detect
                              ? infoScreenValidation.type
                              : ""}
                        </p>

                        <p className="text-4xl font-bold text-red-500 text-center">
                          {selectedCategory ? " " : detect ? " " : "!"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-2">
                          Prix
                        </p>

                        <p className="text-center text-lg font-bold">

                           {selectedCategory
                            ? categories.find((c) => c.id === selectedCategory)
                                ?.amount + " FCFA"
                            : detect
                              ? infoScreenValidation.price + " FCFA"
                              : ""}
                              
                        </p>

                        <p className="text-4xl font-bold text-red-500 text-center">
                          {selectedCategory ? " " : detect ? " " : "!"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">
                          Plaque détectée
                        </p>
                        {mode === "automatic" ? (
                          <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-1 inline-block">
                            <p className="text-lg font-mono font-bold text-gray-800 dark:text-gray-200">
                              AB-123-CD
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Mode manuel
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-6">
              <Button
                disabled={type === "manual" && type !== "mixed"}
                size={emergencyMode ? "lg" : "lg"}
                variant={
                  mode === "automatic" || type === "automatic"
                    ? "blue-night"
                    : "outline"
                }
                onClick={() => {
                  setMode("automatic");
                }}
                className={`flex-1 ${emergencyMode ? "text-xl py-6" : ""}`}
              >
                <CheckCircle
                  className={`mr-2 ${emergencyMode ? "h-8 w-8" : "h-5 w-5"}`}
                />
                Mode Automatique
              </Button>
              <Button
                disabled={type === "automatic" && type !== "mixed"}
                size={emergencyMode ? "lg" : "lg"}
                variant={
                  mode === "manual" || type === "manual"
                    ? "blue-night"
                    : "outline"
                }
                onClick={() => {
                  setMode("manual");
                }}
                className={`flex-1 ${emergencyMode ? "text-xl py-6" : ""}`}
              >
                <Settings
                  className={`mr-2 ${emergencyMode ? "h-8 w-8" : "h-5 w-8"}`}
                />
                Mode Manuel
              </Button>
            </div>

            {mode === "automatic" && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Mode automatique : La détection du véhicule se fait
                  automatiquement. Validez le montant affiché.
                </AlertDescription>
              </Alert>
            )}

            <div>
              <h3
                className={`font-semibold mb-4 ${emergencyMode ? "text-2xl" : "text-md"}`}
              >
                Sélection de Catégorie
              </h3>
              <div className={`grid gap-4 grid-cols-7 `}>
                {categories.map((category) => {
                  const isDisabled = mode === "automatic" && !currentVehicle;
                  return (
                    <Card
                      key={category.id}
                      role="button"
                      aria-disabled={isDisabled}
                      tabIndex={isDisabled ? -1 : 0}
                      className={`
            transition-all duration-300 ease-in-out
            ${
              isDisabled
                ? "opacity-50 pointer-events-none cursor-not-allowed"
                : "cursor-pointer hover:shadow-xl hover:scale-105 hover:-translate-y-1"
            }
            bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900
            border border-gray-200 dark:border-gray-700
            rounded-xl shadow-md hover:shadow-lg
            ${selectedCategory === category.id ? "ring-2 ring-primary ring-opacity-50" : ""}
            ${emergencyMode ? "p-6" : "p-1"}
          `}
                      onClick={() => {
                        if (isDisabled) return;
                        setSelectedCategory(category.id);
                      }}
                    >
                      <div className="flex flex-col items-center text-center space-y-1">
                        <div
                          className={`rounded-full flex items-center justify-center shadow-inner
                h-12 w-20
              `}
                        >
                          <img src={category.icon} alt="" className="h-6 w-6" />
                        </div>

                        <div className="space-y-0">
                          <h5
                            className={`font-semibold text-md text-gray-800 dark:text-gray-200`}
                          >
                            {category.label}
                          </h5>

                          {category.axle && (
                            <p className={`text-muted-foreground text-xs`}>
                              {category.axle} essieux
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Colonne 2 : Dernière Transaction Validée, Contrôles d'Activation et Mode de paiement */}
          <div className="space-y-6">
            <Card className="border-blue-400  dark:border-blue-800">
              <CardHeader
                className="
  bg-gradient-to-r from-blue-900 to-blue-900
  dark:from-blue-950 dark:to-blue-800
  py-2
  space-y-2
  rounded-t-lg
  border-b border-blue-300 dark:border-blue-700
"
              >
                <CardTitle className="text-center text-white">
                  Contrôles d'Activation
                </CardTitle>
              </CardHeader>
              <CardContent className="">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center space-y-2">
                    <h4 className="text-sm font-medium text-center text-white">
                      Feux d'affectation
                    </h4>
                    <Lightbulb className="h-8 w-8" />
                    <Button
                      size="sm"
                      variant={approachLightsActive ? "default" : "outline"}
                      onClick={() =>
                        setApproachLightsActive(!approachLightsActive)
                      }
                    >
                      {approachLightsActive ? "Activés" : "Désactivés"}
                    </Button>
                  </div>
                  <div className="flex flex-col items-center space-y-2">
                    <h4 className="text-sm font-medium text-center text-white">
                      Feu de passage
                    </h4>
                    <Lightbulb className="h-8 w-8" />
                    <Button
                      size="sm"
                      variant={passageLightActive ? "default" : "outline"}
                      onClick={() => setPassageLightActive(!passageLightActive)}
                    >
                      {passageLightActive ? "Activé" : "Désactivé"}
                    </Button>
                  </div>
                  <div className="flex flex-col items-center space-y-2">
                    <h4 className="text-sm font-medium text-center text-white">
                      Barrière
                    </h4>
                    <DoorOpen className="h-8 w-8" />
                    <Button
                      size="sm"
                      variant={barrierActive ? "default" : "outline"}
                      onClick={() => setBarrierActive(!barrierActive)}
                    >
                      {barrierActive ? "Ouverte" : "Fermée"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-blue-200  dark:border-blue-800">
              <CardHeader
                className="
  bg-gradient-to-r from-blue-900 to-blue-900
  dark:from-blue-950 dark:to-blue-800
  py-2
  space-y-2
  rounded-t-lg
  border-b border-blue-300 dark:border-blue-700
"
              >
                <CardTitle className="text-center text-white dark:text-blue-200">
                  Dernière Transaction Validée
                </CardTitle>
              </CardHeader>

              <CardContent className="bg-white dark:bg-gray-900">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Catégorie
                    </p>
                    {lastValidatedTransaction ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div
                          className={`h-8 w-8 rounded flex items-center justify-center bg-red-100 dark:bg-red-900`}
                        >
                          {lastValidatedTransaction.category.axle &&
                          lastValidatedTransaction.category.axle <= 2 ? (
                            <Car className="h-4 w-4" />
                          ) : (
                            <Truck className="h-4 w-4" />
                          )}
                        </div>
                        <span className="font-semibold">
                          {lastValidatedTransaction.category.label}
                        </span>
                      </div>
                    ) : (
                      <p className="text-4xl font-bold text-red-500">!</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-0">
                      Montant
                    </p>
                    {lastValidatedTransaction ? (
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {lastValidatedTransaction.amount.toFixed(2)} FCFA
                      </p>
                    ) : (
                      <p className="text-4xl font-bold text-red-500">!</p>
                    )}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-0">
                      Passages Télépeage
                    </p>
                    <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {telepeagePassagesCount}
                    </p>
                  </div>
                </div>
                {lastValidatedTransaction && (
                  <p className="text-xs text-center text-muted-foreground mt-2">
                    Validé à{" "}
                    {lastValidatedTransaction.timestamp.toLocaleTimeString(
                      "fr-FR"
                    )}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-blue-400 dark:border-blue-800">
              <CardHeader
                className="
  bg-gradient-to-r from-blue-900 to-blue-900
  dark:from-blue-950 dark:to-blue-800
  py-2
  space-y-2
  rounded-t-lg
  border-b border-blue-300 dark:border-blue-700
"
              >
                <CardTitle className="text-center text-white text-lg font-semibold">
                  Mode de paiement
                </CardTitle>
              </CardHeader>

              <CardContent className="bg-white dark:bg-gray-900 pt-3 space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  {/* CASH */}
                  <Button
                    size="lg"
                    disabled={selectedCategory == "" || detect !== true}

                    variant={paymentMethod === "cash" ? "default" : "outline"}
                    onClick={() => {
                      setPendingPaymentMethod("cash");
                      setPaymentDialogOpen(true);
                    }}
                    className={`w-full border-green-500 ${
                      paymentMethod === "cash" &&
                      "bg-green-600 hover:bg-green-700 text-white"
                    }`}
                  >
                    <DollarSign className="h-5 w-5 mr-2" />
                    Cash
                  </Button>

                  {/* EXONORE */}
                  <Button
                    size="lg"
                    disabled={selectedCategory == "" || detect !== true}

                    variant={
                      paymentMethod === "exonore" ? "default" : "outline"
                    }
                    onClick={() => {
                      setPendingPaymentMethod("exonore");
                      setPaymentDialogOpen(true);
                    }}
                    className={`w-full border-blue-500 ${
                      paymentMethod === "exonore" &&
                      "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    <ShieldCheck className="h-5 w-5 mr-2" />
                    Exonore
                  </Button>

                  {/* GOPASS */}
                  <Button
                    size="lg"
                    disabled={!currentVehicle}
                    variant={paymentMethod === "gopass" ? "default" : "outline"}
                    onClick={() => setPaymentMethod("gopass")}
                    className={`w-full border-purple-500 ${
                      paymentMethod === "gopass" &&
                      "bg-purple-600 hover:bg-purple-700 text-white"
                    }`}
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    GoPass
                  </Button>

                  {/* ANNULER */}
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-red-500 text-red-600 hover:bg-red-600 hover:text-white"
                    onClick={() => setSelectedCategory(null)}
                  >
                    <XCircle className="h-5 w-5 mr-2" />
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Payment Confirmation Dialog */}

            {(selectedCategory || currentVehicle) && (
              <AlertDialog
                open={paymentDialogOpen}
                onOpenChange={setPaymentDialogOpen}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Confirmer le Mode de Paiement
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Êtes-vous sûr de vouloir sélectionner le mode de paiement{" "}
                      <strong>
                        {pendingPaymentMethod === "cash" ? "Cash" : "Exonore"}
                      </strong>{" "}
                      pour cette la catégorie{" "}
                        {selectedCategory
                            ? categories.find((c) => c.id === selectedCategory)
                                ?.label 
                            : detect
                              ? infoScreenValidation.name 
                              : ""}
                      
                      ?
                      <br />
                      Montant: {" "}
                    

                        {selectedCategory
                            ? categories.find((c) => c.id === selectedCategory)
                                ?.amount 
                            : detect
                              ? infoScreenValidation.price 
                              : ""}
                      FCFA
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => {
                        if (pendingPaymentMethod) {
                          setPaymentMethod(pendingPaymentMethod);

                          if (!selectedCategory && detect) {
                          const  selectedCategorySend =  categories.find((c) => c.label === infoScreenValidation.name)
                          await handleTransaction(selectedCategorySend?.id!);
                          }else{  
                          await handleTransaction(selectedCategory!);

                          }
                          printTicket();
                          setPendingPaymentMethod(null);
                        }
                        setPaymentDialogOpen(false);
                      }}
                    >
                      Confirmer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
