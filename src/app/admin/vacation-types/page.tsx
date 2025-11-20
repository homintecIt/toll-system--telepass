"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Clock,
  Calendar,
  LogOut,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VacationType } from "@/types";
import { vacationTypeService } from "@/services/apiService";
import { useForm } from "react-hook-form";

export default function VacationTypesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <VacationTypesContent />
    </ProtectedRoute>
  );
}

function VacationTypesContent() {
  const router = useRouter();
  const [vacationTypes, setVacationTypes] = useState<VacationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedVacationType, setSelectedVacationType] =
    useState<VacationType | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [vacationTypeToDelete, setVacationTypeToDelete] =
    useState<VacationType | null>(null);

  const addForm = useForm({
    defaultValues: {
      name: "",
      code: "",
      description: "",
      startTime: "",
      endTime: "",
      active: true,
    },
  });

  const editForm = useForm({
    defaultValues: {
      name: "",
      code: "",
      description: "",
      startTime: "",
      endTime: "",
      active: true,
    },
  });

  useEffect(() => {
    loadVacationTypes();
  }, []);

  useEffect(() => {
    if (selectedVacationType) {
      editForm.reset({
        name: selectedVacationType.name,
        code: selectedVacationType.code,
        description: selectedVacationType.description || "",
        startTime: selectedVacationType.startTime,
        endTime: selectedVacationType.endTime,
        active: selectedVacationType.active,
      });
    }
  }, [selectedVacationType, editForm]);

  const loadVacationTypes = async () => {
    try {
      setLoading(true);
      const data = await vacationTypeService.getAll();
      setVacationTypes(data);
    } catch (error) {
      console.error("Error loading vacation types:", error);
    } finally {
      setLoading(false);
    }
  };

  const onAddSubmit = async (data: any) => {
    try {
      await vacationTypeService.create(data);
      setIsAddDialogOpen(false);
      addForm.reset();
      loadVacationTypes();
    } catch (error) {
      console.error("Error creating vacation type:", error);
    }
  };

  const onEditSubmit = async (data: any) => {
    if (!selectedVacationType) return;
    try {
      await vacationTypeService.update(selectedVacationType.id, data);
      setIsEditDialogOpen(false);
      setSelectedVacationType(null);
      loadVacationTypes();
    } catch (error) {
      console.error("Error updating vacation type:", error);
    }
  };

  const handleDelete = async () => {
    if (!vacationTypeToDelete) return;
    try {
      await vacationTypeService.delete(vacationTypeToDelete.id);
      setIsDeleteDialogOpen(false);
      setVacationTypeToDelete(null);
      loadVacationTypes();
    } catch (error) {
      console.error("Error deleting vacation type:", error);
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-800 dark:via-teal-800 dark:to-cyan-800 shadow-xl">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Types de Vacations
                </h1>
                <p className="text-sm text-emerald-100">
                  Configuration des horaires de vacation
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-emerald-100">Connecté en tant que</p>
                <p className="font-semibold text-white">Administrateur</p>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <p className="text-xs text-emerald-100">Heure</p>
                <p className="font-mono font-semibold text-white">
                  {new Date().toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <ThemeToggle />
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Types de Vacation
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Gestion des horaires et types de vacations
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
            <Button
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un Type
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vacationTypes.map((vacationType, index) => {
              const colors = [
                "border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-900/20 dark:to-gray-800",
                "border-l-4 border-l-teal-500 bg-gradient-to-r from-teal-50 to-white dark:from-teal-900/20 dark:to-gray-800",
                "border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50 to-white dark:from-cyan-900/20 dark:to-gray-800",
                "border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-800",
                "border-l-4 border-l-lime-500 bg-gradient-to-r from-lime-50 to-white dark:from-lime-900/20 dark:to-gray-800",
                "border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800",
              ];
              const colorClass = colors[index % colors.length];

              return (
                <Card
                  key={vacationType.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold">
                            {vacationType.code[0]}
                          </div>
                          <span className="text-gray-900 dark:text-white">
                            {vacationType.name}
                          </span>
                          <Badge
                            variant={
                              vacationType.active ? "default" : "secondary"
                            }
                            className={
                              vacationType.active
                                ? "bg-green-500"
                                : "bg-gray-500"
                            }
                          >
                            {vacationType.active ? "Actif" : "Inactif"}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          Code: {vacationType.code}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {vacationType.description && (
                      <div className="mb-4">
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Description
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {vacationType.description}
                        </p>
                      </div>
                    )}
                    <div className="mb-4">
                      <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                        Horaires
                      </p>
                      <div className="flex items-center space-x-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <Clock className="h-5 w-5 text-emerald-500" />
                        <span>
                          {vacationType.startTime} - {vacationType.endTime}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                        onClick={() => {
                          setSelectedVacationType(vacationType);
                          setIsEditDialogOpen(true);
                        }}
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
        </div>
      </div>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Ajouter un Type de Vacation</DialogTitle>
            <DialogDescription>
              Créer un nouveau type de vacation avec ses horaires.
            </DialogDescription>
          </DialogHeader>
          <Form {...addForm}>
            <form onSubmit={addForm.handleSubmit(onAddSubmit)} className="space-y-4">
              <FormField
                control={addForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Matinée" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={addForm.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: MAT" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={addForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optionnel)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Description du type de vacation" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={addForm.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de début</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addForm.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de fin</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={addForm.control}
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
                <Button type="submit">Créer</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Modifier le Type de Vacation</DialogTitle>
            <DialogDescription>
              Modifier les informations du type de vacation.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Matinée" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: MAT" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optionnel)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Description du type de vacation" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de début</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de fin</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={editForm.control}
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
                <Button type="submit">Modifier</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer le type de vacation "{vacationTypeToDelete?.name}" ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
