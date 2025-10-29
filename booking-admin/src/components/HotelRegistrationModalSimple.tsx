'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { hotelFormSchema } from '@/types/forms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { Hotel } from '@/types/admin';
import { z } from 'zod';

type HotelFormData = z.infer<typeof hotelFormSchema>;

interface HotelRegistrationModalSimpleProps {
  onSuccess?: (hotel: Hotel) => void;
}

export function HotelRegistrationModalSimple({ onSuccess }: HotelRegistrationModalSimpleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<HotelFormData>({
    resolver: zodResolver(hotelFormSchema),
  });

  const onSubmit = async (data: HotelFormData) => {
    try {
      setIsSubmitting(true);
      
      // TODO: Implementar registro en blockchain
      // Por ahora guardamos en localStorage
      const newHotel: Hotel = {
        id: Date.now().toString(),
        name: data.name,
        description: data.description,
        location: {
          city: data.city,
          country: data.country,
          address: data.address,
        },
        starRating: data.starRating,
        amenities: data.amenities,
        images: data.images,
        rooms: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
      hotels.push(newHotel);
      localStorage.setItem('hotels', JSON.stringify(hotels));

      if (onSuccess) {
        onSuccess(newHotel);
      }

      reset();
      setIsOpen(false);
    } catch (error) {
      console.error('Error registering hotel:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Registrar Hotel
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Hotel</DialogTitle>
          <DialogDescription>
            Completa el formulario para registrar un nuevo hotel en el sistema.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Hotel *</Label>
              <Input id="name" {...register('name')} />
              {errors.name && (
                <p className="text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="starRating">Calificación (1-5) *</Label>
              <Input
                id="starRating"
                type="number"
                min={1}
                max={5}
                {...register('starRating', { valueAsNumber: true })}
              />
              {errors.starRating && (
                <p className="text-sm text-red-600">{errors.starRating.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción *</Label>
            <Textarea
              id="description"
              {...register('description')}
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">Ciudad *</Label>
              <Input id="city" {...register('city')} />
              {errors.city && (
                <p className="text-sm text-red-600">{errors.city.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">País *</Label>
              <Input id="country" {...register('country')} />
              {errors.country && (
                <p className="text-sm text-red-600">{errors.country.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Dirección *</Label>
              <Input id="address" {...register('address')} />
              {errors.address && (
                <p className="text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Registrando...' : 'Registrar Hotel'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

