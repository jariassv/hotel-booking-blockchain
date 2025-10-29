'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { 
  Calendar, 
  Users, 
  Star, 
  Shield, 
  Zap,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';

interface TokenDetails {
  tokenId: number;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
}

interface FilterOptions {
  searchQuery: string;
  priceRange: {
    min: number;
    max: number;
  };
  checkIn: string;
  checkOut: string;
  roomTypes: string[];
  starRating: number[];
}

interface EnhancedRoomDisplayProps {
  tokens: TokenDetails[];
  onRoomClick: (room: any) => void;
  onBookRoom: (room: any) => void;
  filters?: FilterOptions;
}

const ROOM_TYPES = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
};

const STATUS_INFO = {
  0: { label: 'Disponible', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  1: { label: 'Reservado', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  2: { label: 'En Uso', color: 'bg-blue-100 text-blue-800', icon: Users },
  3: { label: 'Finalizado', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
  4: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
  5: { label: 'Expirado', color: 'bg-purple-100 text-purple-800', icon: AlertTriangle }
};

export function EnhancedRoomDisplay({ tokens, onRoomClick, onBookRoom, filters }: EnhancedRoomDisplayProps) {

  // Aplicar filtros a los tokens
  const filteredTokens = tokens.filter(token => {
    if (!filters) return true;

    // Filtro de búsqueda
    const matchesSearch = !filters.searchQuery || 
      ROOM_TYPES[token.roomType as keyof typeof ROOM_TYPES]?.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      token.tokenId?.toString().includes(filters.searchQuery.toLowerCase());

    // Filtro de precio
    const tokenPrice = parseFloat(token.price);
    const matchesPrice = tokenPrice >= (filters.priceRange.min || 0) && 
                        tokenPrice <= (filters.priceRange.max || 1000);

    // Filtro de fechas
    const matchesCheckIn = !filters.checkIn || token.startDate <= filters.checkIn;
    const matchesCheckOut = !filters.checkOut || token.endDate >= filters.checkOut;

    // Filtro de tipo de habitación
    const roomTypeName = ROOM_TYPES[token.roomType as keyof typeof ROOM_TYPES];
    const matchesRoomType = filters.roomTypes.length === 0 || 
                           filters.roomTypes.includes(roomTypeName || '');

    return matchesSearch && matchesPrice && matchesCheckIn && matchesCheckOut && matchesRoomType;
  });

  // Agrupar tokens filtrados por tipo de habitación
  const groupedTokens = filteredTokens.reduce((acc, token) => {
    const roomType = token.roomType;
    if (!acc[roomType]) {
      acc[roomType] = [];
    }
    acc[roomType].push(token);
    return acc;
  }, {} as Record<number, TokenDetails[]>);

  const roomTypes = Object.keys(groupedTokens).map(Number).sort();

  const getRoomTypeIcon = (roomType: number) => {
    switch (roomType) {
      case 0: return Users; // Individual
      case 1: return Users; // Doble
      case 2: return Star;  // Suite
      default: return Users;
    }
  };

  const getRoomTypeColor = (roomType: number) => {
    switch (roomType) {
      case 0: return 'from-blue-500 to-blue-600';
      case 1: return 'from-green-500 to-green-600';
      case 2: return 'from-purple-500 to-purple-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    return `${numPrice.toFixed(3)} ETH`;
  };

  return (
    <div className="space-y-8">

      {/* Grid de Habitaciones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {roomTypes.map(roomType => {
          const roomTokens = groupedTokens[roomType];
          const availableTokens = roomTokens.filter(token => token.status === 0);
          const IconComponent = getRoomTypeIcon(roomType);
          const gradientClass = getRoomTypeColor(roomType);

          return (
            <Card key={roomType} className="group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${gradientClass} text-white`}>
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                        {ROOM_TYPES[roomType as keyof typeof ROOM_TYPES]}
                      </CardTitle>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {roomTokens.length} fechas disponibles
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`${availableTokens.length > 0 ? 'border-green-500 text-green-700' : 'border-red-500 text-red-700'}`}
                  >
                    {availableTokens.length} fechas disponibles
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Precio */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Precio por noche</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {roomTokens.length > 0 ? formatPrice(roomTokens[0].price) : 'N/A'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 text-yellow-500">
                    <Shield className="h-5 w-5" />
                    <span className="text-sm font-medium">NFT</span>
                  </div>
                </div>

                {/* Tokens Disponibles */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900 dark:text-white flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    Fechas Disponibles
                  </h4>
                  
                  {availableTokens.length > 0 ? (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {availableTokens.slice(0, 5).map((token, index) => {
                        const StatusIcon = STATUS_INFO[token.status as keyof typeof STATUS_INFO].icon;
                        return (
                          <div 
                            key={token.tokenId}
                            className="flex items-center justify-between p-3 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-500 transition-colors cursor-pointer"
                            onClick={() => onBookRoom(token)}
                          >
                            <div className="flex items-center space-x-3">
                              <StatusIcon className="h-4 w-4 text-green-500" />
                              <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                  {formatDate(token.startDate)} - {formatDate(token.endDate)}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Token #{token.tokenId}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {formatPrice(token.price)}
                              </p>
                              <Badge 
                                className={`text-xs ${STATUS_INFO[token.status as keyof typeof STATUS_INFO].color}`}
                              >
                                {STATUS_INFO[token.status as keyof typeof STATUS_INFO].label}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                      {availableTokens.length > 5 && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                          +{availableTokens.length - 5} fechas más disponibles
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <XCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-slate-500 dark:text-slate-400 text-sm">
                        No hay fechas disponibles
                      </p>
                    </div>
                  )}
                </div>

                {/* Botón de Reserva */}
                {availableTokens.length > 0 && (
                  <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <Button
                      onClick={() => onBookRoom(availableTokens[0])}
                      className={`w-full py-3 font-semibold transition-all duration-200 bg-gradient-to-r ${gradientClass} hover:shadow-lg text-white`}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Seleccionar Fecha y Reservar
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2">
                      Haz clic en una fecha específica arriba o usa este botón para reservar
                    </p>
                  </div>
                )}

              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Resumen */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Resumen de Disponibilidad
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              {tokens.length} tokens totales • {tokens.filter(t => t.status === 0).length} fechas disponibles
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {tokens.filter(t => t.status === 0).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Fechas Disponibles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-600 dark:text-slate-400">
                {tokens.filter(t => t.status !== 0).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Fechas Ocupadas</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
