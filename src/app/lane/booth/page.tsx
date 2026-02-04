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
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import Image from "next/image";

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
  const { t } = useLanguage();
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
  const [panelAddress, setPanelAddress] = useState("192.168.2.120");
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
  const [registrationNumber, setRegistrationNumber] = useState("");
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
  const [detectAction, setDetectAction] = useState<
    "true" | "false" | null
  >(null);

  const [currentVehicle, setCurrentVehicle] =
    useState<VehicleDetections | null>(null);
  const [isOnlinePanneau, setIsOnlinePanneau] = useState(true);


    useEffect(() => {
  const i = setInterval(async () => {
    const configuration = JSON.parse(localStorage.getItem("configuration") || "{}");
    const LED_IP = configuration.panelAddress;
    const LED_PORT = 5020;
    const data = {ip: LED_IP, port: LED_PORT};
    
    const res = await fetch("/api/led/status",
       {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }
    );

    const result = await res.json();
    setIsOnlinePanneau(result.online);
    setPassageLightActive(result.online);
    console.log("okok",result)
  }, 3000);

  return () => clearInterval(i);
}, []);


    useEffect(() => {
    const tollName = vacation?.lane?.toll?.name;
      const dataSend ={color:7,front:'small',light:0,row1:"BIEBEM-VINDO",row2:"PEDÁGIO",row3:tollName,row4:'FUNDO RODOVIÁRIO',bright:71};
      sendColor(dataSend);
      
    }, []); 

