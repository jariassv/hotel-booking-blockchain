'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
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

const TOKEN_STATUS_LABELS = {
  0: "Disponible",
  1: "Reservado",
  2: "Ocupado",
  3: "Expirado",
  4: "Cancelado"
} as const;
import { Calendar, Users, Wifi, Car, Coffee, Shield } from 'lucide-react';

interface RoomCardProps {
  tokenId: number;
  roomType: RoomType;
  price: string;
  startDate: string;
  endDate: string;
  status: TokenStatus;
  amenities?: string[];
  image?: string;
  onBook?: (tokenId: number) => void;
  onViewDetails?: (tokenId: number) => void;
}

const ROOM_TYPE_COLORS = {
  0: 'bg-blue-100 text-blue-800',
  1: 'bg-purple-100 text-purple-800',
  2: 'bg-gold-100 text-gold-800',
};

const STATUS_COLORS = {
  0: 'bg-green-100 text-green-800',
  1: 'bg-yellow-100 text-yellow-800',
  2: 'bg-blue-100 text-blue-800',
  3: 'bg-gray-100 text-gray-800',
  4: 'bg-red-100 text-red-800',
};

const AMENITY_ICONS = {
  wifi: Wifi,
  parking: Car,
  breakfast: Coffee,
  security: Shield,
};

export function RoomCard({
  tokenId,
  roomType,
  price,
  startDate,
  endDate,
  status,
  amenities = [],
  image,
  onBook,
  onViewDetails,
}: RoomCardProps) {
  const isAvailable = status === 0;
  const isReserved = status === 1;

  return (
    <div className="group animate-in fade-in-0 slide-in-from-bottom-4 duration-500 hover:-translate-y-1 transition-all">
      <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg">
        {/* Image */}
        <div className="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500">
          {image ? (
            <img
              src={image}
              alt={`Habitación ${roomType}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-white text-6xl opacity-50">
                🏨
              </div>
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-3 right-3">
            <Badge className={STATUS_COLORS[status]}>
              {TOKEN_STATUS_LABELS[status]}
            </Badge>
          </div>

          {/* Room Type Badge */}
          <div className="absolute top-3 left-3">
            <Badge className={ROOM_TYPE_COLORS[roomType]}>
              {roomType === 0 ? 'Standard' : 
               roomType === 1 ? 'Deluxe' : 'Suite'}
            </Badge>
          </div>
        </div>

        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Habitación #{tokenId}</span>
            <span className="text-2xl font-bold text-primary">{price} ETH</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Dates */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{startDate} - {endDate}</span>
          </div>

          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm font-medium">
                <Users className="h-4 w-4" />
                <span>Comodidades:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {amenities && amenities.length > 0 ? (
                  amenities.map((amenity, index) => {
                    const Icon = AMENITY_ICONS[amenity as keyof typeof AMENITY_ICONS];
                    return (
                      <div key={index} className="flex items-center space-x-1 text-xs text-muted-foreground">
                        {Icon && <Icon className="h-3 w-3" />}
                        <span>{amenity}</span>
                      </div>
                    );
                  })
                ) : (
                  <span className="text-xs text-muted-foreground">Sin comodidades específicas</span>
                )}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="space-x-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onViewDetails?.(tokenId)}
          >
            Ver Detalles
          </Button>
          
          {isAvailable && (
            <Button
              className="flex-1"
              onClick={() => onBook?.(tokenId)}
            >
              Reservar
            </Button>
          )}
          
          {isReserved && (
            <Button
              variant="secondary"
              className="flex-1"
              disabled
            >
              Reservado
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

