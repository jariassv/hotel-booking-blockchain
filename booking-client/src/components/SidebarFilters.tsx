'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Badge } from '@/components/badge';
import { 
  Filter, 
  Search, 
  Calendar, 
  DollarSign, 
  Star,
  X,
  RotateCcw
} from 'lucide-react';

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

interface SidebarFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClearFilters: () => void;
  availableRoomTypes: string[];
  tokenCount: number;
}

const ROOM_TYPES = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
};

const STAR_RATINGS = [1, 2, 3, 4, 5];

export function SidebarFilters({ 
  filters, 
  onFiltersChange, 
  onClearFilters, 
  availableRoomTypes,
  tokenCount 
}: SidebarFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const handleFilterChange = (key: string, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const handleRoomTypeToggle = (roomType: string) => {
    const newRoomTypes = filters.roomTypes.includes(roomType)
      ? filters.roomTypes.filter(type => type !== roomType)
      : [...filters.roomTypes, roomType];
    
    handleFilterChange('roomTypes', newRoomTypes);
  };

  const handleStarRatingToggle = (rating: number) => {
    const newStarRatings = filters.starRating.includes(rating)
      ? filters.starRating.filter(r => r !== rating)
      : [...filters.starRating, rating];
    
    handleFilterChange('starRating', newStarRatings);
  };

  const hasActiveFilters = 
    filters.searchQuery !== '' ||
    filters.priceRange.min > 0 ||
    filters.priceRange.max < 1000 ||
    filters.checkIn !== '' ||
    filters.checkOut !== '' ||
    filters.roomTypes.length > 0 ||
    filters.starRating.length > 0;

  return (
    <div className="w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
      {/* Header */}
      <CardHeader className="pb-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-slate-900 dark:text-white">
            <Filter className="h-5 w-5 text-blue-600" />
            <span>Filtros</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            {hasActiveFilters && (
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                {tokenCount} resultados
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1"
            >
              <Filter className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-6 p-6">
          {/* Búsqueda */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Buscar habitaciones
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Ej: Suite, Deluxe..."
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Rango de Precio */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Rango de Precio (ETH)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Mínimo</label>
                <Input
                  type="number"
                  placeholder="0.001"
                  value={filters.priceRange.min || ''}
                  onChange={(e) => handleFilterChange('priceRange', {
                    ...filters.priceRange,
                    min: parseFloat(e.target.value) || 0
                  })}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Máximo</label>
                <Input
                  type="number"
                  placeholder="1.000"
                  value={filters.priceRange.max || ''}
                  onChange={(e) => handleFilterChange('priceRange', {
                    ...filters.priceRange,
                    max: parseFloat(e.target.value) || 1000
                  })}
                  className="text-sm"
                />
              </div>
            </div>
          </div>

          {/* Fechas */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Fechas de Estancia
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Check-in</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type="date"
                    value={filters.checkIn}
                    onChange={(e) => handleFilterChange('checkIn', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Check-out</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type="date"
                    value={filters.checkOut}
                    onChange={(e) => handleFilterChange('checkOut', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tipos de Habitación */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Tipo de Habitación
            </label>
            <div className="space-y-2">
              {availableRoomTypes.map((roomType, index) => (
                <button
                  key={index}
                  onClick={() => handleRoomTypeToggle(roomType)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                    filters.roomTypes.includes(roomType)
                      ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-900/20 dark:border-blue-500 dark:text-blue-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  <span className="text-sm font-medium">{roomType}</span>
                  {filters.roomTypes.includes(roomType) && (
                    <X className="h-4 w-4" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Calificación */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Calificación del Hotel
            </label>
            <div className="flex flex-wrap gap-2">
              {STAR_RATINGS.map(rating => (
                <button
                  key={rating}
                  onClick={() => handleStarRatingToggle(rating)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg border transition-colors ${
                    filters.starRating.includes(rating)
                      ? 'bg-yellow-50 border-yellow-300 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-500 dark:text-yellow-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  <Star className="h-4 w-4" />
                  <span className="text-sm">{rating}+</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filtros Activos */}
          {hasActiveFilters && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Filtros Activos
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClearFilters}
                  className="text-xs"
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Limpiar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {filters.searchQuery && (
                  <Badge variant="outline" className="text-xs">
                    "{filters.searchQuery}"
                  </Badge>
                )}
                {filters.priceRange.min > 0 && (
                  <Badge variant="outline" className="text-xs">
                    <DollarSign className="h-3 w-3 mr-1" />
                    {filters.priceRange.min}+ ETH
                  </Badge>
                )}
                {filters.priceRange.max < 1000 && (
                  <Badge variant="outline" className="text-xs">
                    <DollarSign className="h-3 w-3 mr-1" />
                    -{filters.priceRange.max} ETH
                  </Badge>
                )}
                {filters.checkIn && (
                  <Badge variant="outline" className="text-xs">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(filters.checkIn).toLocaleDateString()}
                  </Badge>
                )}
                {filters.roomTypes.map(type => (
                  <Badge key={type} variant="outline" className="text-xs">
                    {type}
                  </Badge>
                ))}
                {filters.starRating.map(rating => (
                  <Badge key={rating} variant="outline" className="text-xs">
                    <Star className="h-3 w-3 mr-1" />
                    {rating}+
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Resumen */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {tokenCount}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                habitaciones encontradas
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </div>
  );
}