const sendColor = async (data:any) => {
    const configuration = JSON.parse(localStorage.getItem("configuration") || "{}");
    const LED_IP = configuration.panelAddress;
    const LED_PORT = 5020;
    data.url = {panelAddress: LED_IP, panelPort: LED_PORT};
    await fetch("/api/led", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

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
          console.log("🚘 Véhicule reçu:", vehicleData);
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
      setDetectAction("false");
      return;
    }

    const last = vehicleDetections[0];
    setCurrentVehicle(last);
    infoScreenValidationAlls(last);
    setDetect(true);
    setDetectAction("true");
  }, [vehicleDetections]);

 
  const handleVehicleClassification = (vehicle: VehicleDetections) => {
    const sessionData = localStorage.getItem("session");
    const sessions = sessionData ? JSON.parse(sessionData) : null;
    if (mode !== "automatic") {
      console.log("okokok automatic",detect);
      return;
    }

    if (vehicle.device === sessions?.laneName) {
      /// console.log("Handling vehicle:", vehicle);
      // ✅ MISE À JOUR IMMUTABLE
      console.log("Setting detectAction to true for device:", vehicle.device, "expected:", sessions?.laneName);
      setDetectAction("true");

      setVehicleDetections((prev) => [vehicle, ...prev]);
      ////saveVehiclesToStorage();
      /// getLastVehicleInQueue();
    }
      console.log("okokok +++++++",detectAction)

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
      let categoryDetect = categories.find((c) => c.label === infoScreenValidation.vehicleClass);
    
      
    
      const dataSend ={color:7,front:'small',light:1,row1:"ATTENTION",row2:"OUVERTUE",row3:'BARRIERE',row4:'FUNDO RODOVIÁRIO',bright:71};
      sendColor(dataSend);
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
          plateNumber: registrationNumber,
          status: "completed",
          timestamp: new Date(),
          autoDetectCategoryId: infoScreenValidation?.vehicleClass ? categoryDetect?.id : null,
          imageUrl: infoScreenValidation?.vehicleBase64,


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
          autoDetectCategoryId: infoScreenValidation?.vehicleClass ? categoryDetect?.id : null,
          imageUrl: infoScreenValidation?.vehicleBase64,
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
 
    setTimeout(() => {
      const dataSend ={color:7,front:'small',light:0,row1:"BIEBEM-VINDO",row2:"PEDÁGIO",row3:vacation?.lane?.toll?.name,row4:'FUNDO RODOVIÁRIO',bright:71};
      sendColor(dataSend);
    }, 200);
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
      setInfoScreenValidation({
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
   const handlePause = async (e: React.FormEvent) => {
    try {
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

      localStorage.setItem("configuration", JSON.stringify({
        avccAddress,
        anprAddress,
        panelAddress,
      }));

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
            .row { display: flex; justify-content: space-between; margin: 2px 0; }
            .total { font-size: 18px; font-weight: bold; border-top: 1px solid #000; padding-top: 10px; margin-top: 20px; }
            .exonere-badge { background-color: #3b82f6; color: white; padding: 8px 16px; border-radius: 8px; font-weight: bold; font-size: 16px; text-align: center; margin: 15px 0; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; }
            p {
              margin: 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>FUNDO CONSERVACAO RODOVIARIA</h1>
            <p>Poste ${vacation?.lane?.toll?.name}</p>
          </div>
        <div class="content">
      
          <div class="row">
            <span>${t('laneLabel')}</span>
            <span> ${vacation?.lane?.name}</span>
          </div>
             <div class="row">
            <span>${t('cashierLabel')}</span>
            <span> ${vacation?.caissier?.pseudo}</span>
            
          </div>
          <div class="row">
            <span>${t('dateLabel')}</span>
            <span>${new Date().toLocaleDateString("fr-FR")} ${new Date().toLocaleTimeString("fr-FR")}</span>
          </div>
          <div class="row">
            <span>${t('categoryLabel')}</span>
            <span>${category.label}</span>
          </div>
            <div class="row">
              <span>${t('plateLabel')}</span>
              <span>${registrationNumber || infoScreenValidation?.plaque || "-"}</span>
            </div>
            ${paymentMethod === "exonore" ? '<div class="exonere-badge"> EXEMPT</div>' : ''}
            <div class="total">
              <div class="row">
                <span>${t('amountLabel2')}</span>
                <span>${category.amount.toFixed(2)} FCFA</span>
              </div>
            </div>
          </div>
          <div class="footer">
            <p>${t('thankYouForPassage')}</p>
            <p>${t('keepThisTicket')}</p>
            <p>@Homintec services</p>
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
      className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md shadow-lg border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="flex items-center space-x-3">
              <Image 
                src="/logofundo.jpeg" 
                alt="Fundo Conservação Rodoviária" 
                width={50} 
                height={30}
                priority
                className="object-contain"
              />
 
              <div>
                <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {vacation?.lane?.toll?.name}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">{vacation?.lane?.name}</p>
              </div>
            </div>
            <Badge
              variant={
                vacation?.status === "open" || vacation?.status === "active"
                  ? "default"
                  : "secondary"
              }
              className="shadow-sm self-start sm:self-auto"
            >
              {vacation?.lane?.status === "open" ||
                vacation?.status === "active"
                ? t('active')
                : t('closed')}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto justify-end">
            <div className="text-left sm:text-right">
              <p className="text-xs sm:text-sm text-muted-foreground">{t('cashier')}</p>
              <p className="font-semibold text-sm sm:text-base">{vacation?.caissier?.fullName}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs sm:text-sm text-muted-foreground">{t('time')}</p>
              <p className="font-mono font-semibold text-base sm:text-lg">
                {currentTime.toLocaleTimeString("fr-FR")}
              </p>
            </div>
            <ThemeToggle />

            <div className="relative">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5 hover:text-blue-500 transition-colors" />
              {pending.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center shadow-lg animate-pulse">
                  {pending.length}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-1 sm:py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
              {isUp ? (
                <Wifi className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
              )}
              <span
                className={`text-xs sm:text-sm font-medium ${isUp ? "text-green-600" : "text-red-600"}`}
              >
                {isUp ? t('connected') : t('disconnected')}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowControls(!showControls)}
              className="hidden sm:flex"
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
              <DialogContent className="sm:max-w-[425px] mx-4">
                <DialogHeader>
                  <DialogTitle>{t('boothChangePassword')}</DialogTitle>
                  <DialogDescription>
                    Entrez votre mot de passe actuel et choisissez un nouveau
                    mot de passe.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="current" className="sm:text-right">
                      {t('boothCurrent')}
                    </Label>
                    <Input
                      id="current"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder={t('boothCurrentPassword')}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="new" className="sm:text-right">
                      {t('boothNew')}
                    </Label>
                    <Input
                      id="new"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder={t('boothNewPassword')}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="confirm" className="sm:text-right">
                      {t('boothConfirm')}
                    </Label>
                    <Input
                      id="confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder="Confirmer le mot de passe"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPasswordModalOpen(false)}
                    className="w-full sm:w-auto"
                  >
                    Annuler
                  </Button>
                  <Button onClick={handleChangePassword} className="w-full sm:w-auto">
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
              <DialogContent className="sm:max-w-[425px] mx-4">
                <DialogHeader>
                  <DialogTitle>Configuration des Adresses</DialogTitle>
                  <DialogDescription>
                    Configurez les adresses IP des équipements connectés.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="avcc" className="sm:text-right">
                      AVCC
                    </Label>
                    <Input
                      id="avcc"
                      value={avccAddress}
                      onChange={(e) => setAvccAddress(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder="192.168.1.100"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="anpr" className="sm:text-right">
                      ANPR
                    </Label>
                    <Input
                      id="anpr"
                      value={anprAddress}
                      onChange={(e) => setAnprAddress(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder="192.168.1.101"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                    <Label htmlFor="panel" className="sm:text-right">
                      Panneau
                    </Label>
                    <Input
                      id="panel"
                      value={panelAddress}
                      onChange={(e) => setPanelAddress(e.target.value)}
                      className="col-span-1 sm:col-span-3"
                      placeholder="192.168.1.102"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setConfigModalOpen(false)}
                    className="w-full sm:w-auto"
                  >
                    Annuler
                  </Button>
                  <Button onClick={handleSaveConfig} className="w-full sm:w-auto">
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
                <Button variant="outline" className="text-xs sm:text-sm">
                  <LogOut className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">{t('logoutButton')}</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="mx-4">
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('confirmLogoutTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('confirmLogoutMessage')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                  <AlertDialogCancel className="w-full sm:w-auto">{t('cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handlePause} className="w-full sm:w-auto">
                    {t('takeBreak')}
                  </AlertDialogAction>
                  <AlertDialogAction
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 w-full sm:w-auto"
                  >
                    {t('endSession')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <div className="pt-20 sm:pt-24 pb-20 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Colonne 1 : Image du Véhicule et Sélection de Catégorie */}
          <div className="space-y-4">
            <Card className="border-2 border-dashed border-gradient-to-r from-blue-400 to-purple-400 dark:border-gray-600 p-1 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-center flex items-center justify-center space-x-2">
                  <Car className="h-5 w-5 text-blue-500" />
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Image du Véhicule
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="h-64 sm:h-80 lg:h-92 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-lg relative overflow-hidden pb-2">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-purple-400/5"></div>
                <div className="h-full flex flex-col relative z-10">
                  <div className="flex-1 flex items-center justify-center">
                    {selectedCategory && mode !== "mixed" ? (
                      <div className="text-center animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                        {(() => {
                          const category = categories.find(
                            (c) => c.id === selectedCategory
                          );
                          if (!category) return null;
                          return (
                            <div className="h-28 w-28 rounded-xl flex items-center justify-center mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 shadow-lg border border-blue-200 dark:border-blue-700">
                              <img src={category.icon || ""} alt="" className="h-16 w-16" />
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground">
                        {mode === "automatic" && currentVehicle ? (
                          <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                            <img
                              src={
                                "data:image/jpeg;base64," +
                                infoScreenValidation?.vehicleBase64 || ""
                              }
                              alt="Vehicle"
                              className="w-full h-70 object-cover rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
                            />
                          </div>
                        ) : (
                          <div className="animate-pulse">
                            <Car className="h-20 w-20 mx-auto mb-4 text-blue-400 opacity-60" />
                            <p className="text-lg font-medium">En attente de détection...</p>
                            <div className="mt-4 flex justify-center space-x-1">
                              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></div>
                              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="">
                        <p className="text-xs text-muted-foreground font-medium">
                          Catégorie
                        </p>
                        <div className="bg-white/80 dark:bg-gray-700/80 rounded-lg p-1 shadow-sm border border-gray-200/50 dark:border-gray-600/50">
                          <p className="text-center text-lg font-bold text-gray-800 dark:text-gray-200">
                            {selectedCategory
                              ? categories.find((c) => c.id === selectedCategory)
                                ?.label
                              : detect
                                ? infoScreenValidation.vehicleClass
                                : ""}
                          </p>
                          <p className="text-xl font-bold text-red-500 text-center">
                            {selectedCategory ? " " : detect ? " " : "!"}
                          </p>
                        </div>
                      </div>

                      <div className="">
                        <p className="text-xs text-muted-foreground font-medium">
                          {t('price')}
                        </p>
                        <div className="bg-white/80 dark:bg-gray-700/80 rounded-lg p-1 shadow-sm border border-gray-200/50 dark:border-gray-600/50">
                          <p className="text-center text-xl font-bold text-green-600 dark:text-green-400">
                            {selectedCategory
                              ? categories.find((c) => c.id === selectedCategory)
                                ?.amount + " FCFA"
                              : detect
                                ? infoScreenValidation.price + " FCFA"
                                : ""}
                          </p>
                          <p className="text-xl font-bold text-red-500 text-center">
                            {selectedCategory ? " " : detect ? " " : "!"}
                          </p>
                        </div>
                      </div>

                      <div className="">
                        <p className="text-xs text-muted-foreground font-medium">
                          Plaque détectée
                        </p>
                        {mode === "automatic" ? (
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/50 dark:to-purple-900/50 border border-blue-200 dark:border-blue-700 rounded-lg px-4  shadow-sm">
                            <p className="text-xl font-mono font-bold text-gray-800 dark:text-gray-200 text-center">
                              {infoScreenValidation?.plaque || "-"} 
                            </p>
                          </div>
                        ) : (
                          <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-1 shadow-sm border border-gray-200/50 dark:border-gray-600/50">
                            <p className="text-xl text-muted-foreground text-center">
                              Mode manuel
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>


            <div className="grid grid-cols-2 gap-2">
              <Card className="border-2 border-gradient-to-r from-green-400 to-blue-400 dark:border-blue-800 shadow-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-900 dark:from-blue-950 dark:to-blue-800 py-1 rounded-t-lg border-b border-blue-300 dark:border-blue-700">
                  <CardTitle className="text-center text-white text-sm font-bold flex items-center justify-center space-x-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>{t('lastValidatedTransaction')}</span>
                  </CardTitle>
                </CardHeader>

                <CardContent className="bg-gradient-to-br from-white to-green-50/30 dark:from-gray-900 dark:to-green-900/10 p-2">
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Catégorie
                      </p>
                      {lastValidatedTransaction ? (
                        <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                          <div className="flex items-center justify-center space-x-1 bg-white/80 dark:bg-gray-700/80 rounded-md p-1 shadow-sm border border-gray-200/50 dark:border-gray-600/50">
                            <div className="h-8 w-5 rounded-md flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 shadow-sm">
                              {lastValidatedTransaction.category.axle &&
                                lastValidatedTransaction.category.axle <= 2 ? (
                                <Car className="h-5 w-5 text-blue-600" />
                              ) : (
                                <Truck className="h-5 w-5 text-purple-600" />
                              )}
                            </div>
                            <span className="font-medium text-lg text-gray-800 dark:text-gray-200">
                              {lastValidatedTransaction.category.label}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="animate-pulse">
                          <div className="h-8 w-8 mx-auto rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Aucune</p>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Montant
                      </p>
                      {lastValidatedTransaction ? (
                        <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-md p-1 shadow-sm border border-green-200/50 dark:border-green-600/50">
                            <p className="h-8 font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                              {lastValidatedTransaction.amount.toFixed(2)} FCFA
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="animate-pulse">
                          <div className="h-8 w-8 mx-auto rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                            <XCircle className="h-4 w-4 text-red-500" />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Aucun</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-green-200/50 dark:border-green-700/50">
                    <div className="text-center space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Passages Télépeage
                      </p>
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-md p-1 shadow-sm border border-blue-200/50 dark:border-blue-600/50">
                        <p className="text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                          {telepeagePassagesCount}
                        </p>
                      </div>
                    </div>
                  </div>

                </CardContent>
              </Card>

              <Card className="border-blue-400 dark:border-blue-800 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-900 dark:from-blue-950 dark:to-blue-800 py-1 rounded-t-lg border-b border-blue-300 dark:border-blue-700">
                  <CardTitle className="text-center text-white text-sm font-bold flex items-center justify-center space-x-1">
                    <Settings className="h-4 w-4" />
                    <span>{t('equipmentControl')}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col items-center space-y-1 bg-gray-50 dark:bg-gray-700/50 rounded-md p-2 border border-gray-200 dark:border-gray-600">
                      <Lightbulb className={`h-6 w-6 ${approachLightsActive ? 'text-yellow-500 animate-pulse' : 'text-gray-400'}`} />
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200 text-center">Feux</p>
                      <Button
                        size="sm"
                        variant={approachLightsActive ? "default" : "outline"}
                        onClick={() => setApproachLightsActive(!approachLightsActive)}
                        className={`w-full text-xs py-1 ${approachLightsActive ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        {approachLightsActive ? "ON" : "OFF"}
                      </Button>
                    </div>
                    <div className="flex flex-col items-center space-y-1 bg-gray-50 dark:bg-gray-700/50 rounded-md p-2 border border-gray-200 dark:border-gray-600">
                      <Lightbulb className={`h-6 w-6 ${passageLightActive ? 'text-green-500 animate-pulse' : 'text-gray-400'}`} />
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200 text-center">Passage</p>
                      <Button
                        size="sm"
                        variant={passageLightActive ? "default" : "outline"}
                        onClick={() => setPassageLightActive(!passageLightActive)}
                        className={`w-full text-xs py-1 ${passageLightActive ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        {passageLightActive ? "ON" : "OFF"}
                      </Button>
                    </div>
                    <div className="flex flex-col items-center space-y-1 bg-gray-50 dark:bg-gray-700/50 rounded-md p-2 border border-gray-200 dark:border-gray-600">
                      <DoorOpen className={`h-6 w-6 ${barrierActive ? 'text-green-500' : 'text-red-500'}`} />
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200 text-center">Barrière</p>
                      <Button
                        size="sm"
                        variant={barrierActive ? "default" : "outline"}
                        onClick={() => setBarrierActive(!barrierActive)}
                        className={`w-full text-xs py-1 ${barrierActive ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-gray-700 dark:text-gray-300'}`}
                      >
                        {barrierActive ? "ON" : "OFF"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>

          {/* Colonne 2 : Contrôle des Équipements, Dernière Transaction Validée et Méthode de Paiement */}
          <div className="space-y-0.5">


            <div className="flex gap-6">
              <Button
                disabled={type === "manual"}
                size={emergencyMode ? "lg" : "lg"}
                variant={mode === "automatic" ? "blue-night" : "outline"}
                onClick={() => {
                  setMode("automatic");
                }}
                className={`flex-1 ${emergencyMode ? "text-xl py-6" : ""} transition-all duration-300 hover:scale-105 hover:shadow-lg`}
              >
                <CheckCircle
                  className={`mr-2 ${emergencyMode ? "h-8 w-8" : "h-5 w-5"}`}
                />
                Mode Automatique
              </Button>
              <Button
                disabled={type === "automatic"}
                size={emergencyMode ? "lg" : "lg"}
                variant={mode === "manual" ? "blue-night" : "outline"}
                onClick={() => {
                  setMode("manual");
                }}
                className={`flex-1 ${emergencyMode ? "text-xl py-6" : ""} transition-all duration-300 hover:scale-105 hover:shadow-lg`}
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
                {t('categorySelection')}
              </h3>
              <div className="grid gap-2 sm:gap-4 grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-6">
                {categories.map((category, index) => {
                  const isDisabled = mode === "automatic" && !currentVehicle;
                  const isSelected = selectedCategory === category.id;
                  return (
                    <Card
                      key={category.id}
                      role="button"
                      aria-disabled={isDisabled}
                      tabIndex={isDisabled ? -1 : 0}
                      className={`
                        relative overflow-hidden transition-all duration-300 ease-in-out transform
                        ${isDisabled
                          ? "opacity-50 pointer-events-none cursor-not-allowed grayscale"
                          : "cursor-pointer hover:shadow-2xl hover:scale-110 hover:-translate-y-2 active:scale-95"
                        }
                        ${isSelected
                          ? "ring-4 ring-blue-400 ring-opacity-60 shadow-2xl scale-105 -translate-y-1"
                          : "hover:ring-2 hover:ring-blue-300 hover:ring-opacity-40"
                        }
                        bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 dark:from-gray-800 dark:via-blue-900/20 dark:to-purple-900/20
                        border-2 border-gray-200/60 dark:border-gray-700/60
                        rounded-2xl shadow-lg backdrop-blur-sm
                          ${emergencyMode ? "p-4 sm:p-6" : "p-2 sm:p-3"}
                          ${isSelected ? "bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-blue-800/50 dark:via-purple-800/50 dark:to-pink-800/50" : ""}
                        `}
                        onClick={() => {
                          if (isDisabled) return;
                        setSelectedCategory(category.id);
                        const data ={color:1,front:'small',light:0,row1:category.label,row2:category.amount,row3:'FUNDO RODOVIÁRIO',row4:'HOMINTEC',bright:71};
                        sendColor(data);
                      }}
                      style={{
                        animationDelay: `${index * 50}ms`
                      }}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-2xl animate-pulse"></div>
                      )}
                      <div className="relative z-10 flex flex-col items-center text-center space-y-2">
                        <div className={`
                          rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300
                          ${isSelected
                            ? "bg-gradient-to-br from-blue-500 to-purple-600 shadow-blue-400/50"
                            : "bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600"
                          }
                          ${emergencyMode ? "h-16 w-24" : "h-14 w-20"}
                        `}>
                          <img
                            src={category.icon}
                            alt=""
                            className={`transition-all duration-300 ${isSelected ? "brightness-0 invert" : ""} ${emergencyMode ? "h-8 w-8" : "h-7 w-7"}`}
                          />
                        </div>

                        <div className="space-y-1">
                          <h5 className={`
                            font-bold transition-all duration-300
                            ${isSelected
                              ? "text-blue-700 dark:text-blue-300"
                              : "text-gray-800 dark:text-gray-200"
                            }
                            ${emergencyMode ? "text-base sm:text-lg" : "text-xs sm:text-xl"}
                          `}>
                            {category.label}
                          </h5>

                          {category.axle && (
                            <p className={`
                              text-xl font-medium transition-all duration-300
                              ${isSelected
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-muted-foreground"
                              }
                            `}>
                              {category.amount} CFA
                            </p>
                          )}
                        </div>

                        {isSelected && (
                          <div className="absolute -top-1 -right-1 bg-gradient-to-r from-green-400 to-blue-500 rounded-full p-1 shadow-lg animate-in fade-in-50 zoom-in-50 duration-300">
                            <CheckCircle className="h-4 w-4 text-white" />
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>





            <Card className="border-2 border-gradient-to-r from-blue-400 to-purple-400 dark:border-blue-800 shadow-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm mt-[10px]">
              <CardHeader className="bg-gradient-to-r from-blue-900 to-blue-900 dark:from-blue-950 dark:to-blue-800 py-1 rounded-t-lg border-b border-blue-300 dark:border-blue-700">
                <CardTitle className="text-center text-white text-sm font-bold flex items-center justify-center space-x-3">
                  <CreditCard className="h-4 w-4" />
                  <span>{t('paymentMode')}</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="bg-gradient-to-br from-white to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10 p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* CASH */}
                  <Button
                    size="default"
                    disabled={detectAction==="false" && ( !selectedCategory)}
                    variant={paymentMethod === "cash" ? "default" : "outline"}
                    onClick={() => {
                      setPendingPaymentMethod("cash");
                      setPaymentDialogOpen(true);
                    }}
                    className={`
                      w-full h-14 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg
                      border-2 border-green-400 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20
                      ${paymentMethod === "cash"
                        ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg ring-4 ring-green-400/50"
                        : "text-green-700 dark:text-green-300 hover:from-green-100 hover:to-emerald-100 dark:hover:from-green-800/50 dark:hover:to-emerald-800/50"
                      }
                    `}
                  >
                    <DollarSign className={`h-4 w-4 mr-2 ${paymentMethod === "cash" ? "animate-pulse" : ""}`} />
                    {t('cashPayment')}
                  </Button>

                  {/* EXONORE */}
                  <Button
                    size="default"
                    disabled={detectAction==="false" && ( !selectedCategory)}
                    variant={paymentMethod === "exonore" ? "default" : "outline"}
                    onClick={() => {
                      setPendingPaymentMethod("exonore");
                      setPaymentDialogOpen(true);
                    }}
                    className={`
                      w-full h-14 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg
                      border-2 border-blue-400 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20
                      ${paymentMethod === "exonore"
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg ring-4 ring-blue-400/50"
                        : "text-blue-700 dark:text-blue-300 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-800/50 dark:hover:to-indigo-800/50"
                      }
                    `}
                  >
                    <ShieldCheck className={`h-4 w-4 mr-2 ${paymentMethod === "exonore" ? "animate-pulse" : ""}`} />
                    {t('exonorePayment')}
                  </Button>

                  {/* GOPASS */}
                  <Button
                    size="default"
                    disabled={!currentVehicle}
                    variant={paymentMethod === "gopass" ? "default" : "outline"}
                    onClick={() => setPaymentMethod("gopass")}
                    className={`
                      w-full h-14 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg
                      border-2 border-purple-400 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20
                      ${paymentMethod === "gopass"
                        ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg ring-4 ring-purple-400/50"
                        : "text-purple-700 dark:text-purple-300 hover:from-purple-100 hover:to-pink-100 dark:hover:from-purple-800/50 dark:hover:to-pink-800/50"
                      }
                    `}
                  >
                    <CreditCard className={`h-4 w-4 mr-2 ${paymentMethod === "gopass" ? "animate-pulse" : ""}`} />
                    {t('gopassPayment')}
                  </Button>

                  {/* ANNULER */}
                  <Button
                    size="default"
                    variant="outline"
                    className="w-full h-14 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg border-2 border-red-400 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 text-red-700 dark:text-red-300 hover:from-red-100 hover:to-rose-100 dark:hover:from-red-800/50 dark:hover:to-rose-800/50 hover:text-red-800 dark:hover:text-red-200"
                    onClick={() => {
                      setSelectedCategory(null);
                      ////speak("Sélection annulée");
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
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
                      {t('confirmPaymentMode')}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      <h1 className="text-xl">      {t('confirmPaymentMessage')}{" "}</h1>
                      <strong className="font-bold text-xl text-red-600">
                        {pendingPaymentMethod === "cash" ? "Cash" : "Exonore"}
                      </strong>{" "}
                      <strong className="font-bold text-xl ">

                      {t('forCategory')}{" "}


                      {selectedCategory
                        ? categories.find((c) => c.id === selectedCategory)
                          ?.label
                        : detect
                          ? infoScreenValidation.name
                          : ""}

                      ?
                      <br />

                        </strong>
                        <p className="text-xl">
                      {t('amountLabel')} {" "}

                      <span className="font-bold text-xl text-red-600 ">
                        {selectedCategory
                        ? categories.find((c) => c.id === selectedCategory)
                          ?.amount
                        : detect
                          ? infoScreenValidation.price
                          : " "} FCFA
                      </span>
                                 
                        </p>


                        {pendingPaymentMethod === "exonore" && (
                          <div className="mt-4">
                            <Label htmlFor="registration" className="text-base font-semibold">
                              {t('plateLabel') || 'Immatriculation'} <span className="text-red-600">*</span>
                            </Label>
                            <Input
                              id="registration"
                              type="text"
                              placeholder="Ex: AB-1234-CD"
                              value={registrationNumber}
                              onChange={(e) => setRegistrationNumber(e.target.value)}
                              className="mt-2 text-lg"
                              required
                            />
                          </div>
                        )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => {
                      setRegistrationNumber("");
                    }}>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={pendingPaymentMethod === "exonore" && !registrationNumber.trim()}
                      onClick={async () => {
                        if (pendingPaymentMethod === "exonore" && !registrationNumber.trim()) {
                          toast.error("Veuillez renseigner le numéro d'immatriculation");
                          return;
                        }
                        if (pendingPaymentMethod) {
                          setPaymentMethod(pendingPaymentMethod);

                          if (!selectedCategory && detect) {
                            const selectedCategorySend = categories.find((c) => c.label === infoScreenValidation.vehicleClass)
                            //console.log(selectedCategorySend)
                            await handleTransaction(selectedCategorySend?.id!);
                          } else {
                            await handleTransaction(selectedCategory!);

                          }
                          printTicket();
                          setPendingPaymentMethod(null);
                          setRegistrationNumber("");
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

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-lg border-t border-gray-200/50 dark:border-slate-700/50">
        <div className="px-4 sm:px-6 py-2 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0 text-xs sm:text-sm">
          <div className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <ShieldCheck className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-center sm:text-left">Système de Péage Automatique</span>
            </div>
            <div className="text-muted-foreground text-center sm:text-left">
              Version 1.0.0
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4 text-muted-foreground">
            <div className="flex items-center space-x-1 sm:space-x-2">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>{currentTime.toLocaleDateString("fr-FR")}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
