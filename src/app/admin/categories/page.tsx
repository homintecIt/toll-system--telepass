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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 dark:from-gray-950 dark:via-slate-900 dark:to-gray-950">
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
                <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-semibold shadow-lg">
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
            <Card className="border-yellow-400/30 dark:border-yellow-500/30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
              <CardContent className="py-14 text-center text-muted-foreground">
                Aucune catégorie trouvée.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => {
                const gradients = [
                  "from-yellow-50 to-white dark:from-slate-900 dark:to-slate-800",
                  "from-yellow-50 to-white dark:from-slate-900 dark:to-blue-950",
                  "from-slate-50 to-white dark:from-blue-950 dark:to-slate-900",
                ];
                const gradientClass = gradients[index % gradients.length];
                
                return (
                <Card
                  key={category.id}
                  className={`group relative overflow-hidden border-l-4 border-l-yellow-500 bg-gradient-to-r ${gradientClass} shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]`}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-slate-900 shadow-lg overflow-hidden">
                          {category.icon ? (
                            <img src={category.icon} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Car className="h-8 w-8" />
                          )}
                        </div>
                        <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 border-2 border-white dark:border-slate-900 shadow-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                          {category.label}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-900/30 px-3 py-1 text-xs font-semibold text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700">
                            {category.code}
                          </span>
                          {category.type && (
                            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                              {category.type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white/50 dark:bg-slate-800/50 rounded-lg p-3 border border-yellow-200/50 dark:border-yellow-700/30">
                        <div className="flex items-center gap-2 mb-1">
                          <DollarSign className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                          <p className="text-xs uppercase tracking-wide font-semibold text-gray-600 dark:text-gray-400">Tarif</p>
                        </div>
                        <p className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-700 dark:from-yellow-400 dark:to-yellow-500 bg-clip-text text-transparent">
                          {category.amount.toFixed(0)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">FCFA</p>
                      </div>
                      <div className="bg-white/50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200/50 dark:border-slate-700/30">
                        <div className="flex items-center gap-2 mb-1">
                          <Layers className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                          <p className="text-xs uppercase tracking-wide font-semibold text-gray-600 dark:text-gray-400">Essieux</p>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {category.axle ?? "-"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Nombre</p>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-yellow-400/30 dark:border-yellow-500/30">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(category)}
                        className="flex-1 bg-white/80 hover:bg-yellow-50 dark:bg-slate-800/50 dark:hover:bg-yellow-900/20 border-yellow-400/30 dark:border-yellow-500/30 text-gray-900 dark:text-white transition-colors"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 border-red-300 text-red-700 dark:bg-red-950/30 dark:border-red-800/50 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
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
          )}
        </div>
      </div>
    </div>
  );
}
