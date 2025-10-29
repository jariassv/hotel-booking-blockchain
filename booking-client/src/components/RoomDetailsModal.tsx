'use client';

import { useState } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/dialog';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { Card, CardContent } from '@/components/card';
// Tipos locales para evitar problemas de importación
type RoomType = 0 | 1 | 2;
type TokenStatus = 0 | 1 | 2 | 3 | 4;

// Enum para TokenStatus
const TokenStatus = {
  Disponible: 0,
  Reservado: 1,
  EnUso: 2,
  Finalizado: 3,
  Cancelado: 4,
  Expirado: 5
} as const;

// Enum para RoomType
const RoomType = {
  Standard: 0,
  Deluxe: 1,
  Suite: 2
} as const;

const ROOM_TYPE_LABELS = {
  0: "Standard",
  1: "Deluxe", 
  2: "Suite"
} as const;

const TOKEN_STATUS_LABELS = {
  0: "Disponible",
  1: "Reservado",
  2: "Ocupado",
  3: "Expirado",
  4: "Cancelado"
} as const;
import { 
  Hotel, 
  Calendar, 
  Users, 
  Wifi, 
  Car, 
  Coffee, 
  Shield, 
  Star,
  Wallet,
  AlertCircle
} from 'lucide-react';

interface RoomDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: {
    tokenId: number;
    roomType: RoomType;
    price: string;
    startDate: string;
    endDate: string;
    status: TokenStatus;
    amenities: string[];
  };
}

const amenityIcons: { [key: string]: React.ReactNode } = {
  wifi: <Wifi className="h-4 w-4" />,
  parking: <Car className="h-4 w-4" />,
  breakfast: <Coffee className="h-4 w-4" />,
  security: <Shield className="h-4 w-4" />,
};

const amenityLabels: { [key: string]: string } = {
  wifi: 'WiFi Gratuito',
  parking: 'Estacionamiento',
  breakfast: 'Desayuno Incluido',
  security: 'Seguridad 24/7',
};

export function RoomDetailsModal({ isOpen, onClose, room }: RoomDetailsModalProps) {
  const { isConnected } = useEthersConnection();
  // Mock booking functionality for now
  const bookToken = async () => {};
  const balance = "0.0";
  const [isBooking, setIsBooking] = useState(false);

  // Early return if room is null
  if (!room) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertCircle className="h-6 w-6 text-red-500" />
              <span>Error</span>
            </DialogTitle>
            <DialogDescription>
              No se pudo cargar la información de la habitación.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={onClose}>Cerrar</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const handleBookRoom = async () => {
    if (!isConnected) {
      alert('Por favor conecta tu wallet primero');
      return;
    }

    setIsBooking(true);
    try {
      await bookToken(BigInt(room.tokenId), room.price);
      alert('¡Reserva exitosa! Revisa tu dashboard para ver los detalles.');
      onClose();
    } catch (error) {
      console.error('Error booking room:', error);
      alert('Error al realizar la reserva. Por favor intenta de nuevo.');
    } finally {
      setIsBooking(false);
    }
  };

  const getStatusColor = (status: TokenStatus) => {
    switch (status) {
      case TokenStatus.Disponible:
        return 'bg-green-100 text-green-800';
      case TokenStatus.Reservado:
        return 'bg-yellow-100 text-yellow-800';
      case TokenStatus.EnUso:
        return 'bg-blue-100 text-blue-800';
      case TokenStatus.Finalizado:
        return 'bg-gray-100 text-gray-800';
      case TokenStatus.Cancelado:
        return 'bg-red-100 text-red-800';
      case TokenStatus.Expirado:
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canBook = room?.status === TokenStatus.Disponible && isConnected;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-2 border-gray-200 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Hotel className="h-6 w-6 text-primary" />
            <span>Habitación {ROOM_TYPE_LABELS[room.roomType]} #{room.tokenId}</span>
          </DialogTitle>
          <DialogDescription>
            Detalles completos de la habitación y opciones de reserva
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Price */}
          <div className="flex items-center justify-between">
            <Badge className={getStatusColor(room.status)}>
              {TOKEN_STATUS_LABELS[room.status]}
            </Badge>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {room.price} ETH
              </div>
              <div className="text-sm text-muted-foreground">
                por noche
              </div>
            </div>
          </div>

          {/* Dates */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span className="font-semibold">Fechas de Disponibilidad</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Check-in:</span>
                  <div className="font-medium">{room.startDate}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Check-out:</span>
                  <div className="font-medium">{room.endDate}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Amenities */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Star className="h-5 w-5 text-primary" />
                <span className="font-semibold">Comodidades Incluidas</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {room.amenities && room.amenities.length > 0 ? (
                  room.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center space-x-2">
                      {amenityIcons[amenity]}
                      <span className="text-sm">{amenityLabels[amenity] || amenity}</span>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center text-slate-500 dark:text-slate-400 py-4">
                    <p className="text-sm">No hay comodidades específicas para esta habitación</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Room Type Description */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Users className="h-5 w-5 text-primary" />
                <span className="font-semibold">Tipo de Habitación</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {room.roomType === RoomType.Standard && 
                  'Habitación estándar con todas las comodidades básicas para una estancia cómoda.'}
                {room.roomType === RoomType.Deluxe && 
                  'Habitación de lujo con espacio amplio y comodidades premium para una experiencia superior.'}
                {room.roomType === RoomType.Suite && 
                  'Suite ejecutiva con sala de estar separada y todas las comodidades de lujo.'}
              </p>
            </CardContent>
          </Card>

          {/* Wallet Info */}
          {isConnected && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Wallet className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Información de Wallet</span>
                </div>
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Balance disponible:</span>
                    <span className="font-medium">
                      {balance ? `${Number(balance.value) / Math.pow(10, balance.decimals || 18)} ${balance.symbol}` : 'Cargando...'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Booking Section */}
          <div className="space-y-4">
            {!isConnected ? (
              <div className="flex items-center space-x-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm text-yellow-800">
                  Conecta tu wallet para poder realizar reservas
                </span>
              </div>
            ) : room.status !== TokenStatus.Disponible ? (
              <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm text-red-800">
                  Esta habitación no está disponible para reserva
                </span>
              </div>
            ) : (
              <div className="flex space-x-3">
                <Button
                  onClick={handleBookRoom}
                  disabled={isBooking || !canBook}
                  className="flex-1"
                >
                  {isBooking ? 'Procesando...' : `Reservar por ${room.price} ETH`}
                </Button>
                <Button variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
