"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { Lane } from '@/types';
import { laneService } from '@/services/apiService';
import { toast } from 'sonner';

export default function LanesPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <LanesContent />
    </ProtectedRoute>
  );
}

function LanesContent() {
  const router = useRouter();
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLane, setEditingLane] = useState<Lane | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    laneNumber: 1,
    type: 'mixed' as 'manual' | 'automatic' | 'mixed',
    status: 'active' as Lane['status'],
    direction: 'entry' as 'entry' | 'exit',
  });

  useEffect(() => {
    loadLanes();
  }, []);

  const loadLanes = async () => {
    try {
      setLoading(true);
      const data = await laneService.getAll();
      setLanes(data);
    } catch (error) {
      console.error('Error loading lanes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLane) {
        await laneService.update(editingLane.id, formData);
        toast.success('Voie mise à jour avec succès');
      } else {
        await laneService.create(formData);
        toast.success('Voie créée avec succès');
      }
      setIsDialogOpen(false);
      resetForm();
      loadLanes();
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement');
      console.error('Error saving lane:', error);
    }
  };

  const handleEdit = (lane: Lane) => {
    setEditingLane(lane);
    setFormData({
      name: lane.name,
      laneNumber: lane.laneNumber,
      type: lane.type,
      status: lane.status,
      direction: lane.direction || 'entry',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette voie ?')) return;
    try {
      await laneService.delete(id);
      toast.success('Voie supprimée avec succès');
      loadLanes();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
      console.error('Error deleting lane:', error);
    }
  };

  const resetForm = () => {
    setEditingLane(null);
    setFormData({
      name: '',
      laneNumber: 1,
      type: 'mixed',
      status: 'active',
      direction: 'entry',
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <h1 className="text-3xl font-bold">Gestion des Voies</h1>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une Voie
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingLane ? 'Modifier' : 'Ajouter'} une Voie</DialogTitle>
                <DialogDescription>
                  Configurez les paramètres de la voie de péage
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom de la voie</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="laneNumber">Numéro de voie</Label>
                    <Input
                      id="laneNumber"
                      type="number"
                      value={formData.laneNumber}
                      onChange={(e) => setFormData({ ...formData, laneNumber: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as Lane['type'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manuel</SelectItem>
                        <SelectItem value="automatic">Automatique</SelectItem>
                        <SelectItem value="mixed">Mixte</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Statut</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as Lane['status'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="closed">Fermée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="direction">Direction</Label>
                    <Select value={formData.direction} onValueChange={(value) => setFormData({ ...formData, direction: value as 'entry' | 'exit' })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entrée</SelectItem>
                        <SelectItem value="exit">Sortie</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{editingLane ? 'Mettre à jour' : 'Créer'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lanes.map((lane) => (
            <Card key={lane.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{lane.name}</CardTitle>
                  <Badge variant={
                    lane.status === 'active' ? 'default' :
                    lane.status === 'inactive' ? 'secondary' :
                    lane.status === 'maintenance' ? 'outline' :
                    'destructive'
                  }>
                    {lane.status}
                  </Badge>
                </div>
                <CardDescription>Voie n°{lane.laneNumber}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <span className="text-muted-foreground">Type: </span>
                  <span className="font-medium capitalize">{lane.type}</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Direction: </span>
                  <span className="font-medium">{lane.direction === 'entry' ? 'Entrée' : 'Sortie'}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(lane)}>
                    <Edit className="h-4 w-4 mr-1" />
                    Modifier
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(lane.id)}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
