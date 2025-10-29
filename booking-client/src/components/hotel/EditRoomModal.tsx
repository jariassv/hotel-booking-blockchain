'use client';

import { useState, useEffect } from 'react';
import { HotelRoom, ROOM_TYPES, BED_TYPES, COMMON_AMENITIES } from '@/types/hotel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/dialog';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Label } from '@/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select';
import { Card, CardContent } from '@/components/card';
import { Edit } from 'lucide-react';

interface EditRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: HotelRoom;
  onSuccess: (roomId: number, roomData: Partial<HotelRoom>) => Promise<boolean>;
}

export function EditRoomModal({ isOpen, onClose, onSuccess, room }: EditRoomModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Standard' as const,
    capacity: 2,
    basePrice: 0.1,
    description: '',
    floor: 1,
    size: 25,
    bedType: 'double' as const,
    amenities: [] as string[],
    isActive: true
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar datos del room cuando se abre el modal
  useEffect(() => {
    if (isOpen && room) {
      setFormData({
        name: room.name,
        type: room.type,
        capacity: room.capacity,
        basePrice: room.basePrice,
        description: room.description || '',
        floor: room.floor || 1,
        size: room.size || 25,
        bedType: room.bedType || 'double',
        amenities: room.amenities || [],
        isActive: room.isActive
      });
    }
  }, [isOpen, room]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Validaciones
      if (!formData.name.trim()) {
        throw new Error('El nombre de la habitación es requerido');
      }
      if (formData.capacity < 1 || formData.capacity > 10) {
        throw new Error('La capacidad debe ser entre 1 y 10 personas');
      }
      if (formData.basePrice <= 0) {
        throw new Error('El precio base debe ser mayor a 0');
      }

      const success = await onSuccess(room.id, formData);
      if (success) {
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la habitación');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAmenityToggle = (amenityId: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(id => id !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Edit className="h-5 w-5" />
            <span>Editar Habitación: {room.name}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
              <CardContent className="p-4">
                <p className="text-red-600 dark:text-red-400">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Habitación *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ej: Habitación 101"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Habitación *</Label>
              <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROOM_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <span>{type.icon}</span>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacidad *</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                max="10"
                value={formData.capacity}
                onChange={(e) => handleInputChange('capacity', parseInt(e.target.value))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="floor">Piso</Label>
              <Input
                id="floor"
                type="number"
                min="1"
                value={formData.floor}
                onChange={(e) => handleInputChange('floor', parseInt(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="size">Tamaño (m²)</Label>
              <Input
                id="size"
                type="number"
                min="10"
                value={formData.size}
                onChange={(e) => handleInputChange('size', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bedType">Tipo de Cama</Label>
              <Select value={formData.bedType} onValueChange={(value) => handleInputChange('bedType', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BED_TYPES.map((bed) => (
                    <SelectItem key={bed.value} value={bed.value}>
                      <div className="flex items-center space-x-2">
                        <span>{bed.icon}</span>
                        <span>{bed.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="basePrice">Precio Base (ETH) *</Label>
              <Input
                id="basePrice"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.basePrice}
                onChange={(e) => handleInputChange('basePrice', parseFloat(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe las características especiales de la habitación..."
              rows={3}
            />
          </div>

          {/* Amenities */}
          <div className="space-y-3">
            <Label>Amenidades</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {COMMON_AMENITIES.map((amenity) => (
                <div key={amenity.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={amenity.id}
                    checked={formData.amenities.includes(amenity.id)}
                    onCheckedChange={() => handleAmenityToggle(amenity.id)}
                  />
                  <Label htmlFor={amenity.id} className="text-sm flex items-center space-x-1">
                    <span>{amenity.icon}</span>
                    <span>{amenity.name}</span>
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => handleInputChange('isActive', checked)}
            />
            <Label htmlFor="isActive">Habitación activa (disponible para reservas)</Label>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Actualizando...' : 'Actualizar Habitación'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
