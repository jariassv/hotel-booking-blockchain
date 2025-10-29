'use client';

import { useState, useEffect } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { HotelRoom } from '@/types/hotel';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Label } from '@/components/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/dialog';
import { Calendar, Hotel, DollarSign, CalendarDays, AlertCircle } from 'lucide-react';
// import { toast } from 'sonner';

interface CreateTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  room?: HotelRoom | null;
}

export function CreateTokenModal({ isOpen, onClose, onSuccess, room }: CreateTokenModalProps) {
  const { address } = useEthersConnection();
  // Mock operations for now
  const createRoomToken = async () => {};
  const isCreating = false;
  const isConfirming = false;
  
  const [formData, setFormData] = useState({
    roomType: room?.type === 'Standard' ? RoomType.Standard : 
             room?.type === 'Deluxe' ? RoomType.Deluxe : 
             room?.type === 'Suite' ? RoomType.Suite : RoomType.Standard,
    price: room?.basePrice?.toString() || '',
    startDate: '',
    endDate: '',
    description: room?.description || '',
    amenities: room?.amenities?.join(', ') || '',
    maxGuests: room?.capacity?.toString() || '',
    roomNumber: room?.id?.toString() || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Actualizar formulario cuando cambie la habitación
  useEffect(() => {
    if (room) {
      setFormData({
        roomType: room.type === 'Standard' ? RoomType.Standard : 
                 room.type === 'Deluxe' ? RoomType.Deluxe : 
                 room.type === 'Suite' ? RoomType.Suite : RoomType.Standard,
        price: room.basePrice?.toString() || '',
        startDate: '',
        endDate: '',
        description: room.description || '',
        amenities: room.amenities?.join(', ') || '',
        maxGuests: room.capacity?.toString() || '',
        roomNumber: room.id?.toString() || ''
      });
    }
  }, [room]);

  const roomTypeOptions = [
    { value: RoomType.Standard, label: 'Estándar' },
    { value: RoomType.Deluxe, label: 'Deluxe' },
    { value: RoomType.Suite, label: 'Suite' }
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'El precio debe ser mayor a 0';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'La fecha de inicio es requerida';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'La fecha de fin es requerida';
    }

    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const now = new Date();
      
      // Verificar que la fecha de inicio sea al menos 1 hora en el futuro
      const minStartTime = new Date(now.getTime() + 60 * 60 * 1000); // +1 hora

      if (start < minStartTime) {
        newErrors.startDate = 'La fecha de inicio debe ser al menos 1 hora en el futuro';
      }

      if (end <= start) {
        newErrors.endDate = 'La fecha de fin debe ser posterior a la fecha de inicio';
      }
      
      // Verificar que la diferencia sea al menos 1 día
      const diffInHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      if (diffInHours < 24) {
        newErrors.endDate = 'La reserva debe ser de al menos 1 día completo';
      }
    }

    if (!formData.maxGuests || parseInt(formData.maxGuests) <= 0) {
      newErrors.maxGuests = 'El número máximo de huéspedes debe ser mayor a 0';
    }

    if (!formData.roomNumber.trim()) {
      newErrors.roomNumber = 'El número de habitación es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!address) {
      console.error('No se pudo obtener la dirección del wallet');
      return;
    }

    try {
      const startTimestamp = Math.floor(new Date(formData.startDate).getTime() / 1000);
      const endTimestamp = Math.floor(new Date(formData.endDate).getTime() / 1000);
      const priceInWei = BigInt(Math.floor(parseFloat(formData.price) * 1e18));

      console.log('📅 Fechas calculadas:', {
        startDate: formData.startDate,
        endDate: formData.endDate,
        startTimestamp,
        endTimestamp,
        currentTimestamp: Math.floor(Date.now() / 1000),
        priceInWei: priceInWei.toString()
      });

      await createRoomToken(
        formData.roomType,
        priceInWei,
        startTimestamp,
        endTimestamp,
        formData.description,
        formData.amenities,
        parseInt(formData.maxGuests),
        formData.roomNumber
      );

      console.log('Token creado exitosamente');
      onSuccess();
    } catch (error) {
      console.error('Error creating token:', error);
      console.error('Error al crear el token');
    }
  };

  const handleClose = () => {
    setFormData({
      roomType: RoomType.Standard,
      price: '',
      startDate: '',
      endDate: '',
      description: '',
      amenities: '',
      maxGuests: '',
      roomNumber: ''
    });
    setErrors({});
    onClose();
  };

  const isProcessing = isCreating || isConfirming;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
              <Hotel className="h-4 w-4 text-white" />
            </div>
            <span>
              Crear Token NFT {room ? `para ${room.name}` : 'de Habitación'}
            </span>
          </DialogTitle>
          <DialogDescription>
            {room ? (
              <>
                Crea tokens NFT para la habitación <strong>{room.name}</strong> en el rango de fechas especificado.
                Se generará un token por cada día en el rango.
              </>
            ) : (
              'Crea un nuevo token NFT para una habitación en el rango de fechas especificado. Se generará un token por cada día en el rango.'
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Room Information */}
          {room && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border">
              <h4 className="font-medium text-slate-900 dark:text-white mb-2">
                Información de la Habitación
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Nombre:</span>
                  <span className="ml-2 font-medium">{room.name}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Tipo:</span>
                  <span className="ml-2 font-medium">{room.type}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Capacidad:</span>
                  <span className="ml-2 font-medium">{room.capacity} personas</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Precio base:</span>
                  <span className="ml-2 font-medium text-green-600 dark:text-green-400">
                    {room.basePrice} ETH
                  </span>
                </div>
              </div>
              {room.description && (
                <div className="mt-2">
                  <span className="text-slate-600 dark:text-slate-400 text-sm">Descripción:</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                    {room.description}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Room Type */}
          <div className="space-y-2">
            <Label htmlFor="roomType">Tipo de Habitación</Label>
            <Select 
              value={formData.roomType.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, roomType: parseInt(value) }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona el tipo de habitación" />
              </SelectTrigger>
              <SelectContent>
                {roomTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Room Number */}
          <div className="space-y-2">
            <Label htmlFor="roomNumber">Número de Habitación</Label>
            <Input
              id="roomNumber"
              value={formData.roomNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
              placeholder="Ej: 101, 205, Suite A"
              className={errors.roomNumber ? 'border-red-500' : ''}
            />
            {errors.roomNumber && (
              <p className="text-sm text-red-500 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.roomNumber}
              </p>
            )}
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price">Precio por Día (ETH)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input
                id="price"
                type="number"
                step="0.001"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                placeholder="0.1"
                className={`pl-10 ${errors.price ? 'border-red-500' : ''}`}
              />
            </div>
            {errors.price && (
              <p className="text-sm text-red-500 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.price}
              </p>
            )}
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Fecha de Inicio</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                  className={`pl-10 ${errors.startDate ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.startDate && (
                <p className="text-sm text-red-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.startDate}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Fecha de Fin</Label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                  className={`pl-10 ${errors.endDate ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.endDate && (
                <p className="text-sm text-red-500 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.endDate}
                </p>
              )}
            </div>
          </div>

          {/* Max Guests */}
          <div className="space-y-2">
            <Label htmlFor="maxGuests">Máximo de Huéspedes</Label>
            <Input
              id="maxGuests"
              type="number"
              min="1"
              max="10"
              value={formData.maxGuests}
              onChange={(e) => setFormData(prev => ({ ...prev, maxGuests: e.target.value }))}
              placeholder="2"
              className={errors.maxGuests ? 'border-red-500' : ''}
            />
            {errors.maxGuests && (
              <p className="text-sm text-red-500 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.maxGuests}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe las características de la habitación..."
              rows={3}
            />
          </div>

          {/* Amenities */}
          <div className="space-y-2">
            <Label htmlFor="amenities">Amenidades</Label>
            <Textarea
              id="amenities"
              value={formData.amenities}
              onChange={(e) => setFormData(prev => ({ ...prev, amenities: e.target.value }))}
              placeholder="WiFi, TV, Aire acondicionado, Baño privado..."
              rows={2}
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Información importante:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Se creará un token NFT por cada día en el rango de fechas</li>
                  <li>• Cada token representa una noche de estadía</li>
                  <li>• Los tokens estarán disponibles para reserva inmediatamente</li>
                  <li>• El precio se aplica por día/noche</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isProcessing}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isProcessing}
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isCreating ? 'Creando...' : 'Confirmando...'}
                </>
              ) : (
                <>
                  <Hotel className="h-4 w-4 mr-2" />
                  Crear Token
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}