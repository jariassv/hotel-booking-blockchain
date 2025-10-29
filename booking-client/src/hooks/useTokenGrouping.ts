'use client';

import { useState, useMemo } from 'react';
import { TokenDetails } from './useHotelContract';

export interface GroupedTokens {
  date: string;
  tokens: TokenDetails[];
  roomTypes: {
    [roomType: number]: TokenDetails[];
  };
  totalRooms: number;
  availableRooms: number;
  priceRange: {
    min: number;
    max: number;
  };
}

export interface TokenGroupingOptions {
  groupBy: 'date' | 'roomType' | 'price';
  sortBy: 'date' | 'price' | 'roomType';
  sortOrder: 'asc' | 'desc';
  dateRange?: {
    start: string;
    end: string;
  };
  roomTypeFilter?: number[];
  priceRange?: {
    min: number;
    max: number;
  };
}

export function useTokenGrouping(tokens: TokenDetails[], options: TokenGroupingOptions = {
  groupBy: 'date',
  sortBy: 'date',
  sortOrder: 'asc'
}) {
  const [groupingOptions, setGroupingOptions] = useState<TokenGroupingOptions>(options);

  const groupedTokens = useMemo(() => {
    if (!tokens || tokens.length === 0) return [];

    // Filtrar tokens según los criterios
    let filteredTokens = tokens.filter(token => {
      // Filtro por rango de fechas
      if (groupingOptions.dateRange) {
        const tokenDate = token.startDate;
        if (tokenDate < groupingOptions.dateRange.start || tokenDate > groupingOptions.dateRange.end) {
          return false;
        }
      }

      // Filtro por tipo de habitación
      if (groupingOptions.roomTypeFilter && groupingOptions.roomTypeFilter.length > 0) {
        if (!groupingOptions.roomTypeFilter.includes(token.roomType)) {
          return false;
        }
      }

      // Filtro por rango de precios
      if (groupingOptions.priceRange) {
        const tokenPrice = parseFloat(token.price);
        if (tokenPrice < groupingOptions.priceRange.min || tokenPrice > groupingOptions.priceRange.max) {
          return false;
        }
      }

      return true;
    });

    // Agrupar tokens según la opción seleccionada
    const grouped: { [key: string]: TokenDetails[] } = {};

    filteredTokens.forEach(token => {
      let groupKey: string;

      switch (groupingOptions.groupBy) {
        case 'date':
          groupKey = token.startDate;
          break;
        case 'roomType':
          groupKey = token.roomType.toString();
          break;
        case 'price':
          // Agrupar por rangos de precio
          const price = parseFloat(token.price);
          if (price < 0.1) groupKey = '0-0.1';
          else if (price < 0.2) groupKey = '0.1-0.2';
          else if (price < 0.5) groupKey = '0.2-0.5';
          else groupKey = '0.5+';
          break;
        default:
          groupKey = token.startDate;
      }

      if (!grouped[groupKey]) {
        grouped[groupKey] = [];
      }
      grouped[groupKey].push(token);
    });

    // Convertir a formato estructurado
    const result: GroupedTokens[] = Object.entries(grouped).map(([key, tokens]) => {
      // Ordenar tokens dentro del grupo
      const sortedTokens = [...tokens].sort((a, b) => {
        let comparison = 0;
        
        switch (groupingOptions.sortBy) {
          case 'date':
            comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
            break;
          case 'price':
            comparison = parseFloat(a.price) - parseFloat(b.price);
            break;
          case 'roomType':
            comparison = a.roomType - b.roomType;
            break;
        }
        
        return groupingOptions.sortOrder === 'asc' ? comparison : -comparison;
      });

      // Agrupar por tipo de habitación dentro de cada fecha
      const roomTypes: { [roomType: number]: TokenDetails[] } = {};
      sortedTokens.forEach(token => {
        if (!roomTypes[token.roomType]) {
          roomTypes[token.roomType] = [];
        }
        roomTypes[token.roomType].push(token);
      });

      // Calcular estadísticas
      const prices = sortedTokens.map(t => parseFloat(t.price));
      const availableTokens = sortedTokens.filter(t => t.status === 0);

      return {
        date: key,
        tokens: sortedTokens,
        roomTypes,
        totalRooms: sortedTokens.length,
        availableRooms: availableTokens.length,
        priceRange: {
          min: Math.min(...prices),
          max: Math.max(...prices)
        }
      };
    });

    // Ordenar grupos
    return result.sort((a, b) => {
      let comparison = 0;
      
      switch (groupingOptions.sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'price':
          comparison = a.priceRange.min - b.priceRange.min;
          break;
        case 'roomType':
          comparison = Object.keys(a.roomTypes).length - Object.keys(b.roomTypes).length;
          break;
      }
      
      return groupingOptions.sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [tokens, groupingOptions]);

  const updateGroupingOptions = (newOptions: Partial<TokenGroupingOptions>) => {
    setGroupingOptions(prev => ({ ...prev, ...newOptions }));
  };

  const getRoomTypeName = (roomType: number): string => {
    const roomTypes = {
      0: 'Standard',
      1: 'Deluxe', 
      2: 'Suite'
    };
    return roomTypes[roomType] || 'Unknown';
  };

  const getStatusName = (status: number): string => {
    const statuses = {
      0: 'Disponible',
      1: 'Reservado',
      2: 'En Uso',
      3: 'Finalizado',
      4: 'Cancelado',
      5: 'Expirado'
    };
    return statuses[status] || 'Unknown';
  };

  const getStatusColor = (status: number): string => {
    const colors = {
      0: 'bg-green-100 text-green-800', // Disponible
      1: 'bg-blue-100 text-blue-800',   // Reservado
      2: 'bg-yellow-100 text-yellow-800', // En Uso
      3: 'bg-gray-100 text-gray-800',   // Finalizado
      4: 'bg-red-100 text-red-800',     // Cancelado
      5: 'bg-orange-100 text-orange-800' // Expirado
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return {
    groupedTokens,
    groupingOptions,
    updateGroupingOptions,
    getRoomTypeName,
    getStatusName,
    getStatusColor,
    totalTokens: tokens.length,
    filteredTokens: groupedTokens.reduce((acc, group) => acc + group.tokens.length, 0)
  };
}
