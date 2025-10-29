'use client';

import { useState } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useHotelContract } from '@/hooks/useHotelContract';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { SuccessDisplay } from '@/components/SuccessDisplay';

// Tipos locales para evitar problemas de importación
type RoomType = 0 | 1 | 2;

const ROOM_TYPE_LABELS = {
  0: "Standard",
  1: "Deluxe", 
  2: "Suite"
} as const;

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/dialog';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Label } from '@/components/label';
import { Card, CardContent } from '@/components/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select';
import { Calendar, DollarSign, Bed, Building2 } from 'lucide-react';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRoomModal({ isOpen, onClose }: CreateRoomModalProps) {
  const { isConnected, hasHotelRole } = useEthersConnection();
  const { mintRoomToken, refetch } = useHotelContract();
  const { error, handleError, clearError } = useErrorHandler();
  
  const [formData, setFormData] = useState({
    roomId: '',
    roomType: 0 as RoomType,
    startDate: '',
    endDate: '',
    pricePerDay: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    clearError();
  };

  const validateForm = () => {
    if (!formData.roomId.trim()) {
      handleError('El ID de habitación es requerido', 'VALIDATION_ERROR');
      return false;
    }

    if (!formData.startDate) {
      handleError('La fecha de inicio es requerida', 'VALIDATION_ERROR');
      return false;
    }

    if (!formData.endDate) {
      handleError('La fecha de fin es requerida', 'VALIDATION_ERROR');
      return false;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      handleError('La fecha de inicio no puede ser anterior a hoy', 'VALIDATION_ERROR');
      return false;
    }

    if (endDate <= startDate) {
      handleError('La fecha de fin debe ser posterior a la fecha de inicio', 'VALIDATION_ERROR');
      return false;
    }

    if (!formData.pricePerDay || parseFloat(formData.pricePerDay) <= 0) {
      handleError('El precio por día debe ser mayor a 0', 'VALIDATION_ERROR');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !hasHotelRole) {
      handleError('No tienes permisos para crear habitaciones', 'PERMISSION_ERROR');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    clearError();
    setSuccess(null);

    try {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      const pricePerDay = parseFloat(formData.pricePerDay);

      // Validaciones del formulario
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0); // Inicio del día actual
      
      if (startDate < currentDate) {
        throw new Error('La fecha de inicio debe ser hoy o en el futuro');
      }
      
      if (endDate <= startDate) {
        throw new Error('La fecha de fin debe ser después de la fecha de inicio');
      }
      
      const numberOfDays = Math.floor((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000));
      if (numberOfDays === 0) {
        throw new Error('Debe haber al menos un día de diferencia entre las fechas');
      }
      
      if (pricePerDay <= 0) {
        throw new Error('El precio por día debe ser mayor a 0');
      }

      console.log('🔍 Validaciones del formulario:');
      console.log(`   Fecha actual: ${currentDate.toISOString()}`);
      console.log(`   Start Date: ${startDate.toISOString()}`);
      console.log(`   End Date: ${endDate.toISOString()}`);
      console.log(`   Número de días: ${numberOfDays}`);
      console.log(`   Precio por día: ${pricePerDay} ETH`);

      const result = await mintRoomToken(
        parseInt(formData.roomId),
        formData.roomType,
        startDate.getTime(),
        endDate.getTime(),
        pricePerDay
      );

      if (result.success) {
        setSuccess(`¡Habitación creada exitosamente! Token IDs: ${result.tokenIds?.join(', ')}`);
        
        // Refetch tokens para actualizar el listado
        await refetch();
        
        // Limpiar formulario
        setFormData({
          roomId: '',
          roomType: 0,
          startDate: '',
          endDate: '',
          pricePerDay: '',
        });

        // Cerrar modal después de un delay
        setTimeout(() => {
          onClose();
          setSuccess(null);
        }, 3000);
      } else {
        handleError(result.error || 'Error desconocido al crear la habitación', 'MINT_ERROR');
      }
    } catch (error: any) {
      handleError(error.message || 'Error al crear la habitación', 'MINT_ERROR');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        roomId: '',
        roomType: 0,
        startDate: '',
        endDate: '',
        pricePerDay: '',
      });
      clearError();
      setSuccess(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Building2 className="h-5 w-5" />
            <span>Crear Nueva Habitación</span>
          </DialogTitle>
          <DialogDescription>
            Crea tokens NFT para una habitación en un rango de fechas específico.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Room ID */}
            <div className="space-y-2">
              <Label htmlFor="roomId" className="flex items-center space-x-2">
                <Bed className="h-4 w-4" />
                <span>ID de Habitación</span>
              </Label>
              <Input
                id="roomId"
                type="number"
                placeholder="Ej: 101"
                value={formData.roomId}
                onChange={(e) => handleInputChange('roomId', e.target.value)}
                required
              />
            </div>

            {/* Room Type */}
            <div className="space-y-2">
              <Label htmlFor="roomType" className="flex items-center space-x-2">
                <Bed className="h-4 w-4" />
                <span>Tipo de Habitación</span>
              </Label>
              <Select
                value={formData.roomType.toString()}
                onValueChange={(value) => handleInputChange('roomType', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="startDate" className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Fecha de Inicio</span>
              </Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                required
              />
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label htmlFor="endDate" className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Fecha de Fin</span>
              </Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                required
              />
            </div>

            {/* Price Per Day */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="pricePerDay" className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Precio por Día (ETH)</span>
              </Label>
              <Input
                id="pricePerDay"
                type="number"
                step="0.001"
                placeholder="Ej: 0.1"
                value={formData.pricePerDay}
                onChange={(e) => handleInputChange('pricePerDay', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <ErrorDisplay error={error} onClose={clearError} />
          )}

          {/* Success Display */}
          {success && (
            <SuccessDisplay message={success} />
          )}

          {/* Info Card */}
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                <p className="font-semibold mb-2">Información importante:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Se creará un token NFT por cada día en el rango de fechas</li>
                  <li>• Cada token representa una reserva de habitación para un día específico</li>
                  <li>• Los tokens se pueden transferir y vender en el mercado</li>
                  <li>• Asegúrate de que las fechas sean correctas antes de confirmar</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !isConnected || !hasHotelRole}
            >
              {isSubmitting ? 'Creando...' : 'Crear Habitación'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}