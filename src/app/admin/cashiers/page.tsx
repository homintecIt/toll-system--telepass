"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Plus, Edit, Trash2, Users, KeyRound } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Cashier, User } from "@/types";
import { cashierService, userService } from "@/services/apiService";
import { authService } from "@/services/authService";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import router from "next/router";

export default function CashiersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <CashiersContent />
    </ProtectedRoute>
  );
}

function CashiersContent() {
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [resettingPassword, setResettingPassword] = useState<string | null>(null);

  const itemsPerPage = 6;

  const form = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      pseudo: "",
      phone: "",
      active: true,
    },
  });

  useEffect(() => {
    loadCashiers();
  }, []);

  const loadCashiers = async (page: number = currentPage) => {
    try {
      setLoading(true);
      const data = await cashierService.getAllPaginate(page, itemsPerPage);
      setCashiers(data.data);
      setTotalUsers(data.total);
      setTotalPages(Math.ceil(data.total / itemsPerPage));
      setCurrentPage(data.totalPages);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };
  const { logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const handleResetPassword = async (cashier: Cashier) => {
    if (!cashier.email) {
      toast.error("Email du caissier non disponible");
      return;
    }

    const confirmed = window.confirm(
      `Êtes-vous sûr de vouloir réinitialiser le mot de passe de cashier1234 ? Le nouveau mot de passe sera : ${cashier.pseudo}`
    );

    if (!confirmed) return;

    try {
      setResettingPassword(cashier.id);
      await authService.resetPassword(cashier.email, "cashier1234");
      toast.success(`Mot de passe réinitialisé avec succès pour ${cashier.fullName}`);
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Erreur lors de la réinitialisation du mot de passe");
    } finally {
      setResettingPassword(null);
    }
  };
  const onSubmit = async (values: {
    fullName: string;
    email: string;
    phone?: string;
    pseudo?: string;
    active: boolean;
  }) => {
    try {
      await cashierService.create(values);
      setDialogOpen(false);
      form.reset();
      loadCashiers();
    } catch (error) {
      console.error("Error creating cashier:", error);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
      <AdminTopBar
        title="Gestion des Caissiers"
        subtitle="Administration des caissiers"
        icon={Users}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-950 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent mb-2">
              Caissiers
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion des caissiers et de leurs accès
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un Caissier
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Ajouter un Caissier</DialogTitle>
                  <DialogDescription>
                    Créer un nouveau caissier en sélectionnant un utilisateur
                    existant.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom d'utilisateur</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: KOFFI BILL" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Entrez l'email"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pseudo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pseudo</FormLabel>
                          <FormControl>
                            <Input placeholder="EBL" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input placeholder="+33 6 12 34 56 78" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="active"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Actif</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit">Ajouter</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cashiers.map((cashier: Cashier, index: number) => {
              const colors = [
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                "border-l-4 border-l-yellow-600 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950",
                "border-l-4 border-l-yellow-400 bg-gradient-to-r from-slate-50 to-white dark:from-blue-950 dark:to-slate-900",
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                "border-l-4 border-l-yellow-600 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-blue-950",
                "border-l-4 border-l-yellow-400 bg-gradient-to-r from-yellow-50 to-white dark:from-blue-950 dark:to-slate-900",
              ];
              const colorClass = colors[index % colors.length];

              return (
                <Card
                  key={cashier.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 font-bold">
                           
                            
                          </div>
                          <span className="text-gray-900 dark:text-white">
                            {cashier.fullName}
                          </span>
                          <Badge
                            variant={cashier.active ? "default" : "secondary"}
                            className={
                              cashier.active ? "bg-green-500" : "bg-gray-500"
                            }
                          >
                            {cashier.active ? "Actif" : "Inactif"}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          #{cashier.pseudo}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Email
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {cashier.email}
                        </p>
                      </div>
                      {cashier.phone && (
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Téléphone
                          </p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {cashier.phone}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-red-50 hover:bg-red-100 border-red-300 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Supprimer
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetPassword(cashier)}
                        disabled={resettingPassword === cashier.id}
                        className="w-full bg-yellow-50 hover:bg-yellow-100 border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white"
                      >
                        <KeyRound className="h-4 w-4 mr-1" />
                        {resettingPassword === cashier.id ? "Réinitialisation..." : "Réinitialiser mot de passe"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() =>
                        setCurrentPage(Math.max(1, currentPage - 1))
                      }
                      className={
                        currentPage === 1
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => setCurrentPage(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  )}
                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      className={
                        currentPage === totalPages
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
