"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Car, Layers, DollarSign, TrendingUp } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { VehicleCategory } from "@/types";
import { categoryService } from "@/services/apiService";
import { toast } from "sonner";

export default function CategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <CategoriesContent />
    </ProtectedRoute>
  );
}

function CategoriesContent() {
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<VehicleCategory | null>(null);
  const [formData, setFormData] = useState({
    label: "",
    code: "",
    amount: 0,
    axle: 2,
    type: "",
    icon: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error("Error loading categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, formData);
        toast.success("Catégorie mise à jour avec succès");
      } else {
        await categoryService.create(formData);
        toast.success("Catégorie créée avec succès");
      }
      setIsDialogOpen(false);
      resetForm();
      loadCategories();
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
      console.error("Error saving category:", error);
    }
  };

  const handleEdit = (category: VehicleCategory) => {
    setEditingCategory(category);
    setFormData({
      label: category.label,
      code: category.code,
      amount: category.amount,
      axle: category.axle || 2,
      type: category.type || "",
      icon: category.icon || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette catégorie ?"))
      return;
    try {
      await categoryService.delete(id);
      toast.success("Catégorie supprimée avec succès");
      loadCategories();
    } catch (error) {
      toast.error("Erreur lors de la suppression");
      console.error("Error deleting category:", error);
    }
  };

  const resetForm = () => {
    setEditingCategory(null);
    setFormData({
      label: "",
      code: "",
      amount: 0,
      axle: 2,
      type: "",
      icon: "",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalCategories = categories.length;
  const totalRevenuePotential = categories.reduce((sum, c) => sum + (c.amount || 0), 0);
  const avgAmount = totalCategories > 0 ? totalRevenuePotential / totalCategories : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title="Catégories de Véhicules"
        subtitle="Configuration des catégories et tarifs"
        icon={Car}
        showBackButton
      />

      <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28">
        <div className="grid gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Catégories
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Gestion des catégories de véhicules et tarifs
              </p>
            </div>

            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une Catégorie
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-3xl lg:max-w-5xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingCategory ? "Modifier" : "Ajouter"} une Catégorie
                  </DialogTitle>
                  <DialogDescription>
                    Configurez les paramètres de la catégorie de véhicule
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom de la catégorie</Label>
                      <Input
                        id="name"
                        value={formData.label}
                        onChange={(e) =>
                          setFormData({ ...formData, label: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="code">Code</Label>
                      <Input
                        id="code"
                        value={formData.code}
                        onChange={(e) =>
                          setFormData({ ...formData, code: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="basePrice">Tarif (FCFA)</Label>
                      <Input
                        id="basePrice"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            amount: parseFloat(e.target.value),
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="axleCount">Nombre d'essieux</Label>
                      <Input
                        id="axleCount"
                        type="number"
                        value={formData.axle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            axle: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Type</Label>

                      <Select
                        value={formData.type}
                        onValueChange={(value) =>
                          setFormData({ ...formData, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="VL">🚗 VL</SelectItem>
                          <SelectItem value="PL">🚛 PL</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="icon">Icône</Label>
                      <Input
                        id="icon"
                        type="file"
                        accept="image/*" // Optionnel : limiter aux images
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = () => {
                              // Conversion en base64 terminée, stocker la chaîne
                              setFormData({ ...formData, icon: reader.result as string });
                            };
                            reader.readAsDataURL(file); // Convertit en data URL (base64)
                          } else {
                            // Aucun fichier sélectionné, réinitialiser
                            setFormData({ ...formData, icon: "" });
                          }
                        }}
                        // Pas de value pour les inputs file
                      />
                      {/* Optionnel : Afficher un aperçu si une icône est présente */}
                      {formData.icon && (
                        <div className="mt-2">
                          <img
                            src={formData.icon}
                            alt="Aperçu de l'icône"
                            className="h-16 w-16 object-cover rounded-lg border border-gray-200/70 dark:border-gray-800/80"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">
                      {editingCategory ? "Mettre à jour" : "Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

        
          {categories.length === 0 ? (
            <Card className="border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
              <CardContent className="py-14 text-center text-muted-foreground">
                Aucune catégorie trouvée.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Card
                  key={category.id}
                  className="group border-gray-200/70 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white overflow-hidden">
                          {category.icon ? (
                            <img src={category.icon} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Car className="h-5 w-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-base font-semibold text-gray-900 dark:text-white truncate">
                            {category.label}
                          </CardTitle>
                          <CardDescription className="mt-1 text-gray-600 dark:text-gray-300">
                            <span className="inline-flex items-center rounded-full bg-gray-900/5 dark:bg-white/10 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-200">
                              {category.code}
                            </span>
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Tarif</p>
                        <p className="mt-1 text-xl font-semibold text-cyan-700 dark:text-cyan-400">
                          {category.amount.toFixed(0)} FCFA
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Essieux</p>
                        <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                          {category.axle ?? "-"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-gray-200/70 dark:border-gray-800/80 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(category)}
                        className="flex-1 bg-white/60 dark:bg-gray-950/20 border-gray-200 dark:border-gray-700"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Supprimer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
