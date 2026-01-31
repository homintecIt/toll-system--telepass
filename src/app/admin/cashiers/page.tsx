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
import { Plus, Edit, Trash2, Users, RotateCcw, AlertTriangle } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { Cashier, User } from "@/types";
import { cashierService, userService } from "@/services/apiService";
import { useForm } from "react-hook-form";
import router from "next/router";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { toast } from "sonner";

export default function CashiersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <CashiersContent />
    </ProtectedRoute>
  );
}

function CashiersContent() {
  const { t } = useLanguage();
  const [cashiers, setCashiers] = useState<Cashier[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [open, setOpen] = useState(false);
  const [selectedCashierId, setSelectedCashierId] = useState<string | null>(null);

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

  const handleResetPassword = async (cashierId: string) => {

  try {
    await cashierService.resetPassword(cashierId);
    toast.success("Mot de passe réinitialisé avec succès");
  } catch (error) {
    toast.error("Erreur lors de la réinitialisation");
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title={t('cashiersManagement')}
        subtitle="Administration des caissiers"
        icon={Users}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('cashiersManagement')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion des caissiers et de leurs accès
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addCashier')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{t('addCashier')}</DialogTitle>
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
                          <FormLabel>{t('cashierName')}</FormLabel>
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
                          <FormLabel>{t('cashierEmail')}</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder={t('enterUsername')}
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
                          <FormLabel>{t('cashierPhone')}</FormLabel>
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
                            <FormLabel>{t('active')}</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit">{t('add')}</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cashiers.map((cashier: Cashier, index: number) => {
              const colors = [
                "border-l-4 border-l-purple-500 bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800",
                "border-l-4 border-l-violet-500 bg-gradient-to-r from-violet-50 to-white dark:from-violet-900/20 dark:to-gray-800",
                "border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800",
                "border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800",
                "border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50 to-white dark:from-cyan-900/20 dark:to-gray-800",
                "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white dark:from-teal-900/20 dark:to-gray-800",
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
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                           
                            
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
                            {cashier.active ? t('active') : t('inactive')}
                          </Badge>
                        <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                          <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedCashierId(cashier.id);
                                setOpen(true);
                              }}
                            >
                              <RotateCcw className="h-4 w-4 mr-1" />
                              Reset password
                            </Button>

                        </DialogTrigger>

                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <AlertTriangle className="h-5 w-5 text-orange-500" />
                              Confirmation requise
                            </DialogTitle>

                            <DialogDescription className="pt-2">
                              Êtes-vous sûr de vouloir réinitialiser le mot de passe de{" "}
                              <span className="font-semibold">
                                {cashier.fullName}
                              </span>
                              ?
                            </DialogDescription>
                          </DialogHeader>

                          <DialogFooter className="gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setOpen(false)}
                            >
                              Annuler
                            </Button>

                           <Button
                              variant="destructive"
                              onClick={async () => {
                                if (!selectedCashierId) return;

                                await handleResetPassword(selectedCashierId);

                                setOpen(false);
                                setSelectedCashierId(null);
                              }}
                            >
                              Confirmer
                            </Button>

                          </DialogFooter>
                        </DialogContent>
                      </Dialog>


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
                    
                    <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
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
