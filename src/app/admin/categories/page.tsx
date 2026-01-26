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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Edit, Trash2, Car } from "lucide-react";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { VehicleCategory } from "@/types";
import { categoryService } from "@/services/apiService";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function CategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "supervisor"]}>
      <CategoriesContent />
    </ProtectedRoute>
  );
}

function CategoriesContent() {
  const { t } = useLanguage();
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
        toast.success(t('categoryUpdated'));
      } else {
        await categoryService.create(formData);
        toast.success(t('categoryCreated'));
      }
      setIsDialogOpen(false);
      resetForm();
      loadCategories();
    } catch (error) {
      toast.error(t('errorSavingCategory'));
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <AdminTopBar
        title={t('categoriesLabel')}
        subtitle="Configuration des catégories et tarifs"
        icon={Car}
        showBackButton
      />

      <div className="p-8 pt-28">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('categoriesLabel')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              {t('categoriesDescription')}
            </p>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div></div>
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
                  {t('addCategory')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCategory ? t('editCategory') : t('addCategory')} une Catégorie
                  </DialogTitle>
                  <DialogDescription>
                    Configurez les paramètres de la catégorie de véhicule
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t('categoryName')}</Label>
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
                      <Label htmlFor="code">{t('categoryCode')}</Label>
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
                      <Label htmlFor="basePrice">{t('categoryAmount')} (€)</Label>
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
                      <Label htmlFor="axleCount">{t('categoryAxle')}</Label>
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
                      <Label htmlFor="type">{t('categoryType')}</Label>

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
                    <div className="space-y-2">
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
                            className="h-16 w-16 object-cover rounded"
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

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const colors = [
                "border-l-4 border-l-orange-500 bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/20 dark:to-gray-800",
                "border-l-4 border-l-red-500 bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-800",
                "border-l-4 border-l-pink-500 bg-gradient-to-r from-pink-50 to-white dark:from-pink-900/20 dark:to-gray-800",
                "border-l-4 border-l-yellow-500 bg-gradient-to-r from-yellow-50 to-white dark:from-yellow-900/20 dark:to-gray-800",
                "border-l-4 border-l-purple-500 bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800",
                "border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800",
              ];
              const colorClass = colors[index % colors.length];

              return (
                <Card
                  key={category.id}
                  className={`transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${colorClass} border-0 shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center space-x-3 text-lg">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold">
                            <img src={category.icon} alt="" />
                          </div>
                          <span className="text-gray-900 dark:text-white">
                            {category.label}
                          </span>
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300 ml-14">
                          {category.code}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                          Tarif
                        </p>
                        <p className="text-xl font-bold text-cyan-600 dark:text-cyan-400">
                          {category.amount.toFixed(2)} FCFA
                        </p>
                      </div>

                      {category.axle && (
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                            Essieux
                          </p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {category.axle}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(category)}
                        className="flex-1 bg-white/50 hover:bg-white/80 border-gray-300"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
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
    </div>
  );
}
